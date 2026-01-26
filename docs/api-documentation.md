# Open Hegai AI Router

> **Единый OpenAI-совместимый API для GPT-5, Claude 4.5 и Grok 4**

**Base URL:** `https://open.hegai.net/v1`
**Авторизация:** Bearer Token

---

## 🚀 Быстрый старт

### 1. Получите API ключ

1. Войдите на [open.hegai.net](https://open.hegai.net)
2. Перейдите в раздел **Keys**
3. Нажмите **Create New Key**
4. Скопируйте ключ (показывается только один раз!)

### 2. Первый запрос

```python
from openai import OpenAI

client = OpenAI(
    api_key="ваш_ключ_hegai",
    base_url="https://open.hegai.net/v1"
)

response = client.chat.completions.create(
    model="gpt-5",
    messages=[{"role": "user", "content": "Привет!"}]
)

print(response.choices[0].message.content)
```

```javascript
import OpenAI from 'openai';

const client = new OpenAI({
    apiKey: 'ваш_ключ_hegai',
    baseURL: 'https://open.hegai.net/v1',
});

const response = await client.chat.completions.create({
    model: 'gpt-5',
    messages: [{ role: 'user', content: 'Привет!' }],
});

console.log(response.choices[0].message.content);
```

```bash
curl https://open.hegai.net/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ваш_ключ_hegai" \
  -d '{
    "model": "gpt-5",
    "messages": [{"role": "user", "content": "Привет!"}]
  }'
```

---

## 📋 Доступные модели

### OpenAI GPT-5 Series

| Модель | Описание | Input | Output | Когда использовать |
|--------|----------|-------|--------|-------------------|
| **gpt-5** | С reasoning | $0.00125/1k | $0.01/1k | Сложные задачи, математика, код |
| **gpt-5-chat** | Без reasoning | $0.00125/1k | $0.01/1k | Быстрый диалог |
| **gpt-5-mini** | Эффективная | $0.00025/1k | $0.002/1k | Лучшее соотношение цена/качество |
| **gpt-5.1** | Улучшенная | $0.012/1k | $0.036/1k | Максимальная точность |

### OpenAI GPT-4 Series

| Модель | Описание | Input | Output | Когда использовать |
|--------|----------|-------|--------|-------------------|
| **gpt-4o** | Multimodal | $0.0025/1k | $0.01/1k | Работа с изображениями |
| **gpt-4o-mini** | Самая дешёвая | $0.00015/1k | $0.0006/1k | Массовая обработка |
| **gpt-4.1** | Улучшенная | $0.005/1k | $0.015/1k | Сбалансированное качество |
| **gpt-4.1-mini** | Экономичная | $0.00015/1k | $0.0006/1k | High-volume задачи |

### Anthropic Claude Series

| Модель | Описание | Input | Output | Когда использовать |
|--------|----------|-------|--------|-------------------|
| **claude-sonnet-4-5** | Быстрый | $0.003/1k | $0.015/1k | Программирование, чат |
| **claude-opus-4-1** | Мощный | $0.015/1k | $0.075/1k | Сложный reasoning |
| **claude-haiku-4-5** | Супербыстрый | $0.0008/1k | $0.004/1k | Простые задачи |

### xAI Grok Series

| Модель | Описание | Input | Output | Когда использовать |
|--------|----------|-------|--------|-------------------|
| **grok-4-fast-reasoning** | Fast reasoning | $0.0002/1k | $0.0005/1k | Reasoning задачи |
| **grok-3-mini** | Экономичный | $0.0003/1k | $0.0005/1k | Общие задачи |

### Audio

| Модель | Описание | Цена |
|--------|----------|------|
| **whisper** | Speech-to-text | $0.006/1k tokens |

> **Совет:** Начните с `gpt-4o-mini` для тестирования — самая дешёвая модель

---

## 🔌 API Reference

### POST /v1/chat/completions

Основной эндпоинт для всех текстовых моделей.

**Обязательные параметры:**

| Параметр | Тип | Описание |
|----------|-----|----------|
| `model` | string | ID модели (см. таблицу выше) |
| `messages` | array | Массив сообщений диалога |

**Опциональные параметры:**

| Параметр | Тип | Default | Описание |
|----------|-----|---------|----------|
| `temperature` | number (0-2) | 0.7 | Креативность ответа |
| `max_tokens` | integer | 2048 | Макс. токенов в ответе |
| `stream` | boolean | false | Включить streaming |
| `top_p` | number (0-1) | 1.0 | Nucleus sampling |
| `frequency_penalty` | number (-2 to 2) | 0 | Штраф за повторения |
| `presence_penalty` | number (-2 to 2) | 0 | Штраф за новые темы |

**Пример запроса:**

```json
{
  "model": "gpt-5",
  "messages": [
    {"role": "system", "content": "You are a helpful assistant."},
    {"role": "user", "content": "Explain quantum computing"}
  ],
  "temperature": 0.7,
  "max_tokens": 2048
}
```

**Пример ответа:**

```json
{
  "id": "chatcmpl-abc123",
  "object": "chat.completion",
  "model": "gpt-5",
  "choices": [{
    "message": {
      "role": "assistant",
      "content": "Quantum computing is..."
    },
    "finish_reason": "stop"
  }],
  "usage": {
    "prompt_tokens": 25,
    "completion_tokens": 150,
    "total_tokens": 175
  }
}
```

### GET /v1/models

Получить список доступных моделей.

```bash
curl https://open.hegai.net/v1/models \
  -H "Authorization: Bearer ваш_ключ"
```

---

## 🌊 Streaming

Получайте ответы в реальном времени через Server-Sent Events.

```python
stream = client.chat.completions.create(
    model="gpt-5-chat",
    messages=[{"role": "user", "content": "Напиши историю"}],
    stream=True
)

for chunk in stream:
    if chunk.choices[0].delta.content:
        print(chunk.choices[0].delta.content, end='', flush=True)
```

```javascript
const stream = await client.chat.completions.create({
    model: 'gpt-5-chat',
    messages: [{ role: 'user', content: 'Напиши историю' }],
    stream: true,
});

for await (const chunk of stream) {
    process.stdout.write(chunk.choices[0]?.delta?.content || '');
}
```

---

## 🔧 Интеграция

### LangChain (Python)

```python
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(
    model="gpt-5",
    openai_api_key="ваш_ключ",
    openai_api_base="https://open.hegai.net/v1"
)

response = llm.invoke("Explain AI")
print(response.content)
```

### LangChain (JavaScript)

```javascript
import { ChatOpenAI } from "@langchain/openai";

const llm = new ChatOpenAI({
    modelName: "gpt-5",
    openAIApiKey: "ваш_ключ",
    configuration: {
        baseURL: "https://open.hegai.net/v1",
    },
});

const response = await llm.invoke("Explain AI");
```

### LlamaIndex

```python
from llama_index.llms.openai import OpenAI

llm = OpenAI(
    model="gpt-5",
    api_key="ваш_ключ",
    api_base="https://open.hegai.net/v1"
)

response = llm.complete("Explain AI")
print(response.text)
```

---

## 💰 Биллинг

### Как работает оплата

> **Post-paid модель** — платите только за использованные токены

```
Стоимость = (Input Tokens × Input Price) + (Output Tokens × Output Price)
```

**Пример:**
- Модель: `gpt-5`
- Input: 1,000 tokens × $0.010 = **$0.01**
- Output: 2,000 tokens × $0.030 = **$0.06**
- **Итого: $0.07**

### Мониторинг

Отслеживайте расходы в [Dashboard](https://open.hegai.net):
- 💵 Текущий баланс
- 📊 Количество запросов
- 🔢 Использованные токены
- 💸 Стоимость по каждой модели

### Telegram уведомления

Подключите бота: [@openhegaibot](https://t.me/openhegaibot)

Уведомления при:
- ⚠️ **80%** лимита — предупреждение
- 🚨 **95%** лимита — критическое
- 🛑 **100%** лимита — блокировка (403)

---

## ⚠️ Коды ошибок

| HTTP | Тип | Причина | Решение |
|------|-----|---------|---------|
| **400** | invalid_request | Неверный JSON | Проверьте формат запроса |
| **401** | authentication | Неверный ключ | Проверьте API ключ |
| **403** | permission | Превышен лимит | Пополните баланс |
| **404** | not_found | Модель не найдена | Проверьте model ID |
| **429** | rate_limit | Слишком много запросов | Подождите 30-60 сек |
| **500** | server_error | Ошибка сервера | Повторите запрос |

**Пример ошибки:**

```json
{
  "error": {
    "message": "Invalid API key provided",
    "type": "authentication_error",
    "code": 401
  }
}
```

---

## 🎯 Лучшие практики

### 1. Выбор модели

```python
# ❌ Плохо - дорогая модель для простой задачи
response = client.chat.completions.create(
    model="gpt-5.1",  # $0.012/$0.036
    messages=[{"role": "user", "content": "2+2=?"}]
)

# ✅ Хорошо - дешёвая модель
response = client.chat.completions.create(
    model="gpt-4o-mini",  # $0.00015/$0.0006
    messages=[{"role": "user", "content": "2+2=?"}]
)
```

### 2. Обработка ошибок

```python
from openai import OpenAI, APIError, RateLimitError

try:
    response = client.chat.completions.create(
        model="gpt-5",
        messages=[{"role": "user", "content": "Hello"}]
    )
except RateLimitError:
    print("Rate limit exceeded. Wait and retry.")
except APIError as e:
    print(f"API error: {e.status_code} - {e.message}")
```

### 3. Оптимизация temperature

```python
# Точные ответы (математика, факты)
response = client.chat.completions.create(
    model="gpt-5",
    messages=[{"role": "user", "content": "What is 2+2?"}],
    temperature=0.1  # Детерминированный
)

# Креативные задачи (истории, идеи)
response = client.chat.completions.create(
    model="gpt-5-chat",
    messages=[{"role": "user", "content": "Write a story"}],
    temperature=0.9  # Креативный
)
```

### 4. System prompt

```python
response = client.chat.completions.create(
    model="gpt-5",
    messages=[
        {
            "role": "system",
            "content": "You are a Python expert. Provide concise, production-ready code."
        },
        {
            "role": "user",
            "content": "Write a function to merge two sorted lists"
        }
    ]
)
```

---

## ❓ FAQ

**Q: Поддерживается ли function calling?**
A: Да, для моделей OpenAI и Claude через стандартный API.

**Q: Можно использовать с официальным OpenAI SDK?**
A: Да! Просто укажите `base_url="https://open.hegai.net/v1"`

**Q: Есть ли rate limits?**
A: Да, 100 запросов/минуту на ключ (настраивается).

**Q: Поддерживается ли vision (изображения)?**
A: Да, для `gpt-4o` через стандартный OpenAI API.

**Q: Как пополнить баланс?**
A: Напишите [pavel@heg.ai](mailto:pavel@heg.ai) или [@openhegaibot](https://t.me/openhegaibot)

---

## 📞 Поддержка

- 🌐 **Dashboard:** [open.hegai.net](https://open.hegai.net)
- 🤖 **Telegram:** [@openhegaibot](https://t.me/openhegaibot)
- 📧 **Email:** [pavel@heg.ai](mailto:pavel@heg.ai)

---

<small>**Версия:** 1.0 | **Обновлено:** 2026-01-25</small>
