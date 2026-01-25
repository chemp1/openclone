
import { Model, UsageData } from './types';

export const MODELS: Model[] = [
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
    id: 'claude-3-5-sonnet',
    name: 'Claude 3.5 Sonnet',
    provider: 'Anthropic',
    contextLength: 200000,
    costPer1kInput: 0.003,
    costPer1kOutput: 0.015,
    latency: 'Medium',
    description: 'Exceptional balance of speed and intelligence. High coding performance.'
  },
  {
    id: 'gemini-1-5-pro',
    name: 'Gemini 1.5 Pro',
    provider: 'Google',
    contextLength: 1000000,
    costPer1kInput: 0.0035,
    costPer1kOutput: 0.0105,
    latency: 'Medium',
    description: 'Massive context window with robust long-form content generation.'
  },
  {
    id: 'deepseek-v3',
    name: 'DeepSeek V3',
    provider: 'DeepSeek',
    contextLength: 64000,
    costPer1kInput: 0.0001,
    costPer1kOutput: 0.0002,
    latency: 'Low',
    description: 'Extreme efficiency and competitive performance at scale.'
  },
  {
    id: 'llama-3-1-70b',
    name: 'Llama 3.1 70B',
    provider: 'Meta',
    contextLength: 128000,
    costPer1kInput: 0.0006,
    costPer1kOutput: 0.0006,
    latency: 'Low',
    description: 'Top-tier open source model optimized for chat and instruction.'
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
