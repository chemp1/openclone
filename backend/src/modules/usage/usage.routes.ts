import { FastifyPluginAsync } from 'fastify';
import prisma from '../../utils/prisma.js';

export const usageRoutes: FastifyPluginAsync = async (fastify) => {
  // Auth middleware
  fastify.addHook('preHandler', async (request, reply) => {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.code(401).send({ error: 'Unauthorized' });
    }
  });

  // Get current user's usage logs
  fastify.get('/logs', async (request) => {
    const user = request.user as any;
    const userId = user.userId;
    const query = request.query as any;

    // Get query parameters for pagination and filtering
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 50;
    const skip = (page - 1) * limit;

    const model = query.model as string | undefined;
    const success = query.success === 'true' ? true : query.success === 'false' ? false : undefined;

    // Build where clause
    const where: any = { userId };
    if (model) where.model = model;
    if (success !== undefined) where.success = success;

    // Get logs with pagination
    const [logs, total] = await Promise.all([
      prisma.usageLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          model: true,
          promptTokens: true,
          completionTokens: true,
          totalTokens: true,
          costCents: true,
          latencyMs: true,
          statusCode: true,
          success: true,
          error: true,
          createdAt: true,
        },
      }),
      prisma.usageLog.count({ where }),
    ]);

    // Calculate statistics
    const stats = await prisma.usageLog.aggregate({
      where: { userId },
      _sum: {
        costCents: true,
        promptTokens: true,
        completionTokens: true,
        totalTokens: true,
      },
      _count: {
        id: true,
      },
    });

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      stats: {
        totalCost: stats._sum.costCents || 0,
        totalRequests: stats._count.id || 0,
        totalInputTokens: stats._sum.promptTokens || 0,
        totalOutputTokens: stats._sum.completionTokens || 0,
        totalTokens: stats._sum.totalTokens || 0,
      },
    };
  });

  // Get usage summary by model
  fastify.get('/summary', async (request) => {
    const user = request.user as any;
    const userId = user.userId;

    // Group by model
    const modelStats = await prisma.usageLog.groupBy({
      by: ['model'],
      where: { userId },
      _sum: {
        costCents: true,
        promptTokens: true,
        completionTokens: true,
        totalTokens: true,
      },
      _count: {
        id: true,
      },
      orderBy: {
        _sum: {
          costCents: 'desc',
        },
      },
    });

    return {
      models: modelStats.map(stat => ({
        model: stat.model,
        requests: stat._count.id,
        cost: stat._sum.costCents || 0,
        inputTokens: stat._sum.promptTokens || 0,
        outputTokens: stat._sum.completionTokens || 0,
        totalTokens: stat._sum.totalTokens || 0,
      })),
    };
  });
};
