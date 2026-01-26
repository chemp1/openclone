import { FastifyPluginAsync } from 'fastify';
import prisma from '../../utils/prisma.js';
import { encoding_for_model } from 'tiktoken';
import { hashApiKey } from '../../utils/crypto.js';
import { getModelConfig, buildAzureUrl, AZURE_MODELS } from '../../config/models.js';
import { sendSpendingAlert } from '../../utils/telegram.js';
import { sendSpendingAlertEmail } from '../../utils/email.js';

function countTokens(text: string): number {
  try {
    const encoder = encoding_for_model('gpt-4');
    const tokens = encoder.encode(text).length;
    encoder.free();
    return tokens;
  } catch {
    // Fallback: rough estimate
    return Math.ceil(text.length / 4);
  }
}

export const proxyRoutes: FastifyPluginAsync = async (fastify) => {
  // Chat completions
  fastify.post('/chat/completions', async (request, reply) => {
    const startTime = Date.now();

    try {
      // Get API key from header
      const authHeader = request.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return reply.code(401).send({ error: 'Missing or invalid API key' });
      }

      const apiKey = authHeader.replace('Bearer ', '');
      const keyHash = hashApiKey(apiKey);

      // Find API key in database
      const keyRecord = await prisma.apiKey.findUnique({
        where: { keyHash },
        include: {
          user: {
            include: { balance: true },
          },
        },
      });

      if (!keyRecord || !keyRecord.enabled) {
        return reply.code(401).send({ error: 'Invalid or disabled API key' });
      }

      // Check spending limit
      const user = await prisma.user.findUnique({
        where: { id: keyRecord.userId },
        include: { balance: true },
      });

      if (!user) {
        return reply.code(401).send({ error: 'User not found' });
      }

      // If user has spending limit, check if they've exceeded it
      if (user.spendingLimitCents !== null && user.spendingLimitCents !== undefined) {
        const currentBalance = user.balance?.balanceCents ? Number(user.balance.balanceCents) : 0;
        const totalSpent = Math.abs(Math.min(0, currentBalance)); // Get absolute value of negative balance
        const limit = Number(user.spendingLimitCents);

        if (totalSpent >= limit) {
          return reply.code(403).send({
            error: 'Spending limit exceeded',
            details: {
              spent: (totalSpent / 100).toFixed(2),
              limit: (limit / 100).toFixed(2),
            },
          });
        }

        // Send alerts at 80% and 95%
        const percentage = (totalSpent / limit) * 100;
        if (percentage >= 80 && percentage < 100) {
          // Check if we should send alert (only once per threshold)
          const shouldAlert = percentage >= 95 || (percentage >= 80 && percentage < 95);

          if (shouldAlert) {
            // Send async notifications (don't block request)
            if (user.telegramChatId) {
              sendSpendingAlert(user.telegramChatId, totalSpent, limit, Math.floor(percentage)).catch(console.error);
            }
            if (user.email) {
              sendSpendingAlertEmail(user.email, totalSpent, limit, Math.floor(percentage)).catch(console.error);
            }
          }
        }
      }

      // Parse request body
      const body = request.body as any;
      const model = body.model || 'gpt-4o';
      const messages = body.messages;

      if (!messages || !Array.isArray(messages)) {
        return reply.code(400).send({ error: 'Invalid messages format' });
      }

      // Get model configuration
      const modelConfig = getModelConfig(model);
      if (!modelConfig) {
        return reply.code(400).send({ error: `Model '${model}' not supported` });
      }

      // Count input tokens
      const inputText = JSON.stringify(messages);
      const promptTokens = countTokens(inputText);

      // Build Azure URL and prepare request
      const azureUrl = buildAzureUrl(modelConfig);

      // Prepare request body based on model type
      let requestBody: any;
      if (modelConfig.type === 'anthropic') {
        // Claude uses Anthropic Messages API format
        requestBody = {
          model: modelConfig.deployment,
          messages: messages,
          max_tokens: body.max_tokens || body.max_completion_tokens,
          temperature: body.temperature,
          top_p: body.top_p,
        };
      } else if (modelConfig.type === 'xai') {
        // Grok uses AI Foundry unified format
        requestBody = {
          model: modelConfig.deployment,
          messages: messages,
          temperature: body.temperature,
          max_tokens: body.max_tokens || body.max_completion_tokens,
          top_p: body.top_p,
        };
      } else {
        // OpenAI format
        requestBody = {
          messages: messages,
          temperature: body.temperature,
          max_completion_tokens: body.max_tokens || body.max_completion_tokens,
          top_p: body.top_p,
          frequency_penalty: body.frequency_penalty,
          presence_penalty: body.presence_penalty,
          stream: false,
        };
      }

      // Call Azure endpoint
      const azureResponse = await fetch(azureUrl, {
        method: 'POST',
        headers: {
          'api-key': modelConfig.apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!azureResponse.ok) {
        const errorText = await azureResponse.text();
        throw new Error(`Azure API error: ${azureResponse.status} ${errorText}`);
      }

      const data = await azureResponse.json() as any;
      const latencyMs = Date.now() - startTime;

      // Get completion tokens from response
      // For reasoning models (GPT-5/o1), Azure returns completion_tokens_details with reasoning_tokens
      let completionTokens = data.usage?.completion_tokens || data.usage?.output_tokens || 0;
      const reasoningTokens = data.usage?.completion_tokens_details?.reasoning_tokens || 0;

      // Log reasoning tokens if present (for debugging)
      if (reasoningTokens > 0) {
        fastify.log.info(`Model ${model} used ${reasoningTokens} reasoning tokens`);
      }

      // Add reasoning tokens to completion tokens for cost calculation
      const totalCompletionTokens = completionTokens + reasoningTokens;
      const totalTokens = data.usage?.total_tokens || (promptTokens + totalCompletionTokens);

      // Calculate cost using model-specific pricing (pricing is in cents per 1k tokens)
      // Note: reasoning tokens are typically charged at the same rate as output tokens
      const inputCostCents = (promptTokens / 1000) * modelConfig.pricing.input;
      const outputCostCents = (totalCompletionTokens / 1000) * modelConfig.pricing.output;
      const totalCostCents = Math.ceil(inputCostCents + outputCostCents);

      // Log usage and update balance (post-paid - allow negative)
      await prisma.$transaction([
        prisma.usageLog.create({
          data: {
            userId: keyRecord.userId,
            apiKeyId: keyRecord.id,
            model: model,
            promptTokens,
            completionTokens: totalCompletionTokens, // Include reasoning tokens
            totalTokens,
            costCents: totalCostCents,
            latencyMs,
            statusCode: 200,
            success: true,
          },
        }),
        prisma.balance.update({
          where: { userId: keyRecord.userId },
          data: {
            balanceCents: { decrement: totalCostCents },
          },
        }),
        prisma.apiKey.update({
          where: { id: keyRecord.id },
          data: { lastUsedAt: new Date() },
        }),
      ]);

      return data;
    } catch (error: any) {
      const latencyMs = Date.now() - startTime;

      // Log error
      fastify.log.error('Proxy error:', error);

      return reply.code(500).send({
        error: {
          message: error.message || 'Internal server error',
          type: 'api_error',
        },
      });
    }
  });

  // List models
  fastify.get('/models', async () => {
    const modelList = Object.keys(AZURE_MODELS).map(modelId => ({
      id: modelId,
      object: 'model',
      created: Date.now(),
      owned_by: AZURE_MODELS[modelId].type,
    }));

    return {
      data: modelList,
    };
  });
};
