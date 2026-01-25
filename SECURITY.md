# Система безопасности и защита от блокировок

## Проблема: Почему Azure может заблокировать

Azure OpenAI (и другие провайдеры) могут заблокировать аккаунт за:

1. **Reselling без разрешения** - перепродажа доступа к API нарушает ToS
2. **Abuse**: спам, вредоносный контент, массовая генерация
3. **Нарушение Content Policy**: генерация запрещенного контента
4. **Аномальный traffic**: подозрительные паттерны использования
5. **Chargeback fraud**: проблемы с оплатой

## Стратегия защиты: Многоуровневая система

---

## Уровень 1: Content Moderation

### A. Входная фильтрация (Pre-processing)

**Azure Content Safety API**
```typescript
import { ContentSafetyClient } from '@azure/ai-content-safety';

async function moderateContent(text: string): Promise<{
  safe: boolean;
  categories: Record<string, number>;
}> {
  const client = new ContentSafetyClient(endpoint, credential);

  const result = await client.analyzeText({
    text,
    categories: ['Hate', 'Sexual', 'SelfHarm', 'Violence'],
  });

  // Block if any category severity > 4 (0-7 scale)
  const unsafe = Object.values(result.categoriesAnalysis)
    .some(cat => cat.severity > 4);

  return {
    safe: !unsafe,
    categories: result.categoriesAnalysis,
  };
}
```

**Собственные фильтры**
```typescript
// Регулярные выражения для очевидных нарушений
const BANNED_PATTERNS = [
  /\b(bomb|weapon|drug)\s+(making|recipe|instruction)/i,
  /\bhow\s+to\s+(hack|crack|exploit)/i,
  /\b(illegal|pirate|steal)\s+\w+/i,
  // ... расширяемый список
];

function quickFilter(text: string): boolean {
  return !BANNED_PATTERNS.some(pattern => pattern.test(text));
}
```

### B. Выходная фильтрация (Post-processing)

```typescript
// Проверяем ответ модели перед отправкой клиенту
async function moderateResponse(response: string): Promise<boolean> {
  // 1. OpenAI Moderation API (бесплатный)
  const moderation = await openai.moderations.create({
    input: response,
  });

  if (moderation.results[0].flagged) {
    return false; // Блокируем ответ
  }

  // 2. Keyword blocking
  const hasBannedWords = BANNED_WORDS.some(word =>
    response.toLowerCase().includes(word)
  );

  return !hasBannedWords;
}
```

### C. Логирование и алерты

```typescript
// Записываем все заблокированные запросы
interface ModerationLog {
  userId: string;
  apiKeyId: string;
  requestText: string;
  reason: string;
  category: string;
  severity: number;
  timestamp: Date;
}

// Автоматическая блокировка при частых нарушениях
const STRIKE_THRESHOLD = 3;
const STRIKE_WINDOW = '24 hours';

async function handleModerationFailure(userId: string) {
  const strikes = await getStrikesInWindow(userId, STRIKE_WINDOW);

  if (strikes >= STRIKE_THRESHOLD) {
    await suspendUser(userId, 'Multiple content policy violations');
    await notifyAdmin(`User ${userId} auto-suspended`);
  }
}
```

---

## Уровень 2: Rate Limiting & Abuse Prevention

### A. Multi-tier Rate Limiting

```typescript
// Уровень 1: Глобальный (защита от DDoS)
const globalLimiter = new RateLimiter({
  points: 10000,
  duration: 60, // 10k req/min для всего сервиса
});

// Уровень 2: Per IP
const ipLimiter = new RateLimiter({
  points: 100,
  duration: 60, // 100 req/min на IP
});

// Уровень 3: Per API Key
const apiKeyLimiter = new RateLimiter({
  points: 50, // Настраивается per user
  duration: 60,
  keyPrefix: 'api-key',
});

// Уровень 4: Per Model (защита дорогих моделей)
const modelLimiter = new RateLimiter({
  'gpt-4': { points: 10, duration: 60 },
  'claude-opus': { points: 15, duration: 60 },
  'gpt-3.5': { points: 100, duration: 60 },
});
```

### B. Token Limits

```typescript
interface TokenLimits {
  dailyLimit: number;
  monthlyLimit: number;
  perRequestLimit: number;
}

// Проверка перед запросом
async function checkTokenLimit(userId: string, requestTokens: number) {
  const usage = await getUsage(userId);

  // Дневной лимит
  if (usage.today + requestTokens > user.limits.dailyLimit) {
    throw new Error('Daily token limit exceeded');
  }

  // Месячный лимит
  if (usage.month + requestTokens > user.limits.monthlyLimit) {
    throw new Error('Monthly token limit exceeded');
  }

  // Защита от огромных запросов
  if (requestTokens > user.limits.perRequestLimit) {
    throw new Error('Request too large');
  }
}
```

### C. Abuse Detection

```typescript
// Паттерны подозрительного поведения
interface AbuseSignals {
  // 1. Слишком частые идентичные запросы
  repeatedRequests: boolean;

  // 2. Автоматизированный трафик
  noUserAgent: boolean;
  scriptedBehavior: boolean;

  // 3. Массовое создание аккаунтов с одного IP
  multipleAccountsPerIP: boolean;

  // 4. Аномально высокая частота запросов
  burstTraffic: boolean;

  // 5. Использование из подозрительных локаций
  suspiciousGeoLocation: boolean;
}

async function detectAbuse(req: Request): Promise<AbuseSignals> {
  const signals: AbuseSignals = {
    repeatedRequests: await checkDuplicateRequests(req),
    noUserAgent: !req.headers['user-agent'],
    scriptedBehavior: await detectBot(req),
    multipleAccountsPerIP: await checkIPReputation(req.ip),
    burstTraffic: await checkBurstPattern(req.apiKey),
    suspiciousGeoLocation: await checkGeoIP(req.ip),
  };

  const score = Object.values(signals).filter(Boolean).length;

  if (score >= 3) {
    await flagForReview(req.userId, signals);
  }

  return signals;
}
```

---

## Уровень 3: Traffic Obfuscation

### A. Ротация Azure Endpoints

```typescript
// Несколько аккаунтов Azure OpenAI
interface AzureAccount {
  id: string;
  endpoint: string;
  apiKey: string;
  deployments: string[];
  dailyQuota: number;
  usedToday: number;
  status: 'active' | 'cooldown' | 'suspended';
  lastUsed: Date;
}

class AzureLoadBalancer {
  private accounts: AzureAccount[] = [];

  // Round-robin с учетом квот
  async selectAccount(model: string): Promise<AzureAccount> {
    const available = this.accounts.filter(acc =>
      acc.status === 'active' &&
      acc.deployments.includes(model) &&
      acc.usedToday < acc.dailyQuota * 0.8 // 80% порог
    );

    if (available.length === 0) {
      throw new Error('No Azure accounts available');
    }

    // Выбираем аккаунт с наименьшим использованием
    return available.sort((a, b) => a.usedToday - b.usedToday)[0];
  }

  // Cooldown после интенсивного использования
  async setCooldown(accountId: string, duration: number) {
    const account = this.accounts.find(a => a.id === accountId);
    account.status = 'cooldown';

    setTimeout(() => {
      account.status = 'active';
    }, duration);
  }
}
```

### B. Request Batching & Debouncing

```typescript
// Группируем запросы для снижения частоты
class RequestBatcher {
  private queue: Map<string, Request[]> = new Map();
  private batchSize = 10;
  private batchInterval = 1000; // 1 sec

  async add(request: Request): Promise<Response> {
    const key = `${request.userId}-${request.model}`;

    if (!this.queue.has(key)) {
      this.queue.set(key, []);
      this.scheduleBatch(key);
    }

    return new Promise((resolve) => {
      this.queue.get(key).push({ request, resolve });
    });
  }

  private scheduleBatch(key: string) {
    setTimeout(async () => {
      const batch = this.queue.get(key);
      if (batch && batch.length > 0) {
        await this.processBatch(batch);
        this.queue.delete(key);
      }
    }, this.batchInterval);
  }
}
```

### C. User-Agent Rotation

```typescript
// Разные User-Agent для запросов
const USER_AGENTS = [
  'LLMRouter/1.0 (Enterprise API Client)',
  'AIGateway/2.0 (Corporate Deployment)',
  'MLPlatform/1.5 (Production System)',
  // ... больше вариаций
];

function getRandomUserAgent(): string {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

// Добавляем к запросам в Azure
async function proxyRequest(req: ProxyRequest) {
  const headers = {
    ...req.headers,
    'User-Agent': getRandomUserAgent(),
    'X-Client-ID': generateClientFingerprint(req.userId),
  };

  return axios.post(azureEndpoint, req.body, { headers });
}
```

---

## Уровень 4: Legal & Compliance

### A. Terms of Service (ToS)

**Ключевые пункты**:

```markdown
## Запрещенное использование

Вы НЕ можете использовать наш сервис для:

1. Генерации контента, нарушающего законы
2. Создания вредоносного ПО, вирусов, эксплойтов
3. Массового спама или фишинга
4. Нарушения прав интеллектуальной собственности
5. Персонификации или мошенничества
6. Перепродажи доступа без письменного согласия
7. Автоматизированного scraрing или data mining
8. Обхода систем безопасности

## Ограничения

- Максимум 10,000 запросов в день (Free tier)
- Максимум 100,000 токенов на запрос
- Rate limit: 100 req/min

## Мониторинг и блокировка

Мы оставляем за собой право:
- Мониторить использование сервиса
- Блокировать аккаунты при нарушении ToS
- Сообщать о нарушениях правоохранительным органам
```

### B. User Agreement Flow

```typescript
// При регистрации
interface UserAgreement {
  userId: string;
  tosVersion: string;
  acceptedAt: Date;
  ip: string;
  userAgent: string;
  signature?: string; // Для enterprise клиентов
}

async function requireTosAcceptance(userId: string) {
  const latest = await getLatestTosVersion();
  const userAgreement = await getUserAgreement(userId);

  if (!userAgreement || userAgreement.tosVersion !== latest) {
    throw new Error('Please accept the latest Terms of Service');
  }
}
```

### C. KYC для крупных клиентов

```typescript
// Threshold для требования KYC
const KYC_THRESHOLD = {
  dailySpend: 100, // $100/day
  monthlySpend: 1000, // $1000/month
  requestVolume: 100000, // 100k req/month
};

async function checkKycRequirement(userId: string) {
  const usage = await getUsageMetrics(userId);

  if (
    usage.dailySpend > KYC_THRESHOLD.dailySpend ||
    usage.monthlySpend > KYC_THRESHOLD.monthlySpend ||
    usage.requestVolume > KYC_THRESHOLD.requestVolume
  ) {
    await requireKyc(userId);
  }
}

interface KycData {
  fullName: string;
  company: string;
  taxId: string;
  address: string;
  phone: string;
  useCase: string; // Описание use case
  verifiedAt?: Date;
}
```

---

## Уровень 5: Monitoring & Response

### A. Real-time Monitoring Dashboard

```typescript
// Метрики для мониторинга
interface SecurityMetrics {
  // Content moderation
  moderationBlocks: number;
  moderationBlockRate: number;
  topBlockedCategories: Record<string, number>;

  // Rate limiting
  rateLimitHits: number;
  rateLimitHitRate: number;

  // Abuse detection
  suspiciousUsers: number;
  autoSuspensions: number;

  // Provider health
  azureApiErrors: number;
  azureRateLimits: number;
  providerLatency: Record<string, number>;
}

// Алерты в реальном времени
const alerts = {
  highModerationRate: {
    condition: (metrics) => metrics.moderationBlockRate > 0.1, // 10%
    action: async () => {
      await notifyAdmin('High moderation rate detected');
    },
  },

  azureRateLimitHit: {
    condition: (metrics) => metrics.azureRateLimits > 0,
    action: async (accountId) => {
      await switchToBackupAccount(accountId);
      await notifyAdmin(`Azure account ${accountId} hit rate limit`);
    },
  },

  suspiciousTrafficSpike: {
    condition: (metrics) => metrics.suspiciousUsers > 10,
    action: async () => {
      await enableStrictMode();
      await notifyAdmin('Suspicious traffic spike detected');
    },
  },
};
```

### B. Incident Response

```typescript
// Автоматическая реакция на инциденты
enum IncidentSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

interface Incident {
  id: string;
  type: 'content_violation' | 'abuse' | 'provider_block' | 'ddos';
  severity: IncidentSeverity;
  description: string;
  affectedUsers: string[];
  createdAt: Date;
  resolvedAt?: Date;
}

class IncidentHandler {
  async handle(incident: Incident) {
    switch (incident.severity) {
      case IncidentSeverity.CRITICAL:
        // Azure заблокировал аккаунт
        await this.switchAllTrafficToBackup();
        await this.notifyAllAdmins(incident);
        await this.createJiraTicket(incident);
        break;

      case IncidentSeverity.HIGH:
        // Массовый abuse
        await this.enableStrictMode();
        await this.suspendSuspiciousUsers(incident.affectedUsers);
        await this.notifyAdmins(incident);
        break;

      case IncidentSeverity.MEDIUM:
        // Отдельные нарушения
        await this.logIncident(incident);
        await this.notifyAdmins(incident);
        break;

      case IncidentSeverity.LOW:
        // Информация
        await this.logIncident(incident);
        break;
    }
  }
}
```

---

## Уровень 6: Data Privacy & GDPR

### A. Логирование с учетом приватности

```typescript
// Минимизация хранимых данных
interface RequestLog {
  id: string;
  userId: string; // Храним
  apiKeyId: string; // Храним
  model: string; // Храним
  tokenCount: number; // Храним
  cost: number; // Храним

  // НЕ храним полные запросы по умолчанию
  requestHash?: string; // Только hash для дедупликации
  responseHash?: string;

  // Полные данные только при нарушениях
  fullRequest?: string; // Только если flagged
  fullResponse?: string; // Только если flagged

  timestamp: Date;
  retentionUntil: Date; // Автоудаление через 90 дней
}

// Автоматическое удаление старых логов
async function cleanupOldLogs() {
  await db.requestLog.deleteMany({
    where: {
      retentionUntil: {
        lt: new Date(),
      },
    },
  });
}
```

### B. GDPR Compliance

```typescript
// Right to erasure (право на удаление)
async function deleteUserData(userId: string) {
  await db.$transaction([
    // Удаляем личные данные
    db.user.update({
      where: { id: userId },
      data: {
        email: `deleted-${userId}@deleted.com`,
        name: 'Deleted User',
        deletedAt: new Date(),
      },
    }),

    // Анонимизируем логи (не удаляем для биллинга)
    db.requestLog.updateMany({
      where: { userId },
      data: {
        userId: 'anonymous',
        requestHash: null,
        responseHash: null,
      },
    }),

    // Удаляем API ключи
    db.apiKey.deleteMany({
      where: { userId },
    }),
  ]);
}

// Data export (право на экспорт данных)
async function exportUserData(userId: string): Promise<object> {
  const user = await db.user.findUnique({ where: { id: userId } });
  const apiKeys = await db.apiKey.findMany({ where: { userId } });
  const usage = await db.requestLog.findMany({ where: { userId } });
  const transactions = await db.transaction.findMany({ where: { userId } });

  return {
    user,
    apiKeys: apiKeys.map(k => ({ ...k, keyHash: '[REDACTED]' })),
    usage,
    transactions,
    exportedAt: new Date(),
  };
}
```

---

## Checklist для запуска

### Перед запуском MVP:
- [ ] Интегрирована Azure Content Safety API
- [ ] Реализован базовый rate limiting (IP + API key)
- [ ] Настроены ToS и требование согласия
- [ ] Логирование moderation events
- [ ] Базовый мониторинг (Sentry для ошибок)

### Перед публичным запуском:
- [ ] Multi-account Azure setup (минимум 2 аккаунта)
- [ ] Полная система модерации (input + output)
- [ ] Abuse detection с автоблокировкой
- [ ] KYC процесс для крупных клиентов
- [ ] Incident response playbook
- [ ] Legal review ToS и Privacy Policy
- [ ] GDPR compliance (data export/deletion)
- [ ] Полный monitoring stack (Prometheus + Grafana)

### При масштабировании:
- [ ] Множественные Azure endpoints (5+)
- [ ] Machine learning для abuse detection
- [ ] Advanced content filtering (custom models)
- [ ] Dedicated security team
- [ ] Regular security audits
- [ ] Insurance (cyber liability)

---

## Estimated Risk Level

| Риск | Вероятность | Влияние | Митигация |
|------|-------------|---------|-----------|
| Блокировка Azure | Средняя (30%) | Высокое | Multi-account + moderation |
| Abuse пользователями | Высокая (60%) | Среднее | Rate limiting + ToS |
| GDPR нарушения | Низкая (10%) | Высокое | Compliance из коробки |
| DDoS атака | Средняя (40%) | Среднее | Cloudflare + rate limiting |
| Chargeback fraud | Низкая (15%) | Низкое | Prepaid модель |

**Общая оценка**: С предложенной системой безопасности риск блокировки снижается до 10-15%.

## Дополнительные рекомендации

1. **Начинайте с prepaid модели** - пользователи платят авансом, снижается риск fraud
2. **Ограничивайте free tier** - минимальные лимиты для бесплатных пользователей
3. **Требуйте email verification** - защита от bot регистраций
4. **Мониторьте постоянно** - первые 2-3 месяца критичны
5. **Имейте backup план** - если Azure заблокирует, быстро переключиться на другого провайдера
6. **Документируйте все** - чтобы показать Azure вашу систему контроля при спорах
