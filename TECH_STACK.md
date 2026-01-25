# Рекомендуемый технологический стек

## Выбор основного языка: Node.js (TypeScript)

### Почему Node.js, а не Go:

**Преимущества Node.js для этого проекта**:
1. **Ecosystem для LLM**: готовые SDK для всех провайдеров (openai, @anthropic-ai/sdk, @google/generative-ai)
2. **Быстрая разработка**: rich ecosystem, меньше boilerplate
3. **SSE/Streaming**: отличная поддержка streaming из коробки
4. **Full-stack TypeScript**: один язык для backend и frontend
5. **JSON handling**: нативная работа с JSON (все LLM API работают с JSON)
6. **Community**: больше примеров и решений для AI/LLM proxy

**Когда стоит выбрать Go**:
- Если нужна максимальная производительность при > 10k RPS
- Если команда уже пишет на Go
- Если критична низкая latency (< 5ms overhead)

Для MVP и среднего масштаба (< 5k RPS) Node.js оптимален.

---

## Backend Stack

### Core
```json
{
  "runtime": "Node.js 20+ LTS",
  "language": "TypeScript 5+",
  "framework": "Fastify 4.x",
  "validation": "Zod"
}
```

**Почему Fastify**:
- Быстрее Express (2-3x)
- Built-in validation через JSON Schema
- Отличная поддержка TypeScript
- Plugin architecture
- Async/await first

### Database & ORM
```json
{
  "database": "PostgreSQL 15+",
  "orm": "Prisma 5+",
  "migrations": "Prisma Migrate",
  "connection_pool": "@prisma/client"
}
```

### Caching & Queue
```json
{
  "cache": "Redis 7+ (ioredis)",
  "queue": "BullMQ",
  "session": "Redis"
}
```

### LLM Provider SDKs
```json
{
  "openai": "openai ^4.0.0",
  "anthropic": "@anthropic-ai/sdk ^0.20.0",
  "azure": "@azure/openai ^1.0.0",
  "google": "@google/generative-ai ^0.2.0"
}
```

### Security
```json
{
  "encryption": "bcrypt (passwords), crypto (API keys)",
  "jwt": "jsonwebtoken",
  "rate_limiting": "@fastify/rate-limit",
  "helmet": "@fastify/helmet",
  "cors": "@fastify/cors"
}
```

### Monitoring & Logging
```json
{
  "logging": "pino (built-in Fastify)",
  "metrics": "prom-client (Prometheus)",
  "tracing": "@opentelemetry/sdk-node",
  "error_tracking": "@sentry/node"
}
```

### Testing
```json
{
  "unit": "Vitest",
  "integration": "Vitest + Testcontainers",
  "e2e": "Playwright",
  "mocking": "Nock (HTTP mocking)"
}
```

---

## Frontend Stack (Admin Panel)

### Core Framework
```json
{
  "framework": "Next.js 14+ (App Router)",
  "language": "TypeScript",
  "styling": "Tailwind CSS 3+",
  "ui_components": "Shadcn/ui"
}
```

**Почему Next.js App Router**:
- Server Components для быстрой загрузки
- Built-in API routes (не нужен отдельный BFF)
- Отличный DX
- SEO ready (для landing page)

### UI Components & Styling
```json
{
  "component_library": "Shadcn/ui (Radix UI primitives)",
  "icons": "lucide-react",
  "charts": "Recharts",
  "tables": "@tanstack/react-table",
  "forms": "React Hook Form + Zod",
  "notifications": "sonner"
}
```

### State Management
```json
{
  "server_state": "@tanstack/react-query",
  "client_state": "Zustand",
  "form_state": "React Hook Form"
}
```

**Почему не Redux**: Zustand проще, меньше boilerplate, достаточно для админки

### Data Fetching
```json
{
  "client": "@tanstack/react-query",
  "http": "ky (modern fetch wrapper)",
  "websocket": "Socket.io-client (для real-time метрик)"
}
```

---

## Infrastructure

### Development
```yaml
Docker Compose:
  - postgres:15-alpine
  - redis:7-alpine
  - mailhog (email testing)

Dev Tools:
  - tsx (TypeScript runner)
  - nodemon
  - prisma studio
```

### Production

#### Option 1: VPS/Dedicated (для начала)
```yaml
Server:
  - Ubuntu 22.04 LTS
  - Docker + Docker Compose
  - Nginx (reverse proxy + SSL)
  - Certbot (Let's Encrypt)

Stack:
  - App: Docker container (Node.js)
  - DB: PostgreSQL (managed или self-hosted)
  - Cache: Redis (managed или self-hosted)
  - Backups: Automated via cron + S3
```

#### Option 2: Kubernetes (при масштабировании)
```yaml
Orchestration: Kubernetes
Ingress: Nginx Ingress Controller
Cert Management: cert-manager
Secrets: Sealed Secrets или External Secrets Operator
Monitoring: Prometheus + Grafana
```

### Cloud Providers (рекомендации)

**Для начала (MVP)**:
- **Hetzner**: дешево, хороший performance (VPS €20-50/мес)
- **DigitalOcean**: простота, managed DB/Redis (€50-100/мес)
- **Linode**: аналог DO, немного дешевле

**При росте**:
- **AWS**: ECS/EKS, RDS, ElastiCache
- **GCP**: GKE, Cloud SQL, MemoryStore
- **Azure**: AKS (если уже есть аккаунт для OpenAI)

---

## CI/CD

### GitHub Actions Pipeline

```yaml
Stages:
  1. Lint & Format:
     - ESLint
     - Prettier
     - TypeScript check

  2. Test:
     - Unit tests (Vitest)
     - Integration tests (Testcontainers)
     - Coverage report

  3. Build:
     - Docker image build
     - Multi-stage build (prod image)

  4. Deploy:
     - Staging: auto-deploy on merge to develop
     - Production: manual approval + deploy on tag

  5. Post-Deploy:
     - Smoke tests
     - Rollback on failure
```

---

## File Structure

```
clonerouter/
├── apps/
│   ├── api/                    # Main API service
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── auth/
│   │   │   │   ├── billing/
│   │   │   │   ├── proxy/     # LLM proxy logic
│   │   │   │   ├── admin/
│   │   │   │   └── analytics/
│   │   │   ├── shared/
│   │   │   │   ├── types/
│   │   │   │   ├── utils/
│   │   │   │   └── constants/
│   │   │   ├── config/
│   │   │   ├── plugins/       # Fastify plugins
│   │   │   └── server.ts
│   │   ├── tests/
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   └── web/                    # Admin panel (Next.js)
│       ├── app/
│       │   ├── (auth)/
│       │   ├── (dashboard)/
│       │   └── api/           # API routes
│       ├── components/
│       ├── lib/
│       ├── public/
│       └── package.json
│
├── packages/
│   ├── database/              # Prisma schema
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   └── src/               # Generated Prisma client
│   │
│   ├── shared/                # Shared types/utils
│   │   └── src/
│   │       ├── types/
│   │       └── utils/
│   │
│   └── eslint-config/         # Shared ESLint config
│
├── docker/
│   ├── docker-compose.yml
│   ├── docker-compose.prod.yml
│   └── nginx.conf
│
├── k8s/                       # Kubernetes manifests (later)
│   ├── api/
│   ├── web/
│   └── infrastructure/
│
├── scripts/
│   ├── setup-dev.sh
│   ├── seed-db.ts
│   └── migrate-db.sh
│
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy.yml
│
├── ARCHITECTURE.md
├── TECH_STACK.md
├── package.json              # Root package.json (monorepo)
├── pnpm-workspace.yaml
├── turbo.json                # Turborepo config
└── tsconfig.json             # Base TS config
```

---

## Monorepo Management

### Package Manager: pnpm

**Почему pnpm**:
- Быстрее npm/yarn (до 2x)
- Эффективное использование диска (symlinks)
- Strict node_modules (нет phantom dependencies)
- Workspace support

### Build System: Turborepo

**Преимущества**:
- Incremental builds
- Remote caching
- Parallel execution
- Built-in monorepo support

```json
{
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "test": {
      "dependsOn": ["build"],
      "outputs": []
    },
    "lint": {
      "outputs": []
    },
    "dev": {
      "cache": false,
      "persistent": true
    }
  }
}
```

---

## Environment Variables

### Development (.env.local)
```bash
# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/llmrouter"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_SECRET="dev-secret-change-in-prod"

# Providers (test keys)
AZURE_OPENAI_ENDPOINT="https://xxx.openai.azure.com/"
AZURE_OPENAI_KEY="xxx"
ANTHROPIC_API_KEY="sk-ant-xxx"
OPENAI_API_KEY="sk-xxx"

# App
NODE_ENV="development"
PORT=3000
API_URL="http://localhost:3000"
```

### Production (.env.production)
```bash
# Use secrets manager (Vault, AWS Secrets Manager, etc.)
# Never commit production secrets to git
```

---

## Security Best Practices

### API Key Storage
```typescript
// Hash API keys before storing
import crypto from 'crypto';

function hashApiKey(key: string): string {
  return crypto
    .createHash('sha256')
    .update(key)
    .digest('hex');
}

// Store only hash in DB
// Compare incoming key hash with stored hash
```

### Encryption at Rest
```typescript
// Use @47ng/cloak or similar for encrypting provider credentials
import { createCloak } from '@47ng/cloak';

const cloak = createCloak({
  key: process.env.ENCRYPTION_KEY!,
});

const encrypted = cloak.encrypt(credentials);
const decrypted = cloak.decrypt(encrypted);
```

### Rate Limiting
```typescript
// Per API key
await fastify.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
  keyGenerator: (req) => req.headers['x-api-key'],
});

// Per IP (DDoS protection)
await fastify.register(rateLimit, {
  max: 1000,
  timeWindow: '1 minute',
  keyGenerator: (req) => req.ip,
});
```

---

## Performance Targets

### API Latency
- P50: < 100ms (proxy overhead)
- P95: < 200ms
- P99: < 500ms

### Throughput
- MVP: 100-500 RPS
- Growth: 1k-5k RPS
- Scale: 10k+ RPS

### Database
- Connection pool: 10-20 connections
- Query timeout: 5s
- Index all foreign keys

### Caching Strategy
```
API key validation: 5 min TTL
User balance: 30 sec TTL
Model pricing: 1 hour TTL
Provider health: 1 min TTL
```

---

## Cost Estimation (Monthly)

### MVP Phase
```
Hetzner VPS (CPX31): €15
PostgreSQL: €10 (or included)
Redis: €5 (or included)
Domain + SSL: €2
Total: ~€30-50/month
```

### Growth Phase (1k users)
```
DigitalOcean App Platform: €50-100
Managed PostgreSQL: €25
Managed Redis: €15
Monitoring (Sentry, etc.): €50
Total: ~€150-200/month
```

### Scale Phase (10k+ users)
```
AWS ECS/EKS: €200-500
RDS PostgreSQL: €100-200
ElastiCache Redis: €50-100
CloudFront CDN: €20-50
Monitoring & Logs: €100
Total: ~€500-1000/month
```

Не включены затраты на LLM API (pass-through с наценкой).

---

## Next Steps

1. Выбрать cloud provider для MVP
2. Создать структуру монорепо
3. Настроить Prisma + PostgreSQL
4. Реализовать базовый API Gateway
5. Интеграция первого провайдера (Azure OpenAI)
