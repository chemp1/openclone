# LLM Router - Архитектура проекта

## Обзор
Платформа для агрегации и проксирования доступа к различным LLM API (Azure OpenAI, Claude, GPT, Grok и др.) с биллингом, аналитикой и системой безопасности.

## Основные компоненты

### 1. API Gateway & Proxy Layer
**Назначение**: Единая точка входа для клиентских запросов

**Функции**:
- Прием запросов в OpenAI-совместимом формате
- Маршрутизация к нужному провайдеру (Azure, Anthropic, xAI и др.)
- Трансформация запросов/ответов между форматами
- Rate limiting и throttling
- Кэширование ответов (опционально)
- Streaming поддержка

**Безопасность**:
- Валидация API ключей клиентов
- Request/Response sanitization для защиты от injection
- IP whitelisting/blacklisting
- DDoS защита

### 2. Authentication & Authorization Service
**Функции**:
- Управление API ключами клиентов
- JWT токены для админ-панели
- Role-based access control (RBAC)
- Мультитенантность

**Схема ключей**:
- Префиксы: `llmr_live_...` (production), `llmr_test_...` (testing)
- Scopes: модели, rate limits, функции
- Ротация ключей

### 3. Billing System
**Компоненты**:
- **Usage Tracking**: подсчет токенов в реальном времени
- **Balance Management**: баланс пользователей, пополнения
- **Pricing Engine**: гибкие тарифы, наценки на провайдеров
- **Invoicing**: автоматическая генерация счетов
- **Payment Integration**: Stripe/PayPal/криптовалюты

**Модель биллинга**:
- Pay-as-you-go
- Prepaid credits
- Subscription plans с включенными лимитами
- Volume discounts

### 4. Provider Management Layer
**Функции**:
- Управление credentials провайдеров
- Health checks и failover
- Load balancing между несколькими ключами
- Cost optimization (выбор самого дешевого провайдера)
- Retry logic с экспоненциальным backoff

**Провайдеры**:
```
- Azure OpenAI (GPT-4, GPT-3.5, embeddings)
- Anthropic (Claude 3.x, 4.x)
- OpenAI (GPT-4, GPT-o1)
- xAI (Grok)
- Google (Gemini)
- Mistral AI
- Cohere
- Перplexity
```

### 5. Analytics & Monitoring
**Метрики**:
- Request volume, latency, errors
- Token usage по моделям
- Cost analysis (расходы vs доходы)
- User behavior analytics
- Провайдер performance

**Инструменты**:
- Time-series DB для метрик (InfluxDB/TimescaleDB)
- Real-time dashboards
- Alerting (PagerDuty, Slack)
- Log aggregation (ELK/Loki)

### 6. Admin Panel
**Функционал**:
- User management (создание, блокировка, лимиты)
- Billing overview и транзакции
- Analytics dashboards
- Provider configuration
- System health monitoring
- Audit logs

**Технологии**: React/Next.js + Material-UI/Shadcn

### 7. Security & Compliance Layer

#### Защита от блокировки Azure/провайдеров:

**A. Content Moderation**
- Интеграция Azure Content Safety API
- OpenAI Moderation API
- Собственные фильтры на основе регулярных выражений
- Блокировка запросов с нарушениями ToS
- Rate limiting на пользователя

**B. Abuse Prevention**
- Мониторинг паттернов использования
- Детекция автоматизированного abuse
- CAPTCHA для подозрительной активности
- IP reputation checking
- Fingerprinting устройств

**C. Terms of Service Enforcement**
- Явный ToS для пользователей
- Запрет на перепродажу без нашего согласия
- KYC для крупных клиентов (опционально)
- Автоматическая блокировка при нарушениях

**D. Traffic Obfuscation**
- Ротация Azure endpoints
- User-Agent randomization
- Request batching и debouncing
- Прозрачное распределение между несколькими аккаунтами Azure

**E. Legal Protection**
- Contracts с провайдерами (если возможно)
- Юридическая структура (LLC/Ltd)
- Terms of Service и Privacy Policy
- GDPR compliance
- Логирование согласия пользователей

## Архитектура данных

### База данных (PostgreSQL)

**Таблицы**:

```sql
-- Пользователи
users:
  - id (uuid)
  - email
  - hashed_password
  - role (admin/user)
  - status (active/suspended/banned)
  - created_at
  - updated_at

-- API ключи
api_keys:
  - id (uuid)
  - user_id (fk)
  - key_hash
  - key_prefix
  - name
  - scopes (jsonb)
  - rate_limit
  - expires_at
  - last_used_at
  - created_at

-- Баланс и транзакции
balances:
  - user_id (pk, fk)
  - balance_cents
  - currency
  - updated_at

transactions:
  - id (uuid)
  - user_id (fk)
  - type (credit/debit)
  - amount_cents
  - description
  - metadata (jsonb)
  - created_at

-- Использование
usage_logs:
  - id (uuid)
  - user_id (fk)
  - api_key_id (fk)
  - provider
  - model
  - prompt_tokens
  - completion_tokens
  - cost_cents
  - latency_ms
  - status_code
  - error (text, nullable)
  - created_at

-- Провайдеры
providers:
  - id (uuid)
  - name (azure_openai, anthropic, etc.)
  - credentials (encrypted jsonb)
  - config (jsonb)
  - status (active/inactive)
  - health_check_url
  - priority
  - created_at
  - updated_at

-- Модели
models:
  - id (uuid)
  - provider_id (fk)
  - name (gpt-4, claude-3-opus, etc.)
  - display_name
  - input_cost_per_1k_tokens
  - output_cost_per_1k_tokens
  - our_markup_percent
  - context_window
  - capabilities (jsonb)
  - enabled
  - created_at
  - updated_at
```

### Кэш (Redis)

```
- API key validation cache
- Rate limiting counters
- User balance cache
- Provider health status
- Request deduplication
- Response caching (опционально)
```

### Message Queue (RabbitMQ/SQS)

```
- Async billing events
- Analytics processing
- Webhooks delivery
- Email notifications
- Audit log processing
```

## Технологический стек

### Backend
- **Runtime**: Node.js (TypeScript) или Go
- **Framework**: Express/Fastify или Gin/Fiber
- **ORM**: Prisma (Node.js) или GORM (Go)
- **Validation**: Zod/Joi или Go validator
- **API Documentation**: OpenAPI/Swagger

### Frontend (Admin Panel)
- **Framework**: Next.js 14+ (App Router)
- **UI**: Shadcn/ui + Tailwind CSS
- **State**: Zustand/Jotai
- **Charts**: Recharts/Apache ECharts
- **Forms**: React Hook Form + Zod

### Infrastructure
- **Database**: PostgreSQL 15+
- **Cache**: Redis 7+
- **Queue**: RabbitMQ или AWS SQS
- **Storage**: S3-compatible для логов
- **Monitoring**: Prometheus + Grafana
- **Logging**: Winston/Pino → Loki
- **Tracing**: OpenTelemetry

### DevOps
- **Containerization**: Docker + Docker Compose
- **Orchestration**: Kubernetes (для prod) или Docker Swarm
- **CI/CD**: GitHub Actions
- **IaC**: Terraform или Pulumi
- **Secrets**: HashiCorp Vault или AWS Secrets Manager

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Load Balancer                         │
│                     (Nginx/Cloudflare)                       │
└────────────────────────┬────────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         │               │               │
    ┌────▼────┐     ┌────▼────┐    ┌────▼────┐
    │  API    │     │  API    │    │  API    │
    │ Gateway │     │ Gateway │    │ Gateway │
    │   (1)   │     │   (2)   │    │   (3)   │
    └────┬────┘     └────┬────┘    └────┬────┘
         │               │               │
         └───────────────┼───────────────┘
                         │
         ┌───────────────┼───────────────┐
         │               │               │
    ┌────▼────┐     ┌────▼────┐    ┌────▼────┐
    │ Auth    │     │Billing  │    │Provider │
    │ Service │     │ Service │    │ Manager │
    └────┬────┘     └────┬────┘    └────┬────┘
         │               │               │
         └───────────────┼───────────────┘
                         │
              ┌──────────┼──────────┐
              │          │          │
         ┌────▼───┐ ┌────▼───┐ ┌───▼────┐
         │Postgres│ │ Redis  │ │RabbitMQ│
         └────────┘ └────────┘ └────────┘
```

## API Design

### Client API (OpenAI-compatible)

```
POST /v1/chat/completions
POST /v1/completions
POST /v1/embeddings
GET  /v1/models
```

### Management API

```
# Authentication
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh

# API Keys
GET    /api/keys
POST   /api/keys
DELETE /api/keys/:id

# Billing
GET  /api/billing/balance
GET  /api/billing/usage
GET  /api/billing/transactions
POST /api/billing/topup

# Analytics
GET /api/analytics/usage
GET /api/analytics/costs
GET /api/analytics/models

# Admin
GET    /api/admin/users
PUT    /api/admin/users/:id
GET    /api/admin/providers
POST   /api/admin/providers
GET    /api/admin/models
PUT    /api/admin/models/:id
```

## Фазы разработки

### Phase 1: MVP (2-3 недели)
- [ ] Базовый API Gateway с Azure OpenAI
- [ ] Простая аутентификация по API key
- [ ] Token tracking в PostgreSQL
- [ ] Минимальный биллинг (баланс + списание)
- [ ] Простая админка (React SPA)

### Phase 2: Multi-Provider (1-2 недели)
- [ ] Интеграция Anthropic (Claude)
- [ ] Интеграция OpenAI direct
- [ ] Provider failover
- [ ] Модель pricing per provider

### Phase 3: Security & Compliance (1 неделя)
- [ ] Content moderation
- [ ] Rate limiting продвинутый
- [ ] Abuse detection
- [ ] Audit logging

### Phase 4: Advanced Features (2 недели)
- [ ] Analytics dashboard
- [ ] Usage alerts
- [ ] Payment integration
- [ ] Advanced admin features
- [ ] Webhooks

### Phase 5: Scale & Optimize (ongoing)
- [ ] Kubernetes deployment
- [ ] Multi-region support
- [ ] Caching layer
- [ ] Performance optimization
- [ ] Cost optimization

## Ценообразование

### Стратегия наценки:
- Azure OpenAI: +15-25%
- Anthropic: +20-30%
- OpenAI: +10-20%
- Другие: +25-35%

### Конкурентные преимущества:
- Единый API для всех провайдеров
- Автоматический failover
- Детальная аналитика
- Гибкий биллинг
- Лучшая поддержка

## Риски и митигация

### Риск 1: Блокировка Azure
**Митигация**:
- Content moderation
- ToS enforcement
- Несколько аккаунтов
- Traffic obfuscation
- Legal compliance

### Риск 2: Высокие издержки
**Митигация**:
- Автоматический выбор дешевого провайдера
- Commitment discounts с провайдерами
- Кэширование популярных запросов
- Мониторинг margin

### Риск 3: Abuse пользователями
**Митигация**:
- Prepaid модель
- Aggressive rate limiting
- Fraud detection
- Quick ban механизм

### Риск 4: Конкуренция
**Митигация**:
- Уникальные фичи (аналитика, failover)
- Лучший UX
- Гибкий pricing
- Быстрая поддержка

## Следующие шаги

1. Выбрать основной стек (Node.js vs Go)
2. Настроить dev environment
3. Создать базовую структуру проекта
4. Реализовать MVP фазу
5. Тестирование с Azure OpenAI
6. Запуск beta для первых пользователей
