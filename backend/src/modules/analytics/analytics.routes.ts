import { FastifyPluginAsync } from 'fastify';
import prisma from '../../utils/prisma.js';


export const analyticsRoutes: FastifyPluginAsync = async (fastify) => {
  // Auth middleware
  fastify.addHook('preHandler', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.code(401).send({ error: 'Unauthorized' });
    }
  });

  // Get usage stats
  fastify.get('/stats', async (request) => {
    const { userId } = request.user as any;

    const [totalRequests, totalTokens, totalCost, balance] = await Promise.all([
      prisma.usageLog.count({ where: { userId, success: true } }),
      prisma.usageLog.aggregate({
        where: { userId },
        _sum: { totalTokens: true },
      }),
      prisma.usageLog.aggregate({
        where: { userId },
        _sum: { costCents: true },
      }),
      prisma.balance.findUnique({ where: { userId } }),
    ]);

    const balanceCents = balance?.balanceCents ? Number(balance.balanceCents) : 0;

    return {
      stats: {
        totalRequests,
        totalTokens: totalTokens._sum.totalTokens || 0,
        totalCostCents: totalCost._sum.costCents || 0,
        totalCostUsd: ((totalCost._sum.costCents || 0) / 100).toFixed(2),
        balanceCents: balanceCents,
        balanceUsd: (balanceCents / 100).toFixed(2),
      },
    };
  });

  // Get usage logs
  fastify.get('/logs', async (request) => {
    const { userId } = request.user as any;
    const { limit = 50, offset = 0 } = request.query as any;

    const logs = await prisma.usageLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit),
      skip: parseInt(offset),
      select: {
        id: true,
        model: true,
        promptTokens: true,
        completionTokens: true,
        totalTokens: true,
        costCents: true,
        latencyMs: true,
        success: true,
        error: true,
        createdAt: true,
      },
    });

    const total = await prisma.usageLog.count({ where: { userId } });

    return {
      logs: logs.map(log => ({
        ...log,
        costUsd: (log.costCents / 100).toFixed(4),
      })),
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: total > parseInt(offset) + parseInt(limit),
      },
    };
  });

  // Get usage charts (last 7 days)
  fastify.get('/charts', async (request) => {
    const { userId } = request.user as any;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const logs = await prisma.usageLog.findMany({
      where: {
        userId,
        createdAt: { gte: sevenDaysAgo },
      },
      select: {
        totalTokens: true,
        costCents: true,
        createdAt: true,
      },
    });

    // Group by date
    const byDate: Record<string, { tokens: number; cost: number }> = {};

    logs.forEach(log => {
      const date = log.createdAt.toISOString().split('T')[0];
      if (!byDate[date]) {
        byDate[date] = { tokens: 0, cost: 0 };
      }
      byDate[date].tokens += log.totalTokens;
      byDate[date].cost += log.costCents;
    });

    // Convert to array
    const chartData = Object.entries(byDate).map(([date, data]) => ({
      date,
      tokens: data.tokens,
      cost: data.cost / 100, // Convert to USD
    }));

    return { chartData };
  });

  // Get breakdown by model
  fastify.get('/by-model', async (request) => {
    const { userId } = request.user as any;
    const { days = '30' } = request.query as { days?: string };

    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(days));

    const logs = await prisma.usageLog.findMany({
      where: {
        userId,
        createdAt: { gte: daysAgo },
        success: true,
      },
      select: {
        model: true,
        totalTokens: true,
        costCents: true,
      },
    });

    // Group by model
    const byModel: Record<string, { requests: number; tokens: number; cost: number }> = {};

    logs.forEach(log => {
      if (!byModel[log.model]) {
        byModel[log.model] = { requests: 0, tokens: 0, cost: 0 };
      }
      byModel[log.model].requests += 1;
      byModel[log.model].tokens += log.totalTokens;
      byModel[log.model].cost += log.costCents;
    });

    // Convert to array and sort by cost
    const modelBreakdown = Object.entries(byModel)
      .map(([model, data]) => ({
        model,
        requests: data.requests,
        tokens: data.tokens,
        costCents: data.cost,
        costUsd: (data.cost / 100).toFixed(2),
      }))
      .sort((a, b) => b.costCents - a.costCents);

    return { modelBreakdown };
  });

  // Get breakdown by provider
  fastify.get('/by-provider', async (request) => {
    const { userId } = request.user as any;

    const logs = await prisma.usageLog.findMany({
      where: { userId, success: true },
      select: { model: true },
    });

    // Map models to providers
    const providerMap: Record<string, string> = {
      'gpt-4o': 'OpenAI',
      'gpt-4o-mini': 'OpenAI',
      'gpt-4.1': 'OpenAI',
      'gpt-4.1-mini': 'OpenAI',
      'gpt-5': 'OpenAI',
      'gpt-5-chat': 'OpenAI',
      'gpt-5-mini': 'OpenAI',
      'gpt-5.1': 'OpenAI',
      'claude-haiku-4-5': 'Anthropic',
      'claude-sonnet-4-5': 'Anthropic',
      'claude-opus-4-1': 'Anthropic',
      'grok-3-mini': 'xAI',
      'grok-4-fast-reasoning': 'xAI',
      'whisper': 'OpenAI',
    };

    // Group by provider
    const byProvider: Record<string, number> = {};
    let totalRequests = 0;

    logs.forEach(log => {
      const provider = providerMap[log.model] || 'Other';
      byProvider[provider] = (byProvider[provider] || 0) + 1;
      totalRequests++;
    });

    // Convert to array with percentages
    const providerBreakdown = Object.entries(byProvider)
      .map(([provider, count]) => ({
        provider,
        requests: count,
        percentage: totalRequests > 0 ? Math.round((count / totalRequests) * 100) : 0,
      }))
      .sort((a, b) => b.requests - a.requests);

    return { providerBreakdown };
  });
};
