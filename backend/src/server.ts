import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';
import { config } from './config/env.js';

// Import routes
import { authRoutes } from './modules/auth/auth.routes.js';
import { keysRoutes } from './modules/keys/keys.routes.js';
import { proxyRoutes } from './modules/proxy/proxy.routes.js';
import { analyticsRoutes } from './modules/analytics/analytics.routes.js';
import { adminRoutes } from './modules/admin/admin.routes.js';
import { usageRoutes } from './modules/usage/usage.routes.js';

const fastify = Fastify({
  logger: true,
});

// Register plugins
await fastify.register(cors, {
  origin: [config.frontend.url, 'http://open.hegai.net', 'https://open.hegai.net'],
  credentials: true,
});

await fastify.register(jwt, {
  secret: config.jwtSecret,
});

await fastify.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

// Health check
fastify.get('/health', async () => {
  return { status: 'ok' };
});

// Register routes
await fastify.register(authRoutes, { prefix: '/api/auth' });
await fastify.register(keysRoutes, { prefix: '/api/keys' });
await fastify.register(analyticsRoutes, { prefix: '/api/analytics' });
await fastify.register(adminRoutes, { prefix: '/api/admin' });
await fastify.register(usageRoutes, { prefix: '/api/usage' });
await fastify.register(proxyRoutes, { prefix: '/v1' });

// Start server
try {
  await fastify.listen({ port: config.port, host: '0.0.0.0' });
  console.log(`Server listening on port ${config.port}`);
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}
