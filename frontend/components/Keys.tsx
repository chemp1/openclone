
import React, { useState, useCallback, useEffect } from 'react';
import { ApiKey } from '../types';
import { api } from '../services/api';

const Keys: React.FC = () => {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [selectedKey, setSelectedKey] = useState<ApiKey | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadKeys();
  }, []);

  const loadKeys = async () => {
    try {
      setLoading(true);
      const data = await api.getKeys();
      setKeys(data.keys.map((k: any) => ({
        id: k.id,
        name: k.name,
        key: k.fullKey || k.keyPrefix + '••••',
        usage: 0, // Not tracked in current schema
        limit: k.rateLimitRpm * 1000, // Convert to rough token limit
        createdAt: new Date(k.createdAt).toISOString().split('T')[0],
        status: k.enabled ? 'active' : 'inactive',
      })));
    } catch (err) {
      console.error('Failed to load keys:', err);
    } finally {
      setLoading(false);
    }
  };

  const createKey = useCallback(async () => {
    if (!newKeyName.trim()) return;
    try {
      const data = await api.createKey(newKeyName.trim(), 100);
      const newKey: ApiKey = {
        id: data.key.id,
        name: data.key.name,
        key: data.key.apiKey || data.key.fullKey, // Backend returns apiKey
        usage: 0,
        limit: 100 * 1000, // rateLimitRpm converted to tokens
        createdAt: new Date(data.key.createdAt).toISOString().split('T')[0],
        status: 'active'
      };
      setKeys(prev => [newKey, ...prev]);
      setNewKeyName('');
      setIsCreating(false);
      setSelectedKey(newKey);
    } catch (err) {
      console.error('Failed to create key:', err);
      alert('Failed to create API key. Please try again.');
    }
  }, [newKeyName]);

  const deleteKey = useCallback(async (id: string) => {
    if (confirm('Permanently revoke this API key?')) {
      try {
        await api.deleteKey(id);
        setKeys(prev => prev.filter(k => k.id !== id));
      } catch (err) {
        console.error('Failed to delete key:', err);
      }
    }
  }, []);

  const maskKey = (key: string) => {
    const parts = key.split('-');
    return parts.length >= 2 ? `${parts[0]}-${parts[1]}-••••-••••` : '••••-••••';
  };

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">API Keys</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Secure your integration endpoints with unique credentials.</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl text-sm font-bold transition shadow-lg shadow-indigo-600/20 active:scale-95"
        >
          Create New Key
        </button>
      </header>

      {isCreating && (
        <div className="p-6 bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-500/30 rounded-2xl shadow-sm animate-in slide-in-from-top-4 duration-300">
          <h3 className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-4">New Key Registration</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <input 
              autoFocus
              type="text" 
              placeholder="e.g. Mobile App Client" 
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              className="flex-1 bg-slate-50 dark:bg-black border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm focus:border-indigo-500 outline-none transition text-slate-900 dark:text-slate-200"
              onKeyDown={(e) => e.key === 'Enter' && createKey()}
            />
            <div className="flex gap-2">
              <button onClick={createKey} className="flex-1 sm:flex-none px-6 py-2 bg-indigo-600 rounded-xl text-sm font-bold text-white">Generate</button>
              <button onClick={() => setIsCreating(false)} className="flex-1 sm:flex-none px-6 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm dark:shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 text-slate-400 text-[10px] uppercase tracking-widest font-black border-b border-slate-200 dark:border-slate-800">
                <th className="px-6 py-5">Label</th>
                <th className="px-6 py-5">Key</th>
                <th className="px-6 py-5">Usage</th>
                <th className="px-6 py-5">Created</th>
                <th className="px-6 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {keys.map((key) => (
                <tr key={key.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-5 font-bold text-slate-800 dark:text-slate-200">{key.name}</td>
                  <td className="px-6 py-5 font-mono text-[11px] text-slate-400">{maskKey(key.key)}</td>
                  <td className="px-6 py-5">
                    <div className="w-32 space-y-1.5">
                      <div className="flex justify-between text-[10px] font-black uppercase">
                        <span className="text-indigo-600 dark:text-indigo-400">{Math.round(key.usage / 1000)}k</span>
                        <span className="text-slate-400">/ {key.limit / 1000}k</span>
                      </div>
                      <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${(key.usage / key.limit) * 100}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-xs text-slate-400 font-medium">{key.createdAt}</td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => setSelectedKey(key)} className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-indigo-500/10 rounded-lg transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                      </button>
                      <button onClick={() => deleteKey(key.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50/50 dark:hover:bg-red-500/10 rounded-lg transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedKey && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 dark:bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-md p-8 shadow-2xl relative">
            <h3 className="text-xl font-bold mb-1 text-slate-900 dark:text-slate-50">{selectedKey.name}</h3>
            <p className="text-sm text-slate-400 mb-8">Access Token Details</p>
            
            <div className="bg-slate-50 dark:bg-black rounded-2xl p-5 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4 mb-8">
              <code className="text-sm font-mono text-indigo-600 dark:text-indigo-400 truncate">{selectedKey.key}</code>
              <button 
                onClick={() => { navigator.clipboard.writeText(selectedKey.key); }}
                className="p-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl text-slate-400 border border-slate-200 dark:border-slate-700 transition"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
              </button>
            </div>

            <button onClick={() => setSelectedKey(null)} className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition shadow-lg shadow-indigo-600/20">Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Keys;
