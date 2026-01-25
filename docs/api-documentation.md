# Open Hegai AI Router - API Documentation

## Базовая информация

**Base URL:** `https://open.hegai.net/v1`
**Формат:** OpenAI-совместимый API
**Авторизация:** Bearer token (API ключ)

---

## Быстрый старт

### 1. Python

```python
from openai import OpenAI

client = OpenAI(
    api_key="YOUR_API_KEY",
    base_url="https://open.hegai.net/v1"
)

response = client.chat.completions.create(
    model="gpt-5",
    messages=[{"role": "user", "content": "Hello!"}]
)

print(response.choices[0].message.content)
```

### 2. Node.js

```javascript
import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: 'YOUR_API_KEY',
  baseURL: 'https://open.hegai.net/v1',
});

const response = await client.chat.completions.create({
  model: 'gpt-5',
  messages: [{ role: 'user', content: 'Hello!' }],
});

console.log(response.choices[0].message.content);
```

### 3. cURL

```bash
curl https://open.hegai.net/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "model": "gpt-5",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

---

## Streaming

```python
stream = client.chat.completions.create(
    model="gpt-5",
    messages=[{"role": "user", "content": "Расскажи историю"}],
    stream=True
)

for chunk in stream:
    if chunk.choices[0].delta.content:
        print(chunk.choices[0].delta.content, end='')
```

---

## Доступные модели

### OpenAI

| Model | Описание | Input | Output | Context |
|-------|----------|-------|--------|---------|
| `gpt-5` | GPT-5 с reasoning | $0.01/1k | $0.03/1k | 200k |
| `gpt-5-chat` | GPT-5 без reasoning | $0.01/1k | $0.03/1k | 200k |
| `gpt-5-mini` | Эффективная GPT-5 | $0.003/1k | $0.012/1k | 128k |
| `gpt-5.1` | Улучшенная GPT-5 | $0.012/1k | $0.036/1k | 128k |
| `gpt-4.1` | GPT-4.1 | $0.005/1k | $0.015/1k | 128k |
| `gpt-4.1-mini` | Экономная GPT-4.1 | $0.00015/1k | $0.0006/1k | 128k |
| `gpt-4o` | GPT-4 Omni | $0.005/1k | $0.015/1k | 128k |
| `gpt-4o-mini` | Самая дешевая | $0.00015/1k | $0.0006/1k | 128k |

### Anthropic Claude

| Model | Описание | Input | Output | Context |
|-------|----------|-------|--------|---------|
| `claude-sonnet-4-5` | Быстрый и сбалансированный | $0.003/1k | $0.015/1k | 200k |
| `claude-opus-4-1` | Самый мощный | $0.015/1k | $0.075/1k | 200k |
| `claude-haiku-4-5` | Быстрый и дешевый | $0.0008/1k | $0.004/1k | 200k |

### xAI Grok

| Model | Описание | Input | Output | Context |
|-------|----------|-------|--------|---------|
| `grok-4-fast-reasoning` | Для reasoning задач | $0.005/1k | $0.02/1k | 128k |
| `grok-3-mini` | Экономный | $0.002/1k | $0.008/1k | 128k |

### Специализированные

| Model | Описание | Цена | Формат |
|-------|----------|------|--------|
| `whisper` | Speech-to-text | $0.006/1k tokens | audio → text |

---

## Параметры запроса

```json
{
  "model": "gpt-5",                    // Обязательно
  "messages": [...],                   // Обязательно
  "temperature": 0.7,                  // 0-2, по умолчанию 0.7
  "max_tokens": 2048,                  // Макс. токенов в ответе
  "stream": false,                     // true для streaming
  "top_p": 1.0,                        // Nucleus sampling
  "frequency_penalty": 0.0,            // -2 до 2
  "presence_penalty": 0.0,             // -2 до 2
  "stop": ["\n", "END"]               // Стоп-последовательности
}
```

---

## Интеграция с фреймворками

### LangChain

```python
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(
    model="gpt-5",
    openai_api_key="YOUR_API_KEY",
    openai_api_base="https://open.hegai.net/v1"
)

response = llm.invoke("Hello!")
```

### LlamaIndex

```python
from llama_index.llms.openai import OpenAI

llm = OpenAI(
    model="gpt-5",
    api_key="YOUR_API_KEY",
    api_base="https://open.hegai.net/v1"
)

response = llm.complete("Hello!")
```

---

## Лимиты и биллинг

- **Rate limit:** 100 запросов/минуту на ключ (настраивается)
- **Биллинг:** Post-paid (платите за использование)
- **Мониторинг:** Dashboard на [https://open.hegai.net](https://open.hegai.net)

### Уведомления

Telegram уведомления при достижении лимита расходов:
- 80% от лимита - предупреждение
- 95% от лимита - критическое предупреждение
- 100% от лимита - запросы блокируются

Подключить: [https://t.me/openhegaibot](https://t.me/openhegaibot)

---

## Коды ошибок

| Код | Описание | Решение |
|-----|----------|---------|
| 401 | Неверный API ключ | Проверьте ключ в Dashboard |
| 403 | Превышен лимит расходов | Пополните баланс или увеличьте лимит |
| 429 | Превышен rate limit | Подождите или увеличьте лимит для ключа |
| 500 | Ошибка сервера | Попробуйте другую модель или повторите позже |

---

## Поддержка

- **Dashboard:** [https://open.hegai.net](https://open.hegai.net)
- **Telegram Bot:** [https://t.me/openhegaibot](https://t.me/openhegaibot)
- **Email:** pavel@heg.ai

---

## Примеры использования

### Простой запрос

```python
response = client.chat.completions.create(
    model="gpt-4o-mini",  # Дешевая модель
    messages=[{"role": "user", "content": "2+2=?"}]
)
```

### Сложная задача

```python
response = client.chat.completions.create(
    model="gpt-5",  # Мощная модель с reasoning
    messages=[
        {"role": "system", "content": "Ты эксперт по математике"},
        {"role": "user", "content": "Объясни теорему Ферма"}
    ],
    temperature=0.3  # Более точные ответы
)
```

### Reasoning задача

```python
response = client.chat.completions.create(
    model="grok-4-fast-reasoning",
    messages=[{"role": "user", "content": "Solve: x² + 5x + 6 = 0"}],
    temperature=0.1
)
```

### Streaming диалог

```python
messages = [{"role": "system", "content": "Ты дружелюбный ассистент"}]

while True:
    user_input = input("You: ")
    if user_input.lower() == 'exit':
        break

    messages.append({"role": "user", "content": user_input})

    stream = client.chat.completions.create(
        model="gpt-5-chat",  # Быстрая модель без reasoning
        messages=messages,
        stream=True
    )

    print("AI: ", end='')
    full_response = ""
    for chunk in stream:
        if chunk.choices[0].delta.content:
            content = chunk.choices[0].delta.content
            print(content, end='', flush=True)
            full_response += content
    print()

    messages.append({"role": "assistant", "content": full_response})
```

---

**Полная совместимость с OpenAI SDK** - просто замените `base_url`!
