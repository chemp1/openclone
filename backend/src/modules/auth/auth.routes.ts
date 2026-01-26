import { FastifyPluginAsync } from 'fastify';
import prisma from '../../utils/prisma.js';
import { hashPassword, verifyPassword } from '../../utils/crypto.js';
import { z } from 'zod';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const authRoutes: FastifyPluginAsync = async (fastify) => {
  // Register
  fastify.post('/register', async (request, reply) => {
    try {
      const body = registerSchema.parse(request.body);

      // Check if user exists
      const existing = await prisma.user.findUnique({
        where: { email: body.email },
      });

      if (existing) {
        return reply.code(400).send({ error: 'User already exists' });
      }

      // Create user
      const hashedPw = await hashPassword(body.password);
      const user = await prisma.user.create({
        data: {
          email: body.email,
          password: hashedPw,
          name: body.name || body.email.split('@')[0],
          balance: {
            create: {
              balanceCents: 0,
            },
          },
        },
      });

      // Generate token
      const token = fastify.jwt.sign({ userId: user.id, email: user.email });

      return {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status
        }
      };
    } catch (error: any) {
      fastify.log.error('Register error:', error);
      if (error instanceof z.ZodError) {
        return reply.code(400).send({ error: error.issues });
      }
      return reply.code(500).send({ error: 'Internal server error', details: error.message });
    }
  });

  // Login
  fastify.post('/login', async (request, reply) => {
    try {
      const body = loginSchema.parse(request.body);

      // Find user
      const user = await prisma.user.findUnique({
        where: { email: body.email },
      });

      if (!user) {
        return reply.code(401).send({ error: 'Invalid credentials' });
      }

      // Verify password
      const valid = await verifyPassword(body.password, user.password);
      if (!valid) {
        return reply.code(401).send({ error: 'Invalid credentials' });
      }

      // Check if user is suspended
      if (user.status === 'suspended') {
        return reply.code(403).send({ error: 'Account suspended. Please contact support.' });
      }

      // Generate token
      const token = fastify.jwt.sign({ userId: user.id, email: user.email });

      return {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status
        }
      };
    } catch (error: any) {
      fastify.log.error('Login error:', error);
      if (error instanceof z.ZodError) {
        return reply.code(400).send({ error: error.issues });
      }
      return reply.code(500).send({ error: 'Internal server error', details: error.message });
    }
  });

  // Get current user
  fastify.get('/me', {
    preHandler: async (request, reply) => {
      try {
        await request.jwtVerify();
      } catch (err) {
        reply.code(401).send({ error: 'Unauthorized' });
      }
    },
  }, async (request, reply) => {
    const { userId } = request.user as any;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      return reply.code(404).send({ error: 'User not found' });
    }

    return { user };
  });
};
