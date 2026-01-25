import { FastifyPluginAsync } from 'fastify';
import prisma from '../../utils/prisma.js';
import { requireAdmin } from '../../middleware/requireAdmin.js';

export const adminRoutes: FastifyPluginAsync = async (fastify) => {
  // Get all users
  fastify.get('/users', { preHandler: requireAdmin }, async (request) => {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
        _count: {
          select: {
            usageLogs: true,
            apiKeys: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const usersWithStats = users.map(u => ({
      id: u.id,
      name: u.name || 'User',
      email: u.email,
      role: u.role as 'user' | 'admin',
      status: u.status as 'active' | 'suspended',
      joinedAt: u.createdAt.toISOString().split('T')[0],
      usageCount: u._count.usageLogs,
    }));

    return { users: usersWithStats };
  });

  // Toggle user status (suspend/activate)
  fastify.patch('/users/:id/status', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return reply.code(404).send({ error: 'User not found' });
    }

    const newStatus = user.status === 'active' ? 'suspended' : 'active';
    await prisma.user.update({
      where: { id },
      data: { status: newStatus },
    });

    return { success: true, status: newStatus };
  });

  // Toggle user role (admin/user)
  fastify.patch('/users/:id/role', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return reply.code(404).send({ error: 'User not found' });
    }

    const newRole = user.role === 'admin' ? 'user' : 'admin';
    await prisma.user.update({
      where: { id },
      data: { role: newRole },
    });

    return { success: true, role: newRole };
  });

  // Get user stats
  fastify.get('/users/:id/stats', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };

    const [user, logs, balance] = await Promise.all([
      prisma.user.findUnique({
        where: { id },
        include: { _count: { select: { apiKeys: true } } },
      }),
      prisma.usageLog.findMany({
        where: { userId: id },
        orderBy: { createdAt: 'desc' },
        take: 100,
      }),
      prisma.balance.findUnique({ where: { userId: id } }),
    ]);

    if (!user) {
      return reply.code(404).send({ error: 'User not found' });
    }

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
        apiKeysCount: user._count.apiKeys,
        spendingLimitCents: user.spendingLimitCents ? Number(user.spendingLimitCents) : null,
        telegramChatId: user.telegramChatId,
      },
      logs,
      balance: balance?.balanceCents ? Number(balance.balanceCents) : 0,
    };
  });

  // Delete user
  fastify.delete('/users/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const currentUser = (request.user as any);

    // Prevent self-deletion
    if (currentUser.userId === id) {
      return reply.code(400).send({ error: 'Cannot delete your own account' });
    }

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return reply.code(404).send({ error: 'User not found' });
    }

    // Delete user (cascade will handle related records)
    await prisma.user.delete({ where: { id } });

    return { success: true };
  });

  // Add balance (top-up)
  fastify.post('/users/:id/topup', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { amountCents, description } = request.body as { amountCents: number; description?: string };
    const currentUser = (request.user as any);

    if (!amountCents || amountCents <= 0) {
      return reply.code(400).send({ error: 'Amount must be positive' });
    }

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return reply.code(404).send({ error: 'User not found' });
    }

    // Create transaction and update balance
    await prisma.$transaction([
      prisma.transaction.create({
        data: {
          userId: id,
          type: 'topup',
          amountCents: Math.floor(amountCents),
          description: description || 'Manual top-up by admin',
          createdBy: currentUser.userId,
        },
      }),
      prisma.balance.upsert({
        where: { userId: id },
        create: {
          userId: id,
          balanceCents: Math.floor(amountCents),
        },
        update: {
          balanceCents: {
            increment: Math.floor(amountCents),
          },
        },
      }),
    ]);

    const updatedBalance = await prisma.balance.findUnique({ where: { userId: id } });
    const balanceCents = updatedBalance?.balanceCents ? Number(updatedBalance.balanceCents) : 0;

    return {
      success: true,
      newBalance: {
        balanceCents,
        balanceUsd: (balanceCents / 100).toFixed(2),
      },
    };
  });

  // Update spending limit
  fastify.patch('/users/:id/spending-limit', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { limitCents } = request.body as { limitCents: number | null };

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return reply.code(404).send({ error: 'User not found' });
    }

    await prisma.user.update({
      where: { id },
      data: { spendingLimitCents: limitCents },
    });

    return {
      success: true,
      spendingLimit: {
        limitCents,
        limitUsd: limitCents ? (limitCents / 100).toFixed(2) : null,
      },
    };
  });

  // Get transactions
  fastify.get('/users/:id/transactions', { preHandler: requireAdmin }, async (request, reply) => {
    const { id } = request.params as { id: string };

    const transactions = await prisma.transaction.findMany({
      where: { userId: id },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return { transactions };
  });
};
