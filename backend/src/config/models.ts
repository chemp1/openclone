// Azure Model Configuration
// Maps model IDs to their Azure endpoints and deployment names

export interface AzureModelConfig {
  endpoint: string;
  apiKey: string;
  deployment: string;
  apiVersion: string;
  type: 'openai' | 'anthropic' | 'xai' | 'whisper';
  // Pricing in cents per 1k tokens
  pricing: {
    input: number;
    output: number;
  };
}

// Azure endpoints and keys from environment
const AZURE_OPENAI_ENDPOINT = process.env.AZURE_OPENAI_ENDPOINT || '';
const AZURE_OPENAI_KEY = process.env.AZURE_OPENAI_KEY || '';

const AZURE_AI_FOUNDRY_ENDPOINT = process.env.AZURE_AI_FOUNDRY_ENDPOINT || '';
const AZURE_AI_FOUNDRY_KEY = process.env.AZURE_AI_FOUNDRY_KEY || '';

const AZURE_WHISPER_ENDPOINT = process.env.AZURE_WHISPER_ENDPOINT || '';
const AZURE_WHISPER_KEY = process.env.AZURE_WHISPER_KEY || '';

export const AZURE_MODELS: Record<string, AzureModelConfig> = {
  // OpenAI Models (Azure Cognitive Services)
  'gpt-4o': {
    endpoint: AZURE_OPENAI_ENDPOINT,
    apiKey: AZURE_OPENAI_KEY,
    deployment: 'gpt-4o',
    apiVersion: '2025-01-01-preview',
    type: 'openai',
    pricing: { input: 0.25, output: 1.0 }, // $0.0025/$0.01 per 1k tokens (OpenRouter pricing)
  },
  'gpt-4o-mini': {
    endpoint: AZURE_OPENAI_ENDPOINT,
    apiKey: AZURE_OPENAI_KEY,
    deployment: 'gpt-4o-mini',
    apiVersion: '2025-01-01-preview',
    type: 'openai',
    pricing: { input: 0.015, output: 0.06 }, // $0.00015/$0.0006 per 1k tokens = 0.015/0.06 cents
  },
  'gpt-5': {
    endpoint: AZURE_OPENAI_ENDPOINT,
    apiKey: AZURE_OPENAI_KEY,
    deployment: 'gpt-5',
    apiVersion: '2025-01-01-preview',
    type: 'openai',
    pricing: { input: 0.125, output: 1.0 }, // $0.00125/$0.01 per 1k tokens (OpenRouter pricing)
  },
  'gpt-5-chat': {
    endpoint: AZURE_OPENAI_ENDPOINT,
    apiKey: AZURE_OPENAI_KEY,
    deployment: 'gpt-5-chat',
    apiVersion: '2025-01-01-preview',
    type: 'openai',
    pricing: { input: 0.125, output: 1.0 }, // $0.00125/$0.01 per 1k tokens (OpenRouter pricing)
  },
  'gpt-4.1': {
    endpoint: AZURE_OPENAI_ENDPOINT,
    apiKey: AZURE_OPENAI_KEY,
    deployment: 'gpt-4.1',
    apiVersion: '2025-01-01-preview',
    type: 'openai',
    pricing: { input: 0.5, output: 1.5 }, // $0.005/$0.015 per 1k tokens
  },
  'gpt-4.1-mini': {
    endpoint: AZURE_OPENAI_ENDPOINT,
    apiKey: AZURE_OPENAI_KEY,
    deployment: 'gpt-4.1-mini',
    apiVersion: '2025-01-01-preview',
    type: 'openai',
    pricing: { input: 0.015, output: 0.06 }, // $0.00015/$0.0006 per 1k tokens
  },

  // GPT-5 Mini & 5.1 (AI Foundry - Responses API)
  'gpt-5-mini': {
    endpoint: AZURE_AI_FOUNDRY_ENDPOINT,
    apiKey: AZURE_AI_FOUNDRY_KEY,
    deployment: 'gpt-5-mini',
    apiVersion: '2025-04-01-preview',
    type: 'openai',
    pricing: { input: 0.025, output: 0.2 }, // $0.00025/$0.002 per 1k tokens (OpenRouter pricing)
  },
  'gpt-5.1': {
    endpoint: AZURE_AI_FOUNDRY_ENDPOINT,
    apiKey: AZURE_AI_FOUNDRY_KEY,
    deployment: 'gpt-5.1',
    apiVersion: '2025-04-01-preview',
    type: 'openai',
    pricing: { input: 1.2, output: 3.6 }, // $0.012/$0.036 per 1k tokens
  },

  // Anthropic Claude (AI Foundry)
  'claude-haiku-4-5': {
    endpoint: AZURE_AI_FOUNDRY_ENDPOINT,
    apiKey: AZURE_AI_FOUNDRY_KEY,
    deployment: 'claude-haiku-4-5',
    apiVersion: '2025-04-01-preview',
    type: 'anthropic',
    pricing: { input: 0.08, output: 0.4 }, // $0.0008/$0.004 per 1k tokens
  },
  'claude-opus-4-1': {
    endpoint: AZURE_AI_FOUNDRY_ENDPOINT,
    apiKey: AZURE_AI_FOUNDRY_KEY,
    deployment: 'claude-opus-4-1',
    apiVersion: '2025-04-01-preview',
    type: 'anthropic',
    pricing: { input: 1.5, output: 7.5 }, // $0.015/$0.075 per 1k tokens
  },
  'claude-sonnet-4-5': {
    endpoint: AZURE_AI_FOUNDRY_ENDPOINT,
    apiKey: AZURE_AI_FOUNDRY_KEY,
    deployment: 'claude-sonnet-4-5',
    apiVersion: '2025-04-01-preview',
    type: 'anthropic',
    pricing: { input: 0.3, output: 1.5 }, // $0.003/$0.015 per 1k tokens
  },

  // xAI Grok (AI Foundry)
  'grok-3-mini': {
    endpoint: AZURE_AI_FOUNDRY_ENDPOINT,
    apiKey: AZURE_AI_FOUNDRY_KEY,
    deployment: 'grok-3-mini',
    apiVersion: '2024-05-01-preview',
    type: 'xai',
    pricing: { input: 0.03, output: 0.05 }, // $0.0003/$0.0005 per 1k tokens (OpenRouter pricing)
  },
  'grok-4-fast-reasoning': {
    endpoint: AZURE_AI_FOUNDRY_ENDPOINT,
    apiKey: AZURE_AI_FOUNDRY_KEY,
    deployment: 'grok-4-fast-reasoning',
    apiVersion: '2024-05-01-preview',
    type: 'xai',
    pricing: { input: 0.02, output: 0.05 }, // $0.0002/$0.0005 per 1k tokens (OpenRouter pricing)
  },

  // OpenAI Whisper (Speech-to-text)
  'whisper': {
    endpoint: AZURE_WHISPER_ENDPOINT,
    apiKey: AZURE_WHISPER_KEY,
    deployment: 'whisper',
    apiVersion: '2024-06-01',
    type: 'whisper',
    pricing: { input: 0.6, output: 0 }, // $0.006 per 1k tokens (audio only)
  },
};

export function getModelConfig(modelId: string): AzureModelConfig | null {
  return AZURE_MODELS[modelId] || null;
}

export function buildAzureUrl(config: AzureModelConfig): string {
  switch (config.type) {
    case 'openai':
      // Standard OpenAI-compatible endpoint
      return `${config.endpoint}/openai/deployments/${config.deployment}/chat/completions?api-version=${config.apiVersion}`;

    case 'anthropic':
      // Claude uses Anthropic Messages API format
      return `${config.endpoint}/anthropic/v1/messages`;

    case 'xai':
    case 'openai': // AI Foundry models use unified endpoint
      return `${config.endpoint}/models/chat/completions?api-version=${config.apiVersion}`;

    case 'whisper':
      return `${config.endpoint}/openai/deployments/${config.deployment}/audio/translations?api-version=${config.apiVersion}`;

    default:
      throw new Error(`Unknown model type: ${config.type}`);
  }
}
