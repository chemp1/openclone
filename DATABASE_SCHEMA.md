# Database Schema Design

## Overview

База данных спроектирована для поддержки:
- Мультитенантности (multi-tenancy)
- Высокой производительности (индексы на всех FK и часто запрашиваемых полях)
- Биллинга в реальном времени
- Детальной аналитики
- GDPR compliance

---

## ERD (Entity Relationship Diagram)

```
┌─────────────┐
│    users    │
└──────┬──────┘
       │
       │ 1:N
       │
┌──────▼──────────┐         ┌─────────────────┐
│   api_keys      │         │  balances       │
└─────────────────┘         └─────────────────┘
       │                             │
       │ 1:N                         │ 1:N
       │                             │
┌──────▼──────────┐         ┌────────▼─────────┐
│  usage_logs     │         │  transactions    │
└─────────────────┘         └──────────────────┘
       │
       │ N:1
       │
┌──────▼──────────┐
│    models       │
└─────┬───────────┘
      │
      │ N:1
      │
┌─────▼───────────┐
│   providers     │
└─────────────────┘
```

---

## Tables

### 1. users

Основная таблица пользователей.

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  email_verified BOOLEAN DEFAULT FALSE,
  hashed_password VARCHAR(255) NOT NULL,

  -- Profile
  name VARCHAR(255),
  company VARCHAR(255),

  -- Role & Status
  role VARCHAR(20) NOT NULL DEFAULT 'user', -- 'user' | 'admin'
  status VARCHAR(20) NOT NULL DEFAULT 'active', -- 'active' | 'suspended' | 'banned' | 'deleted'

  -- KYC
  kyc_status VARCHAR(20) DEFAULT 'not_required', -- 'not_required' | 'required' | 'pending' | 'verified'
  kyc_data JSONB, -- { fullName, company, taxId, address, phone, useCase }
  kyc_verified_at TIMESTAMPTZ,

  -- Metadata
  metadata JSONB DEFAULT '{}', -- Дополнительные данные

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  last_login_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ -- Soft delete для GDPR
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_created_at ON users(created_at DESC);
```

---

### 2. api_keys

API ключи для доступа к сервису.

```sql
CREATE TABLE api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Key data
  key_prefix VARCHAR(20) NOT NULL, -- 'llmr_live_' | 'llmr_test_'
  key_hash VARCHAR(64) NOT NULL UNIQUE, -- SHA-256 hash полного ключа

  -- Metadata
  name VARCHAR(255) NOT NULL, -- Human-readable name
  description TEXT,

  -- Permissions
  scopes JSONB DEFAULT '[]', -- ['chat', 'embeddings', 'admin']
  allowed_models JSONB, -- ['gpt-4', 'claude-3-opus'] или null = все

  -- Rate Limiting
  rate_limit_rpm INTEGER DEFAULT 100, -- Requests per minute
  rate_limit_rpd INTEGER DEFAULT 10000, -- Requests per day
  rate_limit_tpm INTEGER DEFAULT 100000, -- Tokens per minute

  -- Status
  enabled BOOLEAN DEFAULT TRUE,
  expires_at TIMESTAMPTZ,

  -- Usage tracking
  last_used_at TIMESTAMPTZ,
  last_used_ip VARCHAR(45), -- IPv4 или IPv6
  total_requests BIGINT DEFAULT 0,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_api_keys_user_id ON api_keys(user_id);
CREATE INDEX idx_api_keys_key_hash ON api_keys(key_hash);
CREATE INDEX idx_api_keys_enabled ON api_keys(enabled);
CREATE INDEX idx_api_keys_last_used_at ON api_keys(last_used_at DESC);
```

---

### 3. balances

Баланс пользователей (prepaid модель).

```sql
CREATE TABLE balances (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,

  -- Balance (в центах для точности)
  balance_cents BIGINT DEFAULT 0,
  currency VARCHAR(3) DEFAULT 'USD',

  -- Limits
  credit_limit_cents BIGINT DEFAULT 0, -- Кредитный лимит (опционально)

  -- Auto top-up (опционально)
  auto_topup_enabled BOOLEAN DEFAULT FALSE,
  auto_topup_threshold_cents BIGINT,
  auto_topup_amount_cents BIGINT,

  -- Timestamps
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  -- Constraints
  CONSTRAINT positive_balance CHECK (balance_cents + credit_limit_cents >= 0)
);

-- Indexes
CREATE INDEX idx_balances_balance ON balances(balance_cents);
CREATE INDEX idx_balances_updated_at ON balances(updated_at DESC);
```

---

### 4. transactions

История транзакций (пополнения, списания).

```sql
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Transaction data
  type VARCHAR(20) NOT NULL, -- 'credit' | 'debit' | 'refund' | 'adjustment'
  amount_cents BIGINT NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',

  -- Description
  description TEXT NOT NULL,
  category VARCHAR(50), -- 'usage' | 'topup' | 'bonus' | 'refund'

  -- Related entities
  related_usage_log_id UUID REFERENCES usage_logs(id),
  payment_provider VARCHAR(50), -- 'stripe' | 'paypal' | 'manual'
  payment_id VARCHAR(255), -- External payment ID

  -- Balance snapshot
  balance_before_cents BIGINT,
  balance_after_cents BIGINT,

  -- Metadata
  metadata JSONB DEFAULT '{}',

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX idx_transactions_user_created ON transactions(user_id, created_at DESC);
CREATE INDEX idx_transactions_payment_id ON transactions(payment_id);
```

---

### 5. providers

LLM провайдеры (Azure, Anthropic, OpenAI, etc.).

```sql
CREATE TABLE providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Provider info
  name VARCHAR(50) UNIQUE NOT NULL, -- 'azure_openai' | 'anthropic' | 'openai' | 'xai'
  display_name VARCHAR(100) NOT NULL,

  -- Connection
  base_url TEXT NOT NULL,
  api_version VARCHAR(20),

  -- Credentials (encrypted)
  credentials JSONB NOT NULL, -- Encrypted { apiKey, endpoint, etc. }

  -- Configuration
  config JSONB DEFAULT '{}', -- { timeout, retries, etc. }

  -- Health
  status VARCHAR(20) DEFAULT 'active', -- 'active' | 'inactive' | 'degraded' | 'error'
  health_check_url TEXT,
  last_health_check TIMESTAMPTZ,
  health_check_interval INTEGER DEFAULT 60, -- seconds

  -- Load balancing
  priority INTEGER DEFAULT 100, -- Higher = preferred
  weight INTEGER DEFAULT 100, -- For weighted round-robin

  -- Rate limiting
  rate_limit_rpm INTEGER,
  rate_limit_tpm INTEGER,

  -- Usage tracking
  total_requests BIGINT DEFAULT 0,
  total_tokens BIGINT DEFAULT 0,
  total_errors BIGINT DEFAULT 0,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_providers_name ON providers(name);
CREATE INDEX idx_providers_status ON providers(status);
CREATE INDEX idx_providers_priority ON providers(priority DESC);
```

---

### 6. models

Доступные модели LLM.

```sql
CREATE TABLE models (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL REFERENCES providers(id) ON DELETE CASCADE,

  -- Model info
  name VARCHAR(100) NOT NULL, -- 'gpt-4' | 'claude-3-opus-20240229'
  display_name VARCHAR(255) NOT NULL,
  description TEXT,

  -- Pricing (в центах за 1K токенов)
  input_cost_per_1k_tokens_cents INTEGER NOT NULL,
  output_cost_per_1k_tokens_cents INTEGER NOT NULL,

  -- Наша наценка (в процентах)
  our_markup_percent DECIMAL(5,2) DEFAULT 20.00,

  -- Calculated prices (с наценкой)
  our_input_price_per_1k_cents INTEGER GENERATED ALWAYS AS (
    CAST(input_cost_per_1k_tokens_cents * (1 + our_markup_percent / 100) AS INTEGER)
  ) STORED,
  our_output_price_per_1k_cents INTEGER GENERATED ALWAYS AS (
    CAST(output_cost_per_1k_tokens_cents * (1 + our_markup_percent / 100) AS INTEGER)
  ) STORED,

  -- Capabilities
  context_window INTEGER,
  max_output_tokens INTEGER,
  supports_streaming BOOLEAN DEFAULT TRUE,
  supports_function_calling BOOLEAN DEFAULT FALSE,
  supports_vision BOOLEAN DEFAULT FALSE,

  -- Model metadata
  capabilities JSONB DEFAULT '{}', -- { multimodal, languages, etc. }

  -- Status
  enabled BOOLEAN DEFAULT TRUE,

  -- Usage stats
  total_requests BIGINT DEFAULT 0,
  total_input_tokens BIGINT DEFAULT 0,
  total_output_tokens BIGINT DEFAULT 0,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(provider_id, name)
);

-- Indexes
CREATE INDEX idx_models_provider_id ON models(provider_id);
CREATE INDEX idx_models_name ON models(name);
CREATE INDEX idx_models_enabled ON models(enabled);
CREATE INDEX idx_models_total_requests ON models(total_requests DESC);
```

---

### 7. usage_logs

Лог каждого запроса к API.

```sql
CREATE TABLE usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Relations
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  api_key_id UUID NOT NULL REFERENCES api_keys(id) ON DELETE CASCADE,
  model_id UUID NOT NULL REFERENCES models(id) ON DELETE RESTRICT,

  -- Request info
  endpoint VARCHAR(100) NOT NULL, -- '/v1/chat/completions'
  method VARCHAR(10) NOT NULL, -- 'POST'

  -- Provider used
  provider_id UUID NOT NULL REFERENCES providers(id) ON DELETE RESTRICT,
  provider_request_id VARCHAR(255), -- ID от провайдера

  -- Token usage
  prompt_tokens INTEGER NOT NULL,
  completion_tokens INTEGER NOT NULL,
  total_tokens INTEGER GENERATED ALWAYS AS (prompt_tokens + completion_tokens) STORED,

  -- Cost calculation (в центах)
  input_cost_cents INTEGER NOT NULL,
  output_cost_cents INTEGER NOT NULL,
  total_cost_cents INTEGER GENERATED ALWAYS AS (input_cost_cents + output_cost_cents) STORED,

  -- Performance
  latency_ms INTEGER, -- Total request latency
  provider_latency_ms INTEGER, -- Provider API latency

  -- Response
  status_code INTEGER NOT NULL,
  success BOOLEAN NOT NULL,
  error_type VARCHAR(100), -- 'rate_limit' | 'auth_error' | 'server_error'
  error_message TEXT,

  -- Request/Response data (минимизировано)
  request_hash VARCHAR(64), -- SHA-256 для дедупликации
  response_hash VARCHAR(64),

  -- Храним полные данные только при ошибках/нарушениях
  full_request JSONB, -- NULL by default
  full_response JSONB, -- NULL by default

  -- Moderation (если был flagged)
  moderation_flagged BOOLEAN DEFAULT FALSE,
  moderation_categories JSONB,

  -- Client info
  client_ip VARCHAR(45),
  user_agent TEXT,

  -- Data retention
  retention_until TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '90 days'),

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes (критично для performance!)
CREATE INDEX idx_usage_logs_user_id ON usage_logs(user_id);
CREATE INDEX idx_usage_logs_api_key_id ON usage_logs(api_key_id);
CREATE INDEX idx_usage_logs_model_id ON usage_logs(model_id);
CREATE INDEX idx_usage_logs_provider_id ON usage_logs(provider_id);
CREATE INDEX idx_usage_logs_created_at ON usage_logs(created_at DESC);
CREATE INDEX idx_usage_logs_user_created ON usage_logs(user_id, created_at DESC);
CREATE INDEX idx_usage_logs_success ON usage_logs(success);
CREATE INDEX idx_usage_logs_retention ON usage_logs(retention_until);

-- Composite indexes для аналитики
CREATE INDEX idx_usage_logs_analytics ON usage_logs(user_id, model_id, created_at DESC);
CREATE INDEX idx_usage_logs_cost ON usage_logs(user_id, total_cost_cents, created_at DESC);
```

---

### 8. moderation_logs

Отдельная таблица для moderation events (для compliance).

```sql
CREATE TABLE moderation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Relations
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  api_key_id UUID NOT NULL REFERENCES api_keys(id) ON DELETE CASCADE,
  usage_log_id UUID REFERENCES usage_logs(id) ON DELETE SET NULL,

  -- Moderation result
  flagged BOOLEAN NOT NULL,
  categories JSONB NOT NULL, -- { hate: 0.8, violence: 0.2, ... }
  action_taken VARCHAR(50) NOT NULL, -- 'blocked' | 'allowed' | 'reviewed'

  -- Content (hash only)
  content_hash VARCHAR(64) NOT NULL,
  content_type VARCHAR(20) NOT NULL, -- 'request' | 'response'

  -- Full content (только если flagged)
  full_content TEXT,

  -- Provider info
  moderation_provider VARCHAR(50) NOT NULL, -- 'azure_content_safety' | 'openai_moderation'

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_moderation_logs_user_id ON moderation_logs(user_id);
CREATE INDEX idx_moderation_logs_flagged ON moderation_logs(flagged);
CREATE INDEX idx_moderation_logs_created_at ON moderation_logs(created_at DESC);
CREATE INDEX idx_moderation_logs_user_flagged ON moderation_logs(user_id, flagged, created_at DESC);
```

---

### 9. user_strikes

Система strike'ов для нарушителей.

```sql
CREATE TABLE user_strikes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Strike info
  reason VARCHAR(100) NOT NULL, -- 'content_violation' | 'rate_limit_abuse' | 'fraud'
  description TEXT,
  severity VARCHAR(20) NOT NULL, -- 'low' | 'medium' | 'high' | 'critical'

  -- Related entities
  related_log_id UUID,
  related_moderation_id UUID REFERENCES moderation_logs(id),

  -- Action
  action_taken VARCHAR(50), -- 'warning' | 'rate_limit' | 'suspension' | 'ban'

  -- Expiration (strike истекает через N дней)
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '30 days'),

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_user_strikes_user_id ON user_strikes(user_id);
CREATE INDEX idx_user_strikes_expires_at ON user_strikes(expires_at);
CREATE INDEX idx_user_strikes_severity ON user_strikes(severity);
```

---

### 10. provider_accounts

Несколько аккаунтов одного провайдера (для ротации).

```sql
CREATE TABLE provider_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL REFERENCES providers(id) ON DELETE CASCADE,

  -- Account info
  account_name VARCHAR(100) NOT NULL,
  credentials JSONB NOT NULL, -- Encrypted credentials

  -- Quota tracking
  daily_quota_tokens BIGINT,
  used_today_tokens BIGINT DEFAULT 0,
  quota_reset_at TIMESTAMPTZ,

  -- Status
  status VARCHAR(20) DEFAULT 'active', -- 'active' | 'cooldown' | 'suspended' | 'error'
  cooldown_until TIMESTAMPTZ,

  -- Usage
  last_used_at TIMESTAMPTZ,
  total_requests BIGINT DEFAULT 0,
  total_errors BIGINT DEFAULT 0,

  -- Priority
  priority INTEGER DEFAULT 100,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_provider_accounts_provider_id ON provider_accounts(provider_id);
CREATE INDEX idx_provider_accounts_status ON provider_accounts(status);
CREATE INDEX idx_provider_accounts_priority ON provider_accounts(priority DESC);
```

---

### 11. audit_logs

Аудит всех критичных операций (для compliance).

```sql
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Actor
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  actor_type VARCHAR(20) NOT NULL, -- 'user' | 'admin' | 'system'
  actor_email VARCHAR(255),

  -- Action
  action VARCHAR(100) NOT NULL, -- 'user.created' | 'api_key.deleted' | 'user.suspended'
  resource_type VARCHAR(50) NOT NULL, -- 'user' | 'api_key' | 'transaction'
  resource_id UUID,

  -- Details
  description TEXT,
  metadata JSONB DEFAULT '{}',

  -- Context
  ip_address VARCHAR(45),
  user_agent TEXT,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);
```

---

## Materialized Views для Analytics

### 1. Daily Usage Summary

```sql
CREATE MATERIALIZED VIEW daily_usage_summary AS
SELECT
  DATE(created_at) AS date,
  user_id,
  model_id,
  COUNT(*) AS total_requests,
  SUM(prompt_tokens) AS total_prompt_tokens,
  SUM(completion_tokens) AS total_completion_tokens,
  SUM(total_tokens) AS total_tokens,
  SUM(total_cost_cents) AS total_cost_cents,
  AVG(latency_ms) AS avg_latency_ms,
  COUNT(*) FILTER (WHERE success = FALSE) AS error_count,
  AVG(latency_ms) FILTER (WHERE success = TRUE) AS avg_success_latency_ms
FROM usage_logs
GROUP BY date, user_id, model_id;

-- Refresh daily
CREATE INDEX idx_daily_usage_date ON daily_usage_summary(date DESC);
CREATE INDEX idx_daily_usage_user ON daily_usage_summary(user_id, date DESC);
```

### 2. Model Performance Stats

```sql
CREATE MATERIALIZED VIEW model_performance AS
SELECT
  model_id,
  provider_id,
  COUNT(*) AS total_requests,
  AVG(latency_ms) AS avg_latency_ms,
  PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY latency_ms) AS p50_latency_ms,
  PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY latency_ms) AS p95_latency_ms,
  PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY latency_ms) AS p99_latency_ms,
  SUM(total_cost_cents) AS total_cost_cents,
  COUNT(*) FILTER (WHERE success = FALSE) AS error_count,
  CAST(COUNT(*) FILTER (WHERE success = FALSE) AS FLOAT) / COUNT(*) AS error_rate
FROM usage_logs
WHERE created_at > NOW() - INTERVAL '7 days'
GROUP BY model_id, provider_id;

-- Refresh hourly
CREATE INDEX idx_model_performance_model ON model_performance(model_id);
```

---

## Database Maintenance

### Auto-cleanup старых логов

```sql
-- Scheduled job (pg_cron или внешний scheduler)
DELETE FROM usage_logs
WHERE retention_until < NOW();

-- Cleanup expired strikes
DELETE FROM user_strikes
WHERE expires_at < NOW();
```

### Vacuum и Analyze

```sql
-- Daily vacuum analyze на больших таблицах
VACUUM ANALYZE usage_logs;
VACUUM ANALYZE transactions;
```

---

## Estimated Storage Requirements

### При 100k requests/day:

```
usage_logs: ~1KB per row = 100MB/day = 3GB/month
transactions: ~500B per row, ~50k/day = 25MB/day = 750MB/month
Other tables: < 100MB total

Total: ~4GB/month
```

### При 1M requests/day:

```
usage_logs: 1GB/day = 30GB/month
transactions: 250MB/day = 7.5GB/month
Total: ~40GB/month
```

**Рекомендация**: Партиционирование `usage_logs` по месяцам при масштабировании.

---

## Partitioning Strategy (для масштабирования)

```sql
-- Партиционирование usage_logs по месяцам
CREATE TABLE usage_logs (
  -- ... columns ...
) PARTITION BY RANGE (created_at);

-- Создание партиций
CREATE TABLE usage_logs_2024_01 PARTITION OF usage_logs
  FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

CREATE TABLE usage_logs_2024_02 PARTITION OF usage_logs
  FOR VALUES FROM ('2024-02-01') TO ('2024-03-01');

-- Auto-create партиций через pg_partman
```

---

## Prisma Schema (следующий шаг)

После утверждения этой схемы создам Prisma schema файл для генерации типов и миграций.
