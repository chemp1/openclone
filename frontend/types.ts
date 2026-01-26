
export type UserRole = 'user' | 'admin';
export type UserStatus = 'active' | 'suspended';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  joinedAt: string;
  usageCount: number;
}

export interface Model {
  id: string;
  name: string;
  provider: string;
  contextLength: number;
  costPer1kInput: number;
  costPer1kOutput: number;
  latency: 'Low' | 'Medium' | 'High';
  description: string;
  tags?: string[];
}

export interface ApiKey {
  id: string;
  name: string;
  key: string;
  usage: number;
  limit: number;
  createdAt: string;
  status: 'active' | 'revoked';
}

export interface UsageData {
  date: string;
  tokens: number;
  cost: number;
}

export enum NavigationTab {
  Dashboard = 'dashboard',
  Models = 'models',
  Keys = 'keys',
  Usage = 'usage',
  Playground = 'playground',
  Docs = 'docs',
  Profile = 'profile',
  ModelDetail = 'model',
  Plans = 'plans',
  Admin = 'admin'
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
