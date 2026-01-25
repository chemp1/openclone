# MVP Development Roadmap

## Цель MVP

Создать минимально жизнеспособный продукт (MVP) для тестирования основной функциональности:
- Проксирование запросов к Azure OpenAI
- Базовая аутентификация и биллинг
- Простая админка для управления

**Срок**: 2-3 недели для 1 разработчика

---

## Phase 1: Project Setup (Day 1-2)

### Day 1: Infrastructure

**Задачи**:
- [ ] Создать monorepo структуру (pnpm + turborepo)
- [ ] Настроить TypeScript конфигурацию
- [ ] Настроить ESLint + Prettier
- [ ] Создать Docker Compose для dev окружения
- [ ] Инициализировать Git репозиторий

**Deliverables**:
```
clonerouter/
├── apps/
│   ├── api/          # Backend API
│   └── web/          # Admin panel
├── packages/
│   ├── database/     # Prisma
│   └── shared/       # Shared types
├── docker/
│   └── docker-compose.yml
└── package.json
```

### Day 2: Database Setup

**Задачи**:
- [ ] Настроить Prisma
- [ ] Создать схему для MVP (users, api_keys, balances, usage_logs, models)
- [ ] Написать seed скрипт
- [ ] Запустить первую миграцию

**Минимальная схема для MVP**:
```prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String
  role      String   @default("user")
  status    String   @default("active")
  apiKeys   ApiKey[]
  balance   Balance?
  createdAt DateTime @default(now())
}

model ApiKey {
  id         String   @id @default(uuid())
  userId     String
  user       User     @relation(fields: [userId], references: [id])
  keyHash    String   @unique
  keyPrefix  String
  name       String
  enabled    Boolean  @default(true)
  rateLimitRpm Int    @default(100)
  createdAt  DateTime @default(now())
  usageLogs  UsageLog[]
}

model Balance {
  userId       String @id
  user         User   @relation(fields: [userId], references: [id])
  balanceCents BigInt @default(0)
  updatedAt    DateTime @updatedAt
}

model UsageLog {
  id              String   @id @default(uuid())
  userId          String
  apiKeyId        String
  apiKey          ApiKey   @relation(fields: [apiKeyId], references: [id])
  model           String
  promptTokens    Int
  completionTokens Int
  totalCostCents  Int
  latencyMs       Int?
  success         Boolean
  createdAt       DateTime @default(now())
}
```

---

## Phase 2: Backend API (Day 3-7)

### Day 3-4: Core API Setup

**Задачи**:
- [ ] Настроить Fastify server
- [ ] Реализовать базовую аутентификацию (JWT)
- [ ] API endpoint для регистрации/логина
- [ ] Middleware для валидации API ключей
- [ ] Базовый error handling

**Endpoints**:
```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
GET  /api/auth/me
```

**Пример кода**:
```typescript
// apps/api/src/modules/auth/auth.routes.ts
import { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().optional(),
});

export const authRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post('/register', async (request, reply) => {
    const body = registerSchema.parse(request.body);

    // Hash password
    const hashedPassword = await fastify.bcrypt.hash(body.password);

    // Create user
    const user = await fastify.prisma.user.create({
      data: {
        email: body.email,
        password: hashedPassword,
        name: body.name,
      },
    });

    // Create default balance
    await fastify.prisma.balance.create({
      data: {
        userId: user.id,
        balanceCents: 1000, // $10 welcome bonus
      },
    });

    // Generate JWT
    const token = fastify.jwt.sign({ userId: user.id });

    return { token, user: { id: user.id, email: user.email } };
  });
};
```

### Day 5-6: Azure OpenAI Proxy

**Задачи**:
- [ ] Реализовать OpenAI-совместимый endpoint
- [ ] Интеграция с Azure OpenAI SDK
- [ ] Token counting (tiktoken)
- [ ] Streaming support
- [ ] Логирование запросов в usage_logs

**Endpoints**:
```
POST /v1/chat/completions
GET  /v1/models
```

**Пример кода**:
```typescript
// apps/api/src/modules/proxy/proxy.routes.ts
import { AzureOpenAI } from '@azure/openai';
import { encoding_for_model } from 'tiktoken';

export const proxyRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post('/v1/chat/completions', async (request, reply) => {
    // 1. Validate API key
    const apiKey = request.headers['authorization']?.replace('Bearer ', '');
    const hashedKey = hashApiKey(apiKey);

    const keyRecord = await fastify.prisma.apiKey.findUnique({
      where: { keyHash: hashedKey },
      include: { user: { include: { balance: true } } },
    });

    if (!keyRecord || !keyRecord.enabled) {
      return reply.code(401).send({ error: 'Invalid API key' });
    }

    // 2. Check balance
    if (keyRecord.user.balance.balanceCents <= 0) {
      return reply.code(402).send({ error: 'Insufficient balance' });
    }

    // 3. Count input tokens
    const body = request.body as any;
    const encoder = encoding_for_model('gpt-4');
    const promptTokens = encoder.encode(JSON.stringify(body.messages)).length;
    encoder.free();

    // 4. Call Azure OpenAI
    const startTime = Date.now();
    const azure = new AzureOpenAI({
      endpoint: process.env.AZURE_OPENAI_ENDPOINT!,
      apiKey: process.env.AZURE_OPENAI_KEY!,
      apiVersion: '2024-02-15-preview',
    });

    try {
      const response = await azure.chat.completions.create({
        model: body.model,
        messages: body.messages,
        stream: body.stream || false,
      });

      const latencyMs = Date.now() - startTime;
      const completionTokens = response.usage?.completion_tokens || 0;

      // 5. Calculate cost (example: $0.03 per 1k input, $0.06 per 1k output)
      const inputCostCents = Math.ceil((promptTokens / 1000) * 3);
      const outputCostCents = Math.ceil((completionTokens / 1000) * 6);
      const totalCostCents = inputCostCents + outputCostCents;

      // 6. Deduct from balance
      await fastify.prisma.$transaction([
        // Update balance
        fastify.prisma.balance.update({
          where: { userId: keyRecord.userId },
          data: { balanceCents: { decrement: totalCostCents } },
        }),

        // Log usage
        fastify.prisma.usageLog.create({
          data: {
            userId: keyRecord.userId,
            apiKeyId: keyRecord.id,
            model: body.model,
            promptTokens,
            completionTokens,
            totalCostCents,
            latencyMs,
            success: true,
          },
        }),
      ]);

      return response;
    } catch (error) {
      // Log error
      await fastify.prisma.usageLog.create({
        data: {
          userId: keyRecord.userId,
          apiKeyId: keyRecord.id,
          model: body.model,
          promptTokens,
          completionTokens: 0,
          totalCostCents: 0,
          latencyMs: Date.now() - startTime,
          success: false,
        },
      });

      throw error;
    }
  });
};
```

### Day 7: Management API

**Задачи**:
- [ ] CRUD endpoints для API ключей
- [ ] Endpoint для проверки баланса
- [ ] Endpoint для истории использования
- [ ] Simple rate limiting

**Endpoints**:
```
GET    /api/keys
POST   /api/keys
DELETE /api/keys/:id

GET /api/balance
GET /api/usage
GET /api/usage/summary
```

---

## Phase 3: Frontend Admin Panel (Day 8-11)

### Day 8-9: Setup & Authentication

**Задачи**:
- [ ] Next.js 14 setup с App Router
- [ ] Shadcn/ui установка
- [ ] Login/Register страницы
- [ ] Protected routes middleware
- [ ] React Query setup

**Структура**:
```
apps/web/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── page.tsx        # Dashboard
│   │   ├── keys/           # API Keys
│   │   ├── usage/          # Usage stats
│   │   └── billing/        # Balance & topup
│   └── api/                # API routes (proxy to backend)
└── components/
    ├── ui/                 # Shadcn components
    └── dashboard/
```

### Day 10: Dashboard & API Keys

**Задачи**:
- [ ] Dashboard с основными метриками
- [ ] Страница управления API ключами
- [ ] Генерация новых ключей
- [ ] Копирование ключей в clipboard

**Компоненты**:
```typescript
// Dashboard metrics
<div className="grid gap-4 md:grid-cols-3">
  <Card>
    <CardHeader>Current Balance</CardHeader>
    <CardContent>
      <div className="text-3xl font-bold">${balance}</div>
    </CardContent>
  </Card>

  <Card>
    <CardHeader>This Month</CardHeader>
    <CardContent>
      <div className="text-3xl font-bold">{requestCount}</div>
      <p className="text-muted">requests</p>
    </CardContent>
  </Card>

  <Card>
    <CardHeader>Total Spent</CardHeader>
    <CardContent>
      <div className="text-3xl font-bold">${totalSpent}</div>
    </CardContent>
  </Card>
</div>
```

### Day 11: Usage Analytics

**Задачи**:
- [ ] Таблица с историей запросов
- [ ] Фильтры по дате/модели
- [ ] Графики использования (Recharts)
- [ ] Export в CSV (опционально)

---

## Phase 4: Security & Polish (Day 12-14)

### Day 12: Security Basics

**Задачи**:
- [ ] Rate limiting (fastify-rate-limit)
- [ ] CORS configuration
- [ ] Helmet для security headers
- [ ] Input validation на всех endpoints
- [ ] API key hashing (SHA-256)

### Day 13: Testing

**Задачи**:
- [ ] Unit тесты для критичных функций
- [ ] Integration тесты для API endpoints
- [ ] E2E тест основного flow (регистрация → создание ключа → запрос)

**Пример теста**:
```typescript
// apps/api/tests/proxy.test.ts
import { describe, it, expect, beforeAll } from 'vitest';
import { buildApp } from '../src/server';

describe('Proxy API', () => {
  let app: any;
  let apiKey: string;

  beforeAll(async () => {
    app = await buildApp();
    // Create test user and API key
    const user = await createTestUser(app);
    apiKey = await createTestApiKey(app, user.id);
  });

  it('should proxy chat completion request', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/v1/chat/completions',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
      payload: {
        model: 'gpt-4',
        messages: [{ role: 'user', content: 'Hello!' }],
      },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toHaveProperty('choices');
  });
});
```

### Day 14: Documentation & Deployment Prep

**Задачи**:
- [ ] README с инструкциями по запуску
- [ ] API документация (Swagger/OpenAPI)
- [ ] Environment variables документация
- [ ] Docker build для production
- [ ] Deployment checklist

---

## Phase 5: Deployment (Day 15)

### Production Deployment

**Задачи**:
- [ ] Настроить VPS (Hetzner/DigitalOcean)
- [ ] Установить Docker + Docker Compose
- [ ] Настроить PostgreSQL
- [ ] Настроить Nginx reverse proxy
- [ ] SSL сертификат (Let's Encrypt)
- [ ] Deploy backend + frontend
- [ ] Smoke tests

**Docker Compose Production**:
```yaml
# docker/docker-compose.prod.yml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      POSTGRES_DB: llmrouter
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    restart: unless-stopped

  api:
    build:
      context: ..
      dockerfile: apps/api/Dockerfile
    environment:
      DATABASE_URL: postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/llmrouter
      JWT_SECRET: ${JWT_SECRET}
      AZURE_OPENAI_ENDPOINT: ${AZURE_OPENAI_ENDPOINT}
      AZURE_OPENAI_KEY: ${AZURE_OPENAI_KEY}
    depends_on:
      - postgres
    restart: unless-stopped

  web:
    build:
      context: ..
      dockerfile: apps/web/Dockerfile
    environment:
      NEXT_PUBLIC_API_URL: https://api.yourdomain.com
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - api
      - web
    restart: unless-stopped

volumes:
  postgres_data:
```

---

## MVP Feature Checklist

### Must Have (Critical)
- [x] User registration & authentication
- [x] API key generation & management
- [x] Azure OpenAI proxy (chat completions)
- [x] Token counting & cost calculation
- [x] Balance tracking & deduction
- [x] Usage logging
- [x] Basic rate limiting
- [x] Admin dashboard
- [x] Usage history view

### Nice to Have (Can be added post-MVP)
- [ ] Multiple provider support (Claude, OpenAI direct)
- [ ] Content moderation
- [ ] Streaming support
- [ ] Payment integration (Stripe)
- [ ] Email notifications
- [ ] Advanced analytics
- [ ] Webhooks
- [ ] Team/organization support

### Future (Post-MVP)
- [ ] Multi-account Azure rotation
- [ ] Advanced abuse detection
- [ ] Custom pricing per user
- [ ] Referral program
- [ ] API playground
- [ ] Mobile app

---

## Success Metrics for MVP

**Technical**:
- API latency < 200ms (p95)
- Uptime > 99%
- Zero critical bugs in production

**Business**:
- 10 beta users signed up
- 1000+ requests processed
- Positive feedback on core features

---

## Post-MVP Priority

1. **Security Enhancement** (Week 4)
   - Content moderation integration
   - Multi-account Azure setup
   - Advanced rate limiting

2. **Multi-Provider Support** (Week 5)
   - Anthropic Claude integration
   - Provider fallback logic
   - Cost comparison

3. **Billing & Payments** (Week 6)
   - Stripe integration
   - Auto top-up
   - Invoicing

4. **Analytics & Monitoring** (Week 7)
   - Prometheus + Grafana
   - Advanced dashboards
   - Alerting system

---

## Estimated Costs for MVP

**Development** (self-funded):
- Time: 2-3 weeks

**Infrastructure** (monthly):
- Hetzner VPS: €15
- Domain: €2
- Total: €17/month

**API Costs** (variable):
- Azure OpenAI: pass-through + margin
- Start small, scale with users

**Tools** (optional):
- Sentry (error tracking): Free tier
- Cloudflare (CDN/DDoS): Free tier

---

## Next Steps

1. Утвердить этот plan
2. Выбрать domain name
3. Создать Azure OpenAI account (если еще нет)
4. Начать Day 1 tasks

Готов начать реализацию? Дайте знать, с чего начнем!
