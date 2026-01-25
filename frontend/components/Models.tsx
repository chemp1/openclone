
import React, { useState, useMemo } from 'react';
import { MODELS } from '../constants';
import { Model } from '../types';

interface ModelsProps {
  onViewModel?: (model: Model) => void;
}

const Models: React.FC<ModelsProps> = ({ onViewModel }) => {
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);

  const providers = useMemo(() => {
    const uniqueProviders = Array.from(new Set(MODELS.map(m => m.provider)));
    return uniqueProviders.sort();
  }, []);

  const filteredModels = useMemo(() => {
    if (!selectedProvider) return MODELS;
    return MODELS.filter(m => m.provider === selectedProvider);
  }, [selectedProvider]);

  return (
    <div className="p-6 lg:p-8 animate-in fade-in duration-500">
      <div className="flex flex-col lg:flex-row justify-between lg:items-center mb-8 gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">Model Hub</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Discover and evaluate state-of-the-art AI models.</p>
        </div>
        <div className="flex flex-wrap bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1 gap-1 shadow-sm">
          <button 
            onClick={() => setSelectedProvider(null)}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              selectedProvider === null 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                : 'text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400'
            }`}
          >
            All
          </button>
          {providers.map(provider => (
            <button
              key={provider}
              onClick={() => setSelectedProvider(provider)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                selectedProvider === provider 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                  : 'text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400'
              }`}
            >
              {provider}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredModels.map((model) => (
          <div key={model.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-indigo-500/50 transition-all group flex flex-col shadow-sm hover:shadow-xl hover:shadow-indigo-500/5">
            <div className="p-6 flex-1">
              <div className="flex justify-between items-start mb-4">
                <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-[10px] font-black text-slate-500 dark:text-slate-400 rounded uppercase tracking-widest border border-slate-200 dark:border-slate-700">
                  {model.provider}
                </span>
                <span className={`text-[10px] font-black px-2 py-0.5 rounded border uppercase tracking-tighter ${
                  model.latency === 'Low' ? 'bg-green-500/10 text-green-600 dark:text-green-500 border-green-200 dark:border-green-500/20' : 'bg-amber-500/10 text-amber-600 dark:text-amber-500 border-amber-200 dark:border-amber-500/20'
                }`}>
                  {model.latency}
                </span>
              </div>
              <h3 className="text-xl font-bold mb-2 text-slate-900 dark:text-slate-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">{model.name}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-6 leading-relaxed line-clamp-2">
                {model.description}
              </p>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 dark:bg-black/30 p-3 rounded-xl border border-slate-100 dark:border-slate-800/50 text-center">
                  <p className="text-[9px] text-slate-400 font-black uppercase mb-1">Input/1k</p>
                  <p className="text-sm font-mono font-bold text-slate-700 dark:text-slate-300">${model.costPer1kInput.toFixed(4)}</p>
                </div>
                <div className="bg-slate-50 dark:bg-black/30 p-3 rounded-xl border border-slate-100 dark:border-slate-800/50 text-center">
                  <p className="text-[9px] text-slate-400 font-black uppercase mb-1">Output/1k</p>
                  <p className="text-sm font-mono font-bold text-slate-700 dark:text-slate-300">${model.costPer1kOutput.toFixed(4)}</p>
                </div>
              </div>
            </div>
            
            <div className="px-6 py-4 bg-slate-50/50 dark:bg-slate-800/30 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-bold uppercase tracking-tight">{model.contextLength / 1000}k Context</span>
              <button 
                onClick={() => onViewModel?.(model)}
                className="text-xs font-black text-indigo-600 dark:text-indigo-400 hover:underline uppercase tracking-widest"
              >
                Inspect Specs
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Models;
