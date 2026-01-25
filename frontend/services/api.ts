const API_URL = window.location.origin + '/api';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name?: string;
    role?: string;
    status?: string;
  };
}

export interface ApiKeyBackend {
  id: string;
  name: string;
  keyPrefix: string;
  fullKey?: string;
  enabled: boolean;
  rateLimitRpm: number;
  createdAt: string;
  lastUsedAt?: string;
  _count?: {
    usageLogs: number;
  };
}

export interface CreateKeyRequest {
  name: string;
  rateLimitRpm?: number;
}

export interface UsageStats {
  totalRequests: number;
  totalTokens: number;
  totalCostCents: number;
  totalCostUsd: string;
  balanceCents: number;
  balanceUsd: string;
}

export interface UserBackend {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  status: 'active' | 'suspended';
  joinedAt: string;
  usageCount: number;
}

class ApiClient {
  private getHeaders(): HeadersInit {
    const token = localStorage.getItem('auth_token');
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const headers: HeadersInit = { ...this.getHeaders() };

    // Don't send Content-Type for DELETE requests without body
    if (options?.method === 'DELETE' && !options?.body) {
      const token = localStorage.getItem('auth_token');
      delete (headers as any)['Content-Type'];
      if (token) {
        (headers as any)['Authorization'] = `Bearer ${token}`;
      }
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        ...headers,
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Auth
  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    localStorage.setItem('auth_token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    return response;
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    localStorage.setItem('auth_token', response.token);
    localStorage.setItem('user', JSON.stringify(response.user));
    return response;
  }

  async getMe() {
    return this.request<{ user: AuthResponse['user'] }>('/auth/me');
  }

  // API Keys
  async getKeys() {
    return this.request<{ keys: ApiKeyBackend[] }>('/keys');
  }

  async createKey(name: string, rateLimitRpm?: number) {
    return this.request<{ key: { id: string; name: string; apiKey: string; keyPrefix: string; createdAt: string } }>('/keys', {
      method: 'POST',
      body: JSON.stringify({ name, rateLimitRpm }),
    });
  }

  async deleteKey(id: string) {
    return this.request<{ success: boolean }>(`/keys/${id}`, {
      method: 'DELETE',
    });
  }

  // Analytics
  async getStats() {
    return this.request<{ stats: UsageStats }>('/analytics/stats');
  }

  async getLogs(limit = 50, offset = 0) {
    return this.request<{
      logs: Array<{
        id: string;
        model: string;
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
        costCents: number;
        costUsd: string;
        latencyMs?: number;
        success: boolean;
        error?: string;
        createdAt: string;
      }>;
      pagination: {
        total: number;
        limit: number;
        offset: number;
        hasMore: boolean;
      };
    }>(`/analytics/logs?limit=${limit}&offset=${offset}`);
  }

  async getCharts() {
    return this.request<{
      chartData: Array<{
        date: string;
        tokens: number;
        cost: number;
      }>;
    }>('/analytics/charts');
  }

  async getBalance() {
    return this.request<{
      balance: {
        balanceCents: number;
        balanceUsd: string;
      };
    }>('/keys/balance');
  }

  // Admin
  async getUsers() {
    return this.request<{ users: UserBackend[] }>('/admin/users');
  }

  async updateUserStatus(userId: string) {
    return this.request<{ success: boolean; status: string }>(`/admin/users/${userId}/status`, {
      method: 'PATCH',
    });
  }

  async updateUserRole(userId: string) {
    return this.request<{ success: boolean; role: string }>(`/admin/users/${userId}/role`, {
      method: 'PATCH',
    });
  }

  async getUserStats(userId: string) {
    return this.request<{
      user: {
        id: string;
        name: string;
        email: string;
        role: string;
        status: string;
        apiKeysCount: number;
      };
      logs: any[];
      balance: number;
    }>(`/admin/users/${userId}/stats`);
  }

  async deleteUser(userId: string) {
    return this.request<{ success: boolean }>(`/admin/users/${userId}`, {
      method: 'DELETE',
    });
  }

  async topupUser(userId: string, amountCents: number, description?: string) {
    return this.request<{
      success: boolean;
      newBalance: {
        balanceCents: number;
        balanceUsd: string;
      };
    }>(`/admin/users/${userId}/topup`, {
      method: 'POST',
      body: JSON.stringify({ amountCents, description }),
    });
  }

  async updateSpendingLimit(userId: string, limitCents: number | null) {
    return this.request<{
      success: boolean;
      spendingLimit: {
        limitCents: number | null;
        limitUsd: string | null;
      };
    }>(`/admin/users/${userId}/spending-limit`, {
      method: 'PATCH',
      body: JSON.stringify({ limitCents }),
    });
  }

  async getUserTransactions(userId: string) {
    return this.request<{
      transactions: Array<{
        id: string;
        type: string;
        amountCents: number;
        description?: string;
        createdBy?: string;
        createdAt: string;
      }>;
    }>(`/admin/users/${userId}/transactions`);
  }

  logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('auth_token');
  }

  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
}

export const api = new ApiClient();
