# Open Hegai AI Router - Technical Documentation

## Project Overview

Open Hegai AI Router is a unified OpenAI-compatible API gateway that provides access to multiple AI models (GPT-5, Claude 4.5, Grok 4) through a single endpoint with post-paid billing.

**Live URL:** https://open.hegai.net

## Architecture

### Stack
- **Frontend:** React + TypeScript + Vite + Tailwind CSS
- **Backend:** Node.js + Fastify + Prisma + PostgreSQL
- **Deployment:** Frontend on port 3000, Backend on port 3001
- **Database:** PostgreSQL with Prisma ORM

### Key Features
1. **OpenAI-Compatible API** - Drop-in replacement for OpenAI SDK
2. **Multi-Provider Support** - GPT-5, Claude, Grok via Azure AI Foundry
3. **Post-Paid Billing** - Pay only for what you use (cents per 1k tokens)
4. **Usage Tracking** - Detailed logs of every API request
5. **Admin Panel** - User management, billing, analytics

## Project Structure

```
/root/clonerouter/
├── backend/
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/          # Authentication (register, login, JWT)
│   │   │   ├── keys/          # API key management
│   │   │   ├── proxy/         # Main proxy logic for AI models
│   │   │   ├── analytics/     # Usage analytics
│   │   │   ├── admin/         # Admin endpoints
│   │   │   └── usage/         # Usage logs & reports
│   │   ├── config/
│   │   │   ├── models.ts      # Model configurations & pricing
│   │   │   └── env.ts         # Environment config
│   │   ├── middleware/
│   │   │   └── requireAdmin.ts
│   │   ├── utils/
│   │   │   ├── prisma.ts      # Database client
│   │   │   ├── crypto.ts      # Password & API key hashing
│   │   │   └── telegram.ts    # Telegram notifications
│   │   └── server.ts          # Main Fastify server
│   ├── prisma/
│   │   └── schema.prisma      # Database schema
│   └── package.json
├── frontend/
│   ├── components/
│   │   ├── Auth.tsx           # Login/Register
│   │   ├── Dashboard.tsx      # Overview
│   │   ├── Models.tsx         # Model catalog
│   │   ├── Keys.tsx           # API key management
│   │   ├── Usage.tsx          # Usage logs & reports
│   │   ├── Playground.tsx     # Test API requests
│   │   ├── Docs.tsx           # Documentation viewer
│   │   ├── Profile.tsx        # User profile & balance
│   │   ├── AdminPanel.tsx     # Admin dashboard
│   │   └── Sidebar.tsx        # Navigation
│   ├── App.tsx                # Main app with routing
│   ├── types.ts               # TypeScript types
│   └── package.json
├── docs/
│   └── api-documentation.md   # User-facing API docs
└── CLAUDE.md                  # This file

```

## Database Schema

### Key Tables

**User**
- id, email, password (hashed), name, role (user/admin), status (active/suspended)
- spendingLimitCents, telegramChatId
- Relations: Balance, ApiKey, UsageLog, Transaction

**ApiKey**
- id, userId, name, keyHash, lastUsedAt, createdAt
- Each user can have multiple API keys

**Balance**
- userId, balanceCents (can be negative for post-paid)

**UsageLog**
- id, userId, apiKeyId, model, promptTokens, completionTokens, totalTokens
- costCents, latencyMs, statusCode, success, error, createdAt
- **Important:** completionTokens includes reasoning tokens for GPT-5

**Transaction**
- id, userId, type (topup/charge), amountCents, description, createdBy, createdAt

## Backend Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login and get JWT token

### API Keys
- `GET /api/keys` - List user's API keys
- `POST /api/keys` - Create new API key
- `DELETE /api/keys/:id` - Revoke API key

### Usage & Billing
- `GET /api/usage/logs?page=1&limit=50` - Get usage logs with pagination
- `GET /api/usage/summary` - Get usage grouped by model
- `GET /api/analytics/usage` - Get usage statistics

### Proxy (Main API)
- `POST /v1/chat/completions` - OpenAI-compatible chat endpoint
- `GET /v1/models` - List available models

### Admin
- `GET /api/admin/users` - List all users
- `GET /api/admin/users/:id/stats` - Get user details & usage
- `POST /api/admin/users/:id/topup` - Add balance
- `PATCH /api/admin/users/:id/status` - Suspend/activate user
- `PATCH /api/admin/users/:id/role` - Change user role
- `GET /api/admin/usage-logs` - View all usage logs (admin overview)

## Model Configuration

Located in `backend/src/config/models.ts`

### Supported Models

| Model | Provider | Input ($/1k) | Output ($/1k) | Type |
|-------|----------|--------------|---------------|------|
| gpt-4o | OpenAI | 0.0025 | 0.01 | openai |
| gpt-4o-mini | OpenAI | 0.00015 | 0.0006 | openai |
| gpt-5 | OpenAI | 0.00125 | 0.01 | openai (reasoning) |
| gpt-5-chat | OpenAI | 0.00125 | 0.01 | openai (reasoning) |
| gpt-5-mini | OpenAI | 0.00025 | 0.002 | openai |
| gpt-5.1 | OpenAI | 0.012 | 0.036 | openai |
| gpt-4.1 | OpenAI | 0.005 | 0.015 | openai |
| gpt-4.1-mini | OpenAI | 0.00015 | 0.0006 | openai |
| claude-sonnet-4-5 | Anthropic | 0.003 | 0.015 | anthropic |
| claude-opus-4-1 | Anthropic | 0.015 | 0.075 | anthropic |
| claude-haiku-4-5 | Anthropic | 0.0008 | 0.004 | anthropic |
| grok-3-mini | xAI | 0.0003 | 0.0005 | xai |
| grok-4-fast-reasoning | xAI | 0.0002 | 0.0005 | xai |
| whisper | OpenAI | 0.006 | 0 | whisper |

**Pricing Source:** Aligned with OpenRouter pricing (as of January 2026)

### Model Types

1. **openai** - Standard OpenAI models via Azure OpenAI endpoint
2. **anthropic** - Claude models via Azure AI Foundry (uses Anthropic Messages API format)
3. **xai** - Grok models via Azure AI Foundry
4. **whisper** - Speech-to-text via Azure Whisper endpoint

### Reasoning Models

GPT-5 and GPT-5-chat are **reasoning models** (o1/o3):
- Generate hidden "reasoning tokens" during thinking
- Backend extracts `completion_tokens_details.reasoning_tokens` from Azure response
- Reasoning tokens are added to completion tokens for billing
- Cost: reasoning tokens charged at same rate as output tokens

## Billing System

### Cost Calculation

Located in `backend/src/modules/proxy/proxy.routes.ts:171-180`

```typescript
// Calculate cost (pricing is in cents per 1k tokens)
const inputCostCents = (promptTokens / 1000) * modelConfig.pricing.input;
const outputCostCents = (totalCompletionTokens / 1000) * modelConfig.pricing.output;
const totalCostCents = Math.ceil(inputCostCents + outputCostCents);
```

**Key Points:**
- Pricing is stored in **cents per 1k tokens**
- `Math.ceil()` rounds **total cost** up to nearest cent (not individual parts)
- For reasoning models: `totalCompletionTokens = completion_tokens + reasoning_tokens`

### Post-Paid Model

- Users can have **negative balance**
- Every API call deducts from balance
- Admin can top up user balance manually
- Spending limits can be set per user (optional)

## Frontend Components

### Navigation Tabs
- **Dashboard** - Overview with recent activity
- **Model Hub** - Browse available models
- **API Keys** - Create and manage keys
- **Usage** - View detailed usage logs and reports ⭐ NEW
- **Playground** - Test API requests
- **Documentation** - API documentation
- **Profile** - User settings & balance
- **Admin Suite** - Admin panel (admin only)

### Usage Component (NEW)

`frontend/components/Usage.tsx`

**Features:**
- **Statistics Cards:** Total requests, cost, input/output tokens
- **Two Views:**
  1. **History** - Paginated table with all API requests
  2. **By Model** - Summary grouped by model
- **Pagination:** 50 logs per page
- **Auto-refresh:** Fetches data on mount and page change

**API Calls:**
- `GET /api/usage/logs?page={page}&limit=50` - Get logs
- `GET /api/usage/summary` - Get model summary

## Environment Variables

### Backend (.env)

```env
DATABASE_URL="postgresql://user:password@localhost:5432/dbname"
JWT_SECRET="your-secret-key"
PORT=3001

# Azure OpenAI (for GPT models)
AZURE_OPENAI_ENDPOINT="https://your-resource.openai.azure.com"
AZURE_OPENAI_KEY="your-key"

# Azure AI Foundry (for Claude, Grok, GPT-5-mini)
AZURE_AI_FOUNDRY_ENDPOINT="https://your-project.openai.azure.com"
AZURE_AI_FOUNDRY_KEY="your-key"

# Azure Whisper (for audio)
AZURE_WHISPER_ENDPOINT="https://your-resource.openai.azure.com"
AZURE_WHISPER_KEY="your-key"

# Telegram (optional - for notifications)
TELEGRAM_BOT_TOKEN="your-bot-token"
```

## Recent Changes

### January 26, 2026

1. **Fixed Billing System** ✅
   - **Problem:** Users paying 13x more than OpenRouter
   - **Root Cause 1:** `Math.ceil()` was rounding input and output separately
   - **Root Cause 2:** Pricing values were too high
   - **Fix:** Changed to `Math.ceil(input + output)` and updated all pricing to match OpenRouter

2. **Added Usage Reports** ✅
   - Created `/api/usage/logs` endpoint with pagination
   - Created `/api/usage/summary` endpoint for model grouping
   - Created `Usage.tsx` component with statistics and logs table
   - Added Usage tab to navigation

3. **Added Reasoning Tokens Support** ✅
   - GPT-5/o1 models now correctly count reasoning tokens
   - Extract `completion_tokens_details.reasoning_tokens` from Azure
   - Add reasoning tokens to completion tokens for billing
   - Log reasoning token count for debugging

4. **Updated Documentation** ✅
   - Fixed all pricing in `api-documentation.md`
   - Improved markdown formatting with better tables and code blocks
   - Consolidated from 2 files to 1 comprehensive doc

## Development

### Build & Run

**Backend:**
```bash
cd backend
npm install
npm run build
npm start
# or for development with auto-reload:
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run build
npm run preview
# or for development:
npm run dev
```

### Database Migrations

```bash
cd backend
npx prisma migrate dev --name migration_name
npx prisma generate
```

### View Database

```bash
cd backend
npx prisma studio
# Opens on http://localhost:5555
```

## API Usage Example

```bash
curl https://open.hegai.net/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "model": "gpt-5",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

## Troubleshooting

### Backend won't start
- Check if port 3001 is available: `lsof -i :3001`
- Verify DATABASE_URL is correct
- Run `npm run build` to check for TypeScript errors

### Frontend won't build
- Check for TypeScript errors: `npm run build`
- Verify all imports are correct
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`

### Pricing seems wrong
- Check `backend/src/config/models.ts` for correct pricing
- Verify `Math.ceil()` is on total cost, not individual parts
- Check logs in database: `SELECT * FROM UsageLog ORDER BY createdAt DESC LIMIT 10`

### Reasoning tokens not counting
- Check backend logs for "used X reasoning tokens" message
- Verify Azure is returning `completion_tokens_details`
- Only GPT-5 and GPT-5-chat generate reasoning tokens

## Admin Tasks

### Add balance to user
```bash
curl -X POST https://open.hegai.net/api/admin/users/USER_ID/topup \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"amountCents": 1000, "description": "Initial credit"}'
```

### View user usage
```bash
curl https://open.hegai.net/api/admin/users/USER_ID/stats \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

### Suspend user
```bash
curl -X PATCH https://open.hegai.net/api/admin/users/USER_ID/status \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

## Contributing

When making changes:
1. Update this CLAUDE.md if architecture changes
2. Update `api-documentation.md` if user-facing API changes
3. Run tests if available
4. Check both backend and frontend build without errors
5. Test in production environment

## Contact

For issues or questions, contact the admin at open.hegai.net

---

**Last Updated:** January 26, 2026
**Version:** 1.0.0
**Status:** Production
