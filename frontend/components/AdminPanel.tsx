
import React, { useState, useMemo, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { User, UserRole, UserStatus } from '../types';
import { api } from '../services/api';

const UserStatsDetail: React.FC<{
  user: User;
  onBack: () => void;
  onToggleStatus: (id: string) => void;
  onChangeRole: (id: string) => void;
  onDelete: (id: string) => void;
}> = ({ user, onBack, onToggleStatus, onChangeRole, onDelete }) => {
  const [userStats, setUserStats] = useState<any>(null);

  // Load user stats including balance, spending limit, total spent, active keys, model preferences
  useEffect(() => {
    fetch(`${window.location.origin}/api/admin/users/${user.id}/stats`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        'Content-Type': 'application/json',
      },
    })
      .then(res => res.json())
      .then(data => {
        setUserStats(data);

        // Update balance display
        const balanceEl = document.getElementById(`balance-${user.id}`);
        if (balanceEl) balanceEl.textContent = `$${(data.balance / 100).toFixed(2)}`;

        // Update spending limit display
        const limitDisplay = document.getElementById(`limit-${user.id}`) as HTMLElement;
        if (limitDisplay) {
          limitDisplay.textContent = data.user.spendingLimitCents
            ? `$${(data.user.spendingLimitCents / 100).toFixed(2)}`
            : 'No limit';
        }
      })
      .catch(err => console.error('Failed to load user stats:', err));
  }, [user.id]);

  // Mock individual user data
  const individualUsage = useMemo(() => [
    { date: 'Mon', tokens: user.usageCount * 0.1 },
    { date: 'Tue', tokens: user.usageCount * 0.15 },
    { date: 'Wed', tokens: user.usageCount * 0.08 },
    { date: 'Thu', tokens: user.usageCount * 0.22 },
    { date: 'Fri', tokens: user.usageCount * 0.18 },
    { date: 'Sat', tokens: user.usageCount * 0.12 },
    { date: 'Sun', tokens: user.usageCount * 0.15 },
  ], [user.usageCount]);

  return (
    <div className="space-y-8 animate-in slide-in-from-right-8 duration-500">
      <button 
        onClick={onBack}
        className="flex items-center space-x-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white transition-colors group"
      >
        <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        <span className="font-bold text-sm uppercase tracking-widest">Back to Directory</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* User Identity Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
            <div className="flex flex-col items-center text-center">
              <div className="w-24 h-24 bg-indigo-600 rounded-3xl shadow-2xl shadow-indigo-600/30 flex items-center justify-center text-4xl font-black text-white mb-6">
                {user.name.charAt(0)}
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-1">{user.name}</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">{user.email}</p>
              
              <div className="flex flex-wrap justify-center gap-2 mb-8">
                <span className={`px-3 py-1 text-[10px] font-black uppercase rounded-full border ${user.role === 'admin' ? 'bg-red-500/10 text-red-600 border-red-200 dark:border-red-900/30' : 'bg-indigo-500/10 text-indigo-600 border-indigo-200 dark:border-indigo-900/30'}`}>
                  {user.role}
                </span>
                <span className={`px-3 py-1 text-[10px] font-black uppercase rounded-full border ${user.status === 'active' ? 'bg-green-500/10 text-green-600 border-green-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                  {user.status}
                </span>
              </div>

              <div className="w-full space-y-3">
                <button
                  onClick={() => onToggleStatus(user.id)}
                  className={`w-full py-3 rounded-xl font-bold text-sm transition-all active:scale-95 border ${user.status === 'active' ? 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-red-50 hover:text-red-600' : 'bg-green-600 text-white border-green-500 hover:bg-green-500'}`}
                >
                  {user.status === 'active' ? 'Suspend Account' : 'Activate Account'}
                </button>
                <button
                  onClick={() => onChangeRole(user.id)}
                  className="w-full py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl font-bold text-sm text-slate-700 dark:text-slate-200 hover:border-indigo-500 transition-all active:scale-95"
                >
                  Make {user.role === 'admin' ? 'User' : 'Admin'}
                </button>
                <button
                  onClick={() => onDelete(user.id)}
                  className="w-full py-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl font-bold text-sm text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 transition-all active:scale-95"
                >
                  Delete User
                </button>
              </div>
            </div>
          </div>

          {/* Balance Management */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Balance Management</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-500">Current Balance</span>
                <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400" id={`balance-${user.id}`}>Loading...</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-500">Spending Limit</span>
                <span className="text-xs font-mono text-slate-900 dark:text-slate-200" id={`limit-${user.id}`}>Loading...</span>
              </div>
              <div className="space-y-2">
                <input
                  type="number"
                  id={`topup-${user.id}`}
                  placeholder="Amount in USD"
                  step="0.01"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-200"
                />
                <button
                  onClick={() => {
                    const input = document.getElementById(`topup-${user.id}`) as HTMLInputElement;
                    const amount = parseFloat(input.value);
                    if (amount > 0) {
                      api.topupUser(user.id, Math.floor(amount * 100)).then(() => {
                        alert(`Added $${amount} to ${user.name}'s balance`);
                        input.value = '';
                        // Refresh balance display
                        api.getUserStats(user.id).then(stats => {
                          const balanceEl = document.getElementById(`balance-${user.id}`);
                          if (balanceEl) balanceEl.textContent = `$${(stats.balance / 100).toFixed(2)}`;
                        });
                      });
                    }
                  }}
                  className="w-full py-2 bg-green-600 text-white border border-green-500 rounded-lg font-bold text-xs hover:bg-green-500 transition-all active:scale-95"
                >
                  Add Balance
                </button>
              </div>
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <input
                  type="number"
                  id={`limit-${user.id}`}
                  placeholder="Spending limit in USD (empty = no limit)"
                  step="0.01"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-200"
                />
                <button
                  onClick={() => {
                    const input = document.getElementById(`limit-${user.id}`) as HTMLInputElement;
                    const limitValue = input.value ? Math.floor(parseFloat(input.value) * 100) : null;
                    api.updateSpendingLimit(user.id, limitValue).then(() => {
                      alert(`Updated spending limit for ${user.name}`);
                      input.value = '';
                      // Refresh limit display
                      const limitDisplay = document.getElementById(`limit-${user.id}`) as HTMLElement;
                      if (limitDisplay) limitDisplay.textContent = limitValue ? `$${(limitValue / 100).toFixed(2)}` : 'No limit';
                    });
                  }}
                  className="w-full py-2 bg-indigo-600 text-white border border-indigo-500 rounded-lg font-bold text-xs hover:bg-indigo-500 transition-all active:scale-95"
                >
                  Set Limit
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Quick Metadata</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-500">Joined Date</span>
                <span className="text-xs font-mono text-slate-900 dark:text-slate-200">{user.joinedAt}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800">
                <span className="text-xs font-bold text-slate-500">Total Spend</span>
                <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  {userStats ? `$${(userStats.totalSpentCents / 100).toFixed(4)}` : 'Loading...'}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-xs font-bold text-slate-500">Active Keys</span>
                <span className="text-xs font-bold text-slate-900 dark:text-slate-200">
                  {userStats?.activeKeysCount ?? 'Loading...'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* User Analytics */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Consumption History</h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Tokens processed per day (Past 7 days)</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{(user.usageCount / 1000).toFixed(1)}k</span>
                <p className="text-[10px] font-black text-slate-400 uppercase">Tokens Total</p>
              </div>
            </div>
            
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={individualUsage}>
                  <defs>
                    <linearGradient id="userUsageGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} opacity={0.1} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#64748b" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#64748b" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false} 
                    tickFormatter={v => `${v/1000}k`} 
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      border: '1px solid #1e293b', 
                      borderRadius: '12px',
                      color: '#f8fafc' 
                    }}
                  />
                  <Area type="monotone" dataKey="tokens" stroke="#6366f1" fill="url(#userUsageGradient)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-indigo-50/50 dark:bg-indigo-600/5 border border-indigo-100 dark:border-indigo-600/20 rounded-3xl p-6">
            <h4 className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-4">Model Preferences</h4>
            <div className="space-y-4">
              {userStats && userStats.modelStats && userStats.modelStats.length > 0 ? (
                userStats.modelStats.slice(0, 5).map((m: any, i: number) => (
                  <div key={i} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-600 dark:text-slate-300">{m.model}</span>
                      <span className="text-indigo-600">{m.percentage}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-indigo-100 dark:bg-indigo-900/30 rounded-full overflow-hidden">
                      <div className="bg-indigo-600 h-full" style={{ width: `${m.percentage}%` }} />
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-500">No model usage data yet</p>
              )}
            </div>
          </div>

          {/* Transaction History */}
          <TransactionHistory userId={user.id} />

          {/* API Usage Logs */}
          <UsageLogs userId={user.id} />
        </div>
      </div>
    </div>
  );
};

const TransactionHistory: React.FC<{ userId: string }> = ({ userId }) => {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getUserTransactions(userId).then(data => {
      setTransactions(data.transactions);
      setLoading(false);
    }).catch(err => {
      console.error('Failed to load transactions:', err);
      setLoading(false);
    });
  }, [userId]);

  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight mb-6">Transaction History</h3>
        <p className="text-sm text-slate-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">Transaction History</h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">Balance changes and top-ups</p>
        </div>
        <span className="text-sm font-bold text-slate-400">{transactions.length} transactions</span>
      </div>

      {transactions.length === 0 ? (
        <p className="text-sm text-slate-400 text-center py-8">No transactions yet</p>
      ) : (
        <div className="space-y-2">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700"
            >
              <div className="flex items-center space-x-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  tx.type === 'topup'
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-600'
                    : 'bg-red-100 dark:bg-red-900/30 text-red-600'
                }`}>
                  {tx.type === 'topup' ? '↑' : '↓'}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {tx.type === 'topup' ? 'Balance Top-up' : 'Usage Deduction'}
                  </p>
                  <p className="text-xs text-slate-500">{tx.description || 'No description'}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {new Date(tx.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className={`text-lg font-black ${
                  tx.type === 'topup' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {tx.type === 'topup' ? '+' : '-'}${(Math.abs(tx.amountCents) / 100).toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const UsageLogs: React.FC<{ userId: string }> = ({ userId }) => {
  const [logs, setLogs] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchLogs();
  }, [userId, page]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(
        `${window.location.origin}/api/admin/usage-logs?userId=${userId}&page=${page}&limit=50`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setLogs(data.logs);
        setStats(data.stats);
        setTotalPages(data.pagination.totalPages);
      }
    } catch (error) {
      console.error('Failed to fetch usage logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('ru-RU', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatCost = (cents: number) => {
    return `$${(cents / 100).toFixed(4)}`;
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
        <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight mb-6">API Usage Logs</h3>
        <p className="text-sm text-slate-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
      <div className="mb-6">
        <h3 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-tight">API Usage Logs</h3>
        <p className="text-xs text-slate-500 font-medium mt-0.5">Request history and token usage</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-6">
          <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
            <div className="text-xs text-slate-600 dark:text-slate-400 mb-1">Requests</div>
            <div className="text-xl font-bold text-slate-900 dark:text-white">
              {stats.totalRequests}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
            <div className="text-xs text-slate-600 dark:text-slate-400 mb-1">Total Cost</div>
            <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
              {formatCost(stats.totalCost)}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
            <div className="text-xs text-slate-600 dark:text-slate-400 mb-1">Input</div>
            <div className="text-xl font-bold text-slate-900 dark:text-white">
              {stats.totalInputTokens.toLocaleString()}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
            <div className="text-xs text-slate-600 dark:text-slate-400 mb-1">Output</div>
            <div className="text-xl font-bold text-slate-900 dark:text-white">
              {stats.totalOutputTokens.toLocaleString()}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
            <div className="text-xs text-slate-600 dark:text-slate-400 mb-1">Total Tokens</div>
            <div className="text-xl font-bold text-slate-900 dark:text-white">
              {stats.totalTokens.toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {/* Logs Table */}
      {logs.length === 0 ? (
        <p className="text-sm text-slate-400 text-center py-8">No usage logs yet</p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">
                    Date & Time
                  </th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">
                    Model
                  </th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">
                    Input
                  </th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">
                    Output
                  </th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">
                    Total
                  </th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">
                    Cost
                  </th>
                  <th className="px-3 py-2 text-right text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">
                    Latency
                  </th>
                  <th className="px-3 py-2 text-center text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <td className="px-3 py-2 text-xs text-slate-900 dark:text-slate-100">
                      {formatDate(log.createdAt)}
                    </td>
                    <td className="px-3 py-2">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                        {log.model}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-xs text-right text-slate-900 dark:text-slate-100">
                      {log.promptTokens.toLocaleString()}
                    </td>
                    <td className="px-3 py-2 text-xs text-right text-slate-900 dark:text-slate-100">
                      {log.completionTokens.toLocaleString()}
                    </td>
                    <td className="px-3 py-2 text-xs text-right font-medium text-slate-900 dark:text-slate-100">
                      {log.totalTokens.toLocaleString()}
                    </td>
                    <td className="px-3 py-2 text-xs text-right font-medium text-blue-600 dark:text-blue-400">
                      {formatCost(log.costCents)}
                    </td>
                    <td className="px-3 py-2 text-xs text-right text-slate-600 dark:text-slate-400">
                      {log.latencyMs ? `${(log.latencyMs / 1000).toFixed(2)}s` : '-'}
                    </td>
                    <td className="px-3 py-2 text-center">
                      {log.success ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
                          ✓ {log.statusCode}
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200">
                          ✗ {log.statusCode}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 rounded border border-slate-300 dark:border-slate-600 text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-600"
              >
                Previous
              </button>
              <span className="text-sm text-slate-600 dark:text-slate-400">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1 rounded border border-slate-300 dark:border-slate-600 text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 dark:hover:bg-slate-600"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

const AdminPanel: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await api.getUsers();
      setUsers(data.users);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (id: string) => {
    try {
      const result = await api.updateUserStatus(id);
      setUsers(prev => prev.map(u =>
        u.id === id ? { ...u, status: result.status } : u
      ));
    } catch (err) {
      console.error('Failed to update user status:', err);
    }
  };

  const changeRole = async (id: string) => {
    try {
      const result = await api.updateUserRole(id);
      setUsers(prev => prev.map(u =>
        u.id === id ? { ...u, role: result.role } : u
      ));
    } catch (err) {
      console.error('Failed to update user role:', err);
    }
  };

  const deleteUser = async (id: string) => {
    if (confirm('Are you sure you want to permanently delete this user? This action cannot be undone.')) {
      try {
        await api.deleteUser(id);
        setUsers(prev => prev.filter(u => u.id !== id));
        if (selectedUserId === id) {
          setSelectedUserId(null);
        }
      } catch (err: any) {
        console.error('Failed to delete user:', err);
        alert(err.message || 'Failed to delete user');
      }
    }
  };

  const selectedUser = useMemo(() => 
    users.find(u => u.id === selectedUserId), 
    [users, selectedUserId]
  );

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (selectedUser) {
    return (
      <div className="p-6 md:p-8">
        <UserStatsDetail
          user={selectedUser}
          onBack={() => setSelectedUserId(null)}
          onToggleStatus={toggleStatus}
          onChangeRole={changeRole}
          onDelete={deleteUser}
        />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tight">System Admin</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage global users, usage limits, and roles.</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            <input 
              type="text" 
              placeholder="Filter users..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:border-indigo-500 transition-all shadow-sm"
            />
          </div>
          <button className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 transition-colors">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:border-indigo-500/30 transition-colors group">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 group-hover:text-indigo-500">Total Users</p>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white">{users.length}</h3>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:border-green-500/30 transition-colors group">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 group-hover:text-green-500">Active Now</p>
          <h3 className="text-2xl font-black text-green-600 dark:text-green-500">1,204</h3>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm hover:border-indigo-500/30 transition-colors group">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 group-hover:text-indigo-500">Weekly Growth</p>
          <h3 className="text-2xl font-black text-indigo-600 dark:text-indigo-400">+12%</h3>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-200 dark:border-slate-800">
                <th className="px-6 py-4">Identity</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Usage (Tokens)</th>
                <th className="px-6 py-4">Joined</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredUsers.map((user) => (
                <tr 
                  key={user.id} 
                  onClick={() => setSelectedUserId(user.id)}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors cursor-pointer group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-xs group-hover:scale-110 transition-transform">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">{user.name}</p>
                        <p className="text-[11px] text-slate-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span 
                      className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${
                        user.role === 'admin' 
                        ? 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/30' 
                        : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-900/30'
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className={`flex items-center gap-1.5 text-xs font-bold ${user.status === 'active' ? 'text-green-600 dark:text-green-500' : 'text-slate-400'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-slate-400'}`} />
                      {user.status === 'active' ? 'Active' : 'Suspended'}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-500">
                    {(user.usageCount / 1000).toFixed(1)}k
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-500">
                    {user.joinedAt}
                  </td>
                  <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end gap-1">
                      <button 
                        onClick={() => setSelectedUserId(user.id)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-lg transition-colors"
                        title="View Statistics"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </button>
                      <button 
                        onClick={() => deleteUser(user.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Delete User"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
