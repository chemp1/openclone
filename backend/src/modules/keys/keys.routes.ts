import { FastifyPluginAsync } from 'fastify';
import prisma from '../../utils/prisma.js';
import { generateApiKey, hashApiKey } from '../../utils/crypto.js';
import { z } from 'zod';


const createKeySchema = z.object({
  name: z.string().min(1),
  rateLimitRpm: z.number().int().positive().optional(),
});

export const keysRoutes: FastifyPluginAsync = async (fastify) => {
  // Auth middleware
  fastify.addHook('preHandler', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.code(401).send({ error: 'Unauthorized' });
    }
  });

  // Get all keys
  fastify.get('/', async (request) => {
    const { userId } = request.user as any;

    const keys = await prisma.apiKey.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
        keyPrefix: true,
        fullKey: true,
        enabled: true,
        rateLimitRpm: true,
        lastUsedAt: true,
        createdAt: true,
        _count: {
          select: { usageLogs: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return { keys };
  });

  // Create new key
  fastify.post('/', async (request, reply) => {
    try {
      const { userId } = request.user as any;
      const body = createKeySchema.parse(request.body);

      // Generate API key
      const apiKey = generateApiKey();
      const keyHash = hashApiKey(apiKey);
      // Show first 20 chars + last 10 chars with ... in between
      const keyPrefix = apiKey.substring(0, 20) + '...' + apiKey.substring(apiKey.length - 10);

      // Create in database
      const key = await prisma.apiKey.create({
        data: {
          userId,
          keyHash,
          keyPrefix,
          fullKey: apiKey, // Store full key for viewing later
          name: body.name,
          rateLimitRpm: body.rateLimitRpm || 100,
        },
      });

      // Return the full key ONLY once
      return {
        key: {
          id: key.id,
          name: key.name,
          apiKey, // Full key shown only once
          keyPrefix,
          createdAt: key.createdAt,
        },
      };
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return reply.code(400).send({ error: error.issues });
      }
      return reply.code(500).send({ error: 'Internal server error' });
    }
  });

  // Delete key
  fastify.delete('/:id', async (request, reply) => {
    const { userId } = request.user as any;
    const { id } = request.params as { id: string };

    // Check ownership
    const key = await prisma.apiKey.findFirst({
      where: { id, userId },
    });

    if (!key) {
      return reply.code(404).send({ error: 'Key not found' });
    }

    // Delete
    await prisma.apiKey.delete({ where: { id } });

    return { success: true };
  });

  // Get balance
  fastify.get('/balance', async (request) => {
    const { userId } = request.user as any;

    const balance = await prisma.balance.findUnique({
      where: { userId },
    });

    const balanceCents = balance?.balanceCents ? Number(balance.balanceCents) : 0;

    return {
      balance: {
        balanceCents: balanceCents,
        balanceUsd: (balanceCents / 100).toFixed(2),
      },
    };
  });
};
