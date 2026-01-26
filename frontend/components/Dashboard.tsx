
import React, { useMemo, useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../services/api';

const StatCard: React.FC<{ label: string; value: string; growth: string; color: string }> = ({ label, value, growth, color }) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500/30 transition-all shadow-sm group">
    <p className="text-slate-500 dark:text-slate-500 text-[10px] font-bold uppercase tracking-widest">{label}</p>
    <div className="flex items-end justify-between mt-3">
      <h3 className={`text-2xl font-bold ${color}`}>{value}</h3>
      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${growth.startsWith('+') ? 'bg-green-500/10 text-green-600 dark:text-green-500 border-green-200 dark:border-green-500/20' : 'bg-red-500/10 text-red-600 dark:text-red-500 border-red-200 dark:border-red-500/20'}`}>
        {growth}
      </span>
    </div>
  </div>
);

interface DashboardProps {
  theme: 'light' | 'dark';
}

const Dashboard: React.FC<DashboardProps> = ({ theme }) => {
  const [statsData, setStatsData] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [providerData, setProviderData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('auth_token');
      const [statsRes, chartsRes, providersRes] = await Promise.all([
        api.getStats(),
        api.getCharts(),
        fetch(`${window.location.origin}/api/analytics/by-provider`, {
          headers: { 'Authorization': `Bearer ${token}` },
        }).then(res => res.json())
      ]);
      setStatsData(statsRes.stats);
      setChartData(chartsRes.chartData);
      setProviderData(providersRes.providerBreakdown || []);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const stats = useMemo(() => {
    if (!statsData) return [];
    return [
      { label: 'Total Requests', value: statsData.totalRequests.toLocaleString(), growth: '+0%', color: 'text-blue-600 dark:text-blue-400' },
      { label: 'Balance', value: `$${statsData.balanceUsd}`, growth: statsData.balanceCents >= 0 ? '+' : '', color: statsData.balanceCents >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400' },
      { label: 'Total Cost', value: `$${statsData.totalCostUsd}`, growth: '+0%', color: 'text-purple-600 dark:text-purple-400' },
      { label: 'Total Tokens', value: (statsData.totalTokens / 1000).toFixed(1) + 'k', growth: '+0%', color: 'text-amber-600 dark:text-amber-400' },
    ];
  }, [statsData]);

  const chartColors = theme === 'dark' ? {
    grid: '#1e293b',
    text: '#475569',
    tooltipBg: '#0f172a',
    tooltipBorder: '#1e293b'
  } : {
    grid: '#e2e8f0',
    text: '#94a3b8',
    tooltipBg: '#ffffff',
    tooltipBorder: '#e2e8f0'
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Analytics</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Real-time performance metrics.</p>
        </div>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => <StatCard key={i} {...stat} />)}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">Throughput</h2>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Live Feed</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData.length > 0 ? chartData : [{ date: 'No data', tokens: 0 }]}>
                <defs>
                  <linearGradient id="usageGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                <XAxis dataKey="date" stroke={chartColors.text} fontSize={10} tickLine={false} axisLine={false} tickFormatter={v => v.split('-')[2]} />
                <YAxis stroke={chartColors.text} fontSize={10} tickLine={false} axisLine={false} tickFormatter={v => `${v/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: chartColors.tooltipBg, border: `1px solid ${chartColors.tooltipBorder}`, borderRadius: '12px', color: theme === 'dark' ? '#f8fafc' : '#0f172a' }}
                />
                <Area type="monotone" dataKey="tokens" stroke="#6366f1" fill="url(#usageGradient)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-8">Provider Split</h2>
          <div className="space-y-6">
            {providerData.length > 0 ? (
              providerData.map((p, i) => {
                const colors = ['bg-indigo-500', 'bg-purple-500', 'bg-blue-500', 'bg-green-500'];
                return (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-600 dark:text-slate-300">{p.provider}</span>
                      <span className="text-indigo-600 dark:text-indigo-400">{p.percentage}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className={`${colors[i % colors.length]} h-full rounded-full transition-all duration-1000`} style={{ width: `${p.percentage}%` }} />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-500">No usage data yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
