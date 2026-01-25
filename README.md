# Open Hegai AI Router

OpenAI-compatible AI Router with support for multiple LLM providers (OpenAI, Claude, Grok).

## Features

- 🔐 User authentication & API key management
- 💰 Post-paid billing with spending limits
- 📊 Usage analytics & monitoring
- 🔔 Telegram notifications
- 📧 Email alerts
- 👥 Admin panel
- 🎮 Interactive playground
- 📚 Full API documentation

## Tech Stack

**Backend:**
- Fastify (Node.js)
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT authentication

**Frontend:**
- React
- Vite
- TypeScript
- Tailwind CSS

## Setup

### Prerequisites

- Node.js 20+
- PostgreSQL 16+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/chemp1/openclone.git
cd openclone
```

2. Install backend dependencies:
```bash
cd backend
npm install
```

3. Configure environment:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Setup database:
```bash
# Create database
createdb llmrouter

# Run migrations
npx prisma migrate deploy
```

5. Install frontend dependencies:
```bash
cd ../frontend
npm install
```

6. Build frontend:
```bash
npm run build
```

### Running

**Development:**
```bash
# Backend
cd backend
npm run dev

# Frontend (separate terminal)
cd frontend
npm run dev
```

**Production:**
```bash
# Backend
cd backend
npm start

# Frontend - serve from Nginx/Apache
```

## Configuration

### Environment Variables

See `backend/.env.example` for all available configuration options.

**Required:**
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret for JWT tokens
- `AZURE_OPENAI_ENDPOINT` - Azure OpenAI endpoint
- `AZURE_OPENAI_KEY` - Azure OpenAI API key

**Optional:**
- `TELEGRAM_BOT_TOKEN` - For Telegram notifications
- `EMAIL_*` - For email notifications

### Adding Models

Edit `backend/src/config/models.ts` to add new models:

```typescript
'model-name': {
  endpoint: AZURE_OPENAI_ENDPOINT,
  apiKey: AZURE_OPENAI_KEY,
  deployment: 'deployment-name',
  apiVersion: '2025-01-01-preview',
  type: 'openai',
  pricing: { input: 0.01, output: 0.03 },
}
```

## API Usage

```python
from openai import OpenAI

client = OpenAI(
    api_key="your-api-key",
    base_url="https://your-domain.com/v1"
)

response = client.chat.completions.create(
    model="gpt-5",
    messages=[{"role": "user", "content": "Hello!"}]
)
```

## Security

- ✅ Environment variables for secrets
- ✅ JWT authentication
- ✅ API key hashing
- ✅ Rate limiting
- ✅ Input validation
- ✅ SQL injection protection (Prisma)
- ✅ CORS configuration
- ⚠️ Use HTTPS in production
- ⚠️ Configure firewall rules
- ⚠️ Regular security updates

## License

MIT

## Support

- 📧 Email: pavel@heg.ai
- 💬 Telegram: [@phegai](https://t.me/phegai)
