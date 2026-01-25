
import { Model, UsageData } from './types';

export const MODELS: Model[] = [
  // OpenAI Models (Azure)
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'OpenAI',
    contextLength: 128000,
    costPer1kInput: 0.005,
    costPer1kOutput: 0.015,
    latency: 'Low',
    description: 'Most capable model for complex reasoning and multimodal tasks.'
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    provider: 'OpenAI',
    contextLength: 128000,
    costPer1kInput: 0.00015,
    costPer1kOutput: 0.0006,
    latency: 'Very Low',
    description: 'Fast and affordable GPT-4 class model.'
  },
  {
    id: 'gpt-4.1',
    name: 'GPT-4.1',
    provider: 'OpenAI',
    contextLength: 128000,
    costPer1kInput: 0.005,
    costPer1kOutput: 0.015,
    latency: 'Low',
    description: 'Latest GPT-4 iteration with improved accuracy and consistency.'
  },
  {
    id: 'gpt-4.1-mini',
    name: 'GPT-4.1 Mini',
    provider: 'OpenAI',
    contextLength: 128000,
    costPer1kInput: 0.00015,
    costPer1kOutput: 0.0006,
    latency: 'Very Low',
    description: 'Cost-effective GPT-4.1 variant for high-volume tasks.'
  },
  {
    id: 'gpt-5',
    name: 'GPT-5',
    provider: 'OpenAI',
    contextLength: 200000,
    costPer1kInput: 0.01,
    costPer1kOutput: 0.03,
    latency: 'Medium',
    description: 'Next-generation reasoning model with extended context and advanced chain-of-thought capabilities. Features: multi-step reasoning, code execution, self-reflection, and planning.'
  },
  {
    id: 'gpt-5-chat',
    name: 'GPT-5 Chat',
    provider: 'OpenAI',
    contextLength: 200000,
    costPer1kInput: 0.01,
    costPer1kOutput: 0.03,
    latency: 'Low',
    description: 'Conversational variant of GPT-5 optimized for fast interactive chat without extended reasoning mode.'
  },
  {
    id: 'gpt-5-mini',
    name: 'GPT-5 Mini',
    provider: 'OpenAI',
    contextLength: 128000,
    costPer1kInput: 0.003,
    costPer1kOutput: 0.012,
    latency: 'Low',
    description: 'Efficient GPT-5 variant optimized for speed.'
  },
  {
    id: 'gpt-5.1',
    name: 'GPT-5.1',
    provider: 'OpenAI',
    contextLength: 200000,
    costPer1kInput: 0.012,
    costPer1kOutput: 0.036,
    latency: 'Medium',
    description: 'Enhanced GPT-5 with improved reasoning capabilities.'
  },

  // Anthropic Claude (Azure)
  {
    id: 'claude-haiku-4-5',
    name: 'Claude Haiku 4.5',
    provider: 'Anthropic',
    contextLength: 200000,
    costPer1kInput: 0.0008,
    costPer1kOutput: 0.004,
    latency: 'Very Low',
    description: 'Fast and lightweight Claude model for quick tasks.'
  },
  {
    id: 'claude-opus-4-1',
    name: 'Claude Opus 4.1',
    provider: 'Anthropic',
    contextLength: 200000,
    costPer1kInput: 0.015,
    costPer1kOutput: 0.075,
    latency: 'High',
    description: 'Most powerful Claude model for complex reasoning.'
  },
  {
    id: 'claude-sonnet-4-5',
    name: 'Claude Sonnet 4.5',
    provider: 'Anthropic',
    contextLength: 200000,
    costPer1kInput: 0.003,
    costPer1kOutput: 0.015,
    latency: 'Medium',
    description: 'Exceptional balance of speed and intelligence. High coding performance.'
  },

  // xAI Grok (Azure)
  {
    id: 'grok-3-mini',
    name: 'Grok 3 Mini',
    provider: 'xAI',
    contextLength: 128000,
    costPer1kInput: 0.002,
    costPer1kOutput: 0.008,
    latency: 'Low',
    description: 'Efficient Grok model with strong general capabilities.'
  },
  {
    id: 'grok-4-fast-reasoning',
    name: 'Grok 4 Fast Reasoning',
    provider: 'xAI',
    contextLength: 128000,
    costPer1kInput: 0.005,
    costPer1kOutput: 0.02,
    latency: 'Medium',
    description: 'Advanced reasoning model with optimized inference speed.'
  },

  // OpenAI Whisper (Azure)
  {
    id: 'whisper',
    name: 'Whisper',
    provider: 'OpenAI',
    contextLength: 0,
    costPer1kInput: 0.006,
    costPer1kOutput: 0,
    latency: 'Low',
    description: 'Speech-to-text transcription and translation model.'
  }
];

export const MOCK_USAGE: UsageData[] = [
  { date: '2023-11-01', tokens: 125000, cost: 2.50 },
  { date: '2023-11-02', tokens: 450000, cost: 8.75 },
  { date: '2023-11-03', tokens: 320000, cost: 5.40 },
  { date: '2023-11-04', tokens: 680000, cost: 12.10 },
  { date: '2023-11-05', tokens: 510000, cost: 9.30 },
  { date: '2023-11-06', tokens: 890000, cost: 15.60 },
  { date: '2023-11-07', tokens: 720000, cost: 13.20 },
];
