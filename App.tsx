
import React, { useState, useEffect, useCallback } from 'react';
import { NavigationTab, Model, User } from './types';
import { MODELS } from './constants';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Models from './components/Models';
import Keys from './components/Keys';
import Playground from './components/Playground';
import Profile from './components/Profile';
import ModelDetail from './components/ModelDetail';
import Plans from './components/Plans';
import Auth from './components/Auth';
import AdminPanel from './components/AdminPanel';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [activeTab, setActiveTab] = useState<NavigationTab>(NavigationTab.Dashboard);
  const [selectedModelId, setSelectedModelId] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') as 'light' | 'dark' || 'dark';
    }
    return 'dark';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const syncStateWithHash = useCallback(() => {
    const hash = window.location.hash.substring(1);
    
    if (!hash || hash === 'dashboard') {
      setActiveTab(NavigationTab.Dashboard);
      setSelectedModelId(null);
    } else if (hash.startsWith('model/')) {
      const modelId = hash.split('/')[1];
      setSelectedModelId(modelId);
      setActiveTab(NavigationTab.ModelDetail);
    } else {
      const tab = hash as NavigationTab;
      if (Object.values(NavigationTab).includes(tab)) {
        setActiveTab(tab);
        setSelectedModelId(null);
      } else {
        setActiveTab(NavigationTab.Dashboard);
        setSelectedModelId(null);
      }
    }
    window.scrollTo(0, 0);
  }, []);

  const navigateTo = useCallback((tab: NavigationTab, params?: string) => {
    const newHash = params ? `${tab}/${params}` : tab;
    if (window.location.hash !== `#${newHash}`) {
      window.location.hash = newHash;
    }
    setIsMobileMenuOpen(false);
  }, []);

  useEffect(() => {
    window.addEventListener('hashchange', syncStateWithHash);
    syncStateWithHash();
    return () => window.removeEventListener('hashchange', syncStateWithHash);
  }, [syncStateWithHash]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('user', JSON.stringify(user));
    navigateTo(NavigationTab.Dashboard);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('user');
    window.location.hash = '';
  };

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  const selectedModel = selectedModelId ? MODELS.find(m => m.id === selectedModelId) : null;

  const renderContent = () => {
    return (
      <div className="animate-in fade-in duration-300 ease-out">
        {(() => {
          switch (activeTab) {
            case NavigationTab.Dashboard: return <Dashboard theme={theme} />;
            case NavigationTab.Models: return <Models onViewModel={(model) => navigateTo(NavigationTab.ModelDetail, model.id)} />;
            case NavigationTab.Keys: return <Keys />;
            case NavigationTab.Playground: return <Playground defaultModelId={selectedModelId || undefined} />;
            case NavigationTab.Profile: return <Profile user={currentUser} onLogout={handleLogout} />;
            case NavigationTab.Plans: return <Plans />;
            case NavigationTab.Admin: return currentUser.role === 'admin' ? <AdminPanel /> : <Dashboard theme={theme} />;
            case NavigationTab.ModelDetail:
              return selectedModel ? (
                <ModelDetail 
                  model={selectedModel} 
                  onBack={() => navigateTo(NavigationTab.Models)} 
                  onTryPlayground={() => navigateTo(NavigationTab.Playground)}
                />
              ) : <Models onViewModel={(model) => navigateTo(NavigationTab.ModelDetail, model.id)} />;
            case NavigationTab.Docs:
              return (
                <div className="p-8">
                  <h1 className="text-3xl font-bold mb-6">Documentation</h1>
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 max-w-4xl shadow-sm">
                    <h2 className="text-xl font-bold mb-4 text-indigo-600 dark:text-indigo-400">Quick Start</h2>
                    <p className="text-slate-600 dark:text-slate-400 mb-6">Integrate multi-LLM routing into your app in minutes.</p>
                    <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-2">REST Endpoint</h3>
                    <pre className="bg-slate-50 dark:bg-black p-4 rounded-xl text-sm overflow-x-auto mb-6 border border-slate-200 dark:border-slate-800 font-mono">
                      <code>https://api.openhegai.com/v1/chat/completions</code>
                    </pre>
                  </div>
                </div>
              );
            default: return <Dashboard theme={theme} />;
          }
        })()}
      </div>
    );
  };

  return (
    <div className={`flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 overflow-hidden relative font-sans transition-colors duration-300`}>
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black/40 dark:bg-black/60 z-40 md:hidden backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      <div className={`fixed inset-y-0 left-0 z-50 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition-transform duration-300 ease-in-out`}>
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={navigateTo} 
          onCloseMobile={() => setIsMobileMenuOpen(false)} 
          isAdmin={currentUser.role === 'admin'} 
        />
      </div>

      <main className="flex-1 overflow-y-auto w-full relative">
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 h-16 flex items-center px-4 md:px-8 justify-between transition-colors">
          <div className="flex items-center space-x-4">
            <button onClick={() => setIsMobileMenuOpen(true)} className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg md:hidden">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" /></svg>
            </button>
            <div className="flex items-center space-x-2">
              <span className="text-slate-500 dark:text-slate-400 font-medium capitalize">{activeTab === NavigationTab.ModelDetail ? (selectedModel?.name || 'Details') : activeTab}</span>
              {currentUser.role === 'admin' && (
                <span className="hidden xs:block text-[10px] bg-red-500/10 text-red-600 dark:text-red-400 px-2 py-0.5 rounded border border-red-200 dark:border-red-500/30 font-bold uppercase tracking-widest">Admin</span>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button 
              onClick={toggleTheme}
              className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all active:scale-90"
              title="Toggle Theme"
            >
              {theme === 'dark' ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
              )}
            </button>
            <button onClick={() => navigateTo(NavigationTab.Profile)} className="flex items-center gap-3 p-1 pl-3 pr-2 bg-slate-100 dark:bg-slate-800 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300 hidden sm:block">{currentUser.name.split(' ')[0]}</span>
              <div className="w-7 h-7 rounded-full bg-indigo-600 shadow-lg shadow-indigo-600/20 border-2 border-white dark:border-slate-800" />
            </button>
          </div>
        </header>
        <div className="max-w-7xl mx-auto w-full">{renderContent()}</div>
      </main>
    </div>
  );
};

export default App;
