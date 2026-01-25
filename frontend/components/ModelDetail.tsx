
import React from 'react';
import { Model } from '../types';

interface ModelDetailProps {
  model: Model;
  onBack: () => void;
  onTryPlayground: () => void;
  onNavigateToDocs?: () => void;
}

const ModelDetail: React.FC<ModelDetailProps> = ({ model, onBack, onTryPlayground, onNavigateToDocs }) => {
  return (
    <div className="p-4 md:p-8 animate-in fade-in slide-in-from-right-4 duration-500">
      <button 
        onClick={onBack}
        className="flex items-center space-x-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-white transition-colors mb-8 group"
      >
        <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        <span className="font-bold text-sm uppercase tracking-widest">Back to Catalog</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Hero Info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 md:p-12 relative overflow-hidden shadow-sm dark:shadow-2xl">
             {/* Background Glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 dark:bg-indigo-600/10 blur-[100px] -mr-32 -mt-32"></div>
            
            <div className="relative z-10">
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-black rounded-full border border-indigo-100 dark:border-indigo-600/20 uppercase tracking-widest">
                  {model.provider}
                </span>
                <span className={`px-3 py-1 text-[10px] font-black rounded-full border uppercase tracking-widest ${
                    model.latency === 'Low' ? 'bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-500 border-green-100 dark:border-green-500/20' : 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-500 border-amber-100 dark:border-amber-500/20'
                }`}>
                  {model.latency} Latency
                </span>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-black mb-6 tracking-tight text-slate-900 dark:text-white">{model.name}</h1>
              <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed mb-8 max-w-2xl">
                {model.description}
              </p>

              <div className="flex flex-wrap gap-4">
                <button 
                  onClick={onTryPlayground}
                  className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/25 flex items-center space-x-2 active:scale-95"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Launch Playground</span>
                </button>
                <button
                  onClick={onNavigateToDocs}
                  className="px-8 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white rounded-xl font-bold transition-all active:scale-95"
                >
                  Documentation
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
              <h2 className="text-sm font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-6 flex items-center space-x-2">
                <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Architecture</span>
              </h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase">Context Length</span>
                  <span className="font-mono text-sm font-bold text-slate-900 dark:text-slate-200">{model.contextLength.toLocaleString()} tokens</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase">Provider</span>
                  <span className="text-slate-900 dark:text-slate-200 font-bold">{model.provider}</span>
                </div>
                <div className="flex justify-between items-center py-3">
                  <span className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase">Modality</span>
                  <span className="text-slate-900 dark:text-slate-200 font-bold">Text / Vision</span>
                </div>
              </div>
            </section>

            <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-sm">
              <h2 className="text-sm font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-6 flex items-center space-x-2">
                <svg className="w-4 h-4 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Pricing</span>
              </h2>
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase">Input</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-black text-sm">${model.costPer1kInput.toFixed(4)} / 1k</span>
                  </div>
                  <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: '40%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase">Output</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-black text-sm">${model.costPer1kOutput.toFixed(4)} / 1k</span>
                  </div>
                  <div className="h-1 w-full bg-slate-100 dark:bg-slate-800 rounded-full">
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: '60%' }}></div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <div className="bg-indigo-50 dark:bg-indigo-600/5 border border-indigo-100 dark:border-indigo-600/20 rounded-3xl p-6 shadow-sm">
            <h3 className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-4">Router Advantage</h3>
            <ul className="space-y-4">
              {[
                "Automatic provider fallback",
                "Optimized edge latency",
                "Global load balancing",
                "Consolidated billing"
              ].map((fact, i) => (
                <li key={i} className="flex items-center space-x-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <div className="w-5 h-5 bg-indigo-600 text-white rounded-full flex items-center justify-center shrink-0">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm">
            <h3 className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">Availability</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">Tier 1 Status</span>
                <span className="text-[10px] font-black text-green-600 dark:text-green-500 uppercase">Operational</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">Rate Limit</span>
                <span className="text-xs font-bold text-slate-900 dark:text-slate-200">5,000 RPM</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelDetail;
