
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { MODELS } from '../constants';
import { ChatMessage } from '../types';
import { api, ApiKeyBackend } from '../services/api';

interface PlaygroundProps {
  defaultModelId?: string;
}

const Playground: React.FC<PlaygroundProps> = ({ defaultModelId }) => {
  const [selectedModel, setSelectedModel] = useState(
    MODELS.find(m => m.id === defaultModelId) || MODELS[0]
  );
  const [apiKey, setApiKey] = useState('');
  const [userKeys, setUserKeys] = useState<ApiKeyBackend[]>([]);
  const [selectedKeyId, setSelectedKeyId] = useState<string>('');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, scrollToBottom]);

  useEffect(() => {
    // Load user's API keys
    const loadKeys = async () => {
      try {
        const data = await api.getKeys();
        setUserKeys(data.keys);
        // Auto-select first key if available
        if (data.keys.length > 0 && data.keys[0].fullKey) {
          setSelectedKeyId(data.keys[0].id);
          setApiKey(data.keys[0].fullKey);
        }
      } catch (err) {
        console.error('Failed to load API keys:', err);
      }
    };
    loadKeys();
  }, []);

  const handleKeySelection = (keyId: string) => {
    setSelectedKeyId(keyId);
    if (keyId === 'manual') {
      setApiKey('');
    } else {
      const selectedKey = userKeys.find(k => k.id === keyId);
      if (selectedKey?.fullKey) {
        setApiKey(selectedKey.fullKey);
      }
    }
  };

  const handleSend = async () => {
    if (!input.trim()) {
      setError('Please enter a message');
      return;
    }

    if (isLoading) {
      return;
    }

    if (!apiKey) {
      setError('Please select or enter an API key');
      return;
    }

    const userMsg: ChatMessage = { role: 'user', content: input.trim(), timestamp: Date.now() };
    setInput('');
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(window.location.origin + '/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: selectedModel.id,
          messages: [{ role: 'user', content: userMsg.content }],
          temperature: 0.7,
          max_tokens: 2000,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = 'Request failed';
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.error?.message || errorData.error || errorMessage;
        } catch {
          errorMessage = errorText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: data.choices[0]?.message?.content || 'No response',
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error('Playground error:', err);
      setError(err.message || 'Failed to send message');
      const errorMsg: ChatMessage = {
        role: 'assistant',
        content: `❌ Error: ${err.message || 'Failed to send message'}`,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col lg:flex-row overflow-hidden bg-slate-50 dark:bg-black transition-colors">
      {/* Settings Panel */}
      <aside className="w-full lg:w-80 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-6 flex flex-col gap-8 lg:h-full overflow-y-auto z-10 shadow-sm">
        <section className="space-y-3">
          <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">API Key</label>

          {userKeys.length > 0 && (
            <select
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:ring-4 ring-indigo-500/10 outline-none transition-all appearance-none cursor-pointer text-slate-900 dark:text-slate-100 font-medium"
              value={selectedKeyId}
              onChange={(e) => handleKeySelection(e.target.value)}
            >
              {userKeys.map(key => (
                <option key={key.id} value={key.id}>
                  {key.name} ({key.keyPrefix}...)
                </option>
              ))}
              <option value="manual">Manual Entry</option>
            </select>
          )}

          {(selectedKeyId === 'manual' || userKeys.length === 0) && (
            <input
              type="password"
              placeholder="Enter your API key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:ring-4 ring-indigo-500/10 outline-none transition-all text-slate-900 dark:text-slate-100 font-mono"
            />
          )}

          {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
        </section>
        <section>
          <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 block">Model Selection</label>
          <select
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:ring-4 ring-indigo-500/10 outline-none transition-all appearance-none cursor-pointer text-slate-900 dark:text-slate-100 font-medium"
            value={selectedModel.id}
            onChange={(e) => setSelectedModel(MODELS.find(m => m.id === e.target.value) || MODELS[0])}
          >
            {MODELS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </section>

        <section className="space-y-5">
          <div className="flex justify-between items-center">
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Temperature</label>
            <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">0.7</span>
          </div>
          <input type="range" min="0" max="1" step="0.1" defaultValue="0.7" className="w-full accent-indigo-600 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer" />
          
          <div className="flex justify-between items-center pt-2">
            <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Token Limit</label>
            <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300">2048</span>
          </div>
          <input type="range" min="256" max="4096" step="256" defaultValue="2048" className="w-full accent-indigo-600 bg-slate-200 dark:bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer" />
        </section>

        <div className="mt-auto">
          <div className="bg-indigo-50 dark:bg-indigo-600/5 border border-indigo-100 dark:border-indigo-500/20 rounded-2xl p-4">
            <p className="text-[11px] text-indigo-800 dark:text-indigo-300/80 leading-relaxed font-medium">
              <span className="font-black text-indigo-600 dark:text-indigo-400 uppercase mr-1">Network:</span>
              Using optimized routing via {selectedModel.provider} gateway.
            </p>
          </div>
        </div>
      </aside>

      {/* Chat Canvas */}
      <main className="flex-1 flex flex-col relative min-h-0">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 pb-40 scroll-smooth">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto">
              <div className="w-16 h-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-center mb-6 shadow-xl dark:shadow-2xl">
                <svg className="w-8 h-8 text-indigo-600 dark:text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
              </div>
              <h3 className="text-xl font-bold tracking-tight mb-2 text-slate-900 dark:text-slate-50">Playground</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Test {selectedModel.name} and experience the unified API performance.</p>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                <div className={`group relative max-w-[85%] md:max-w-2xl px-5 py-3.5 rounded-2xl text-sm leading-relaxed font-medium ${
                  msg.role === 'user' 
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 shadow-sm'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))
          )}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-5 py-4 flex gap-1.5 items-center shadow-sm">
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></div>
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-100"></div>
                <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce delay-200"></div>
              </div>
            </div>
          )}
        </div>

        {/* Input Dock */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-slate-50 dark:from-black via-slate-50/90 dark:via-black to-transparent transition-colors z-20 pointer-events-none">
          <div className="max-w-4xl mx-auto relative pointer-events-auto">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl blur opacity-10 group-focus-within:opacity-25 transition duration-500 pointer-events-none" />
              <textarea
                value={input}
                onChange={(e) => {
                  console.log('Playground onChange fired:', e.target.value);
                  setInput(e.target.value);
                }}
                onKeyDown={(e) => {
                  console.log('Playground onKeyDown fired:', e.key);
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                onFocus={() => console.log('Playground textarea focused')}
                onClick={() => console.log('Playground textarea clicked')}
                placeholder={`Type your prompt for ${selectedModel.name}...`}
                className="relative w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl pl-5 pr-16 py-4 text-sm focus:outline-none focus:border-indigo-500/50 transition-all shadow-xl dark:shadow-2xl resize-none h-[64px] min-h-[64px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 z-10"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="absolute right-3 top-3 p-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 rounded-xl transition-all text-white shadow-lg shadow-indigo-600/20 active:scale-95 z-20"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Playground;
