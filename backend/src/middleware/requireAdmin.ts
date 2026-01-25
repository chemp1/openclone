import { FastifyRequest, FastifyReply } from 'fastify';
import prisma from '../utils/prisma.js';

export async function requireAdmin(request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify();
    const { userId } = request.user as any;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.role !== 'admin') {
      return reply.code(403).send({ error: 'Admin access required' });
    }
  } catch (err) {
    return reply.code(401).send({ error: 'Unauthorized' });
  }
}
