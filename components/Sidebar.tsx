
import React, { memo } from 'react';
import { NavigationTab } from '../types';

interface SidebarProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  onCloseMobile?: () => void;
  isAdmin?: boolean;
}

const SidebarItem: React.FC<{ 
  item: { id: NavigationTab; label: string; icon: string; adminOnly?: boolean }; 
  active: boolean; 
  onClick: (id: NavigationTab) => void 
}> = ({ item, active, onClick }) => (
  <a
    href={`#${item.id}`}
    className={`group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 border ${
      active 
      ? 'bg-indigo-600/10 dark:bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/20 shadow-sm dark:shadow-indigo-500/5 font-bold' 
      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border-transparent font-medium'
    }`}
    onClick={(e) => { e.preventDefault(); onClick(item.id); }}
  >
    <svg className={`w-5 h-5 transition-colors ${active ? 'text-indigo-600 dark:text-indigo-400' : 'group-hover:text-slate-700 dark:group-hover:text-slate-300'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={active ? 2.5 : 2} d={item.icon} />
    </svg>
    <span className="text-sm tracking-tight">{item.label}</span>
  </a>
);

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, onCloseMobile, isAdmin }) => {
  const menuItems = [
    { id: NavigationTab.Dashboard, label: 'Overview', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
    { id: NavigationTab.Models, label: 'Model Hub', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
    { id: NavigationTab.Keys, label: 'API Keys', icon: 'M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z' },
    { id: NavigationTab.Playground, label: 'Playground', icon: 'M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
    { id: NavigationTab.Docs, label: 'Documentation', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
  ];

  const handleNav = (id: NavigationTab) => {
    setActiveTab(id);
    if (onCloseMobile) onCloseMobile();
  };

  return (
    <aside className="w-64 bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-900 flex flex-col h-full overflow-y-auto transition-colors">
      <div className="p-8">
        <div className="flex items-center gap-3 mb-10 cursor-pointer group" onClick={() => handleNav(NavigationTab.Dashboard)}>
          <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-600/30 group-hover:scale-110 transition-transform">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          </div>
          <span className="text-xl font-black tracking-tight dark:bg-clip-text dark:text-transparent dark:bg-gradient-to-br dark:from-white dark:to-slate-400 text-slate-900 uppercase">Open Hegai</span>
        </div>
        
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <SidebarItem key={item.id} item={item} active={activeTab === item.id} onClick={handleNav} />
          ))}
          {isAdmin && (
            <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-900">
              <span className="px-4 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 block">Administration</span>
              <SidebarItem 
                item={{ id: NavigationTab.Admin, label: 'Admin Suite', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' }} 
                active={activeTab === NavigationTab.Admin} 
                onClick={handleNav} 
              />
            </div>
          )}
        </nav>
      </div>
      
      <div className="mt-auto p-8 border-t border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/10">
        <button 
          onClick={() => handleNav(NavigationTab.Plans)}
          className={`w-full text-left bg-white dark:bg-slate-900 border ${activeTab === NavigationTab.Plans ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-slate-200 dark:border-slate-800'} rounded-2xl p-5 shadow-sm dark:shadow-2xl hover:border-indigo-400 dark:hover:border-indigo-600 transition-all group`}
        >
          <div className="flex justify-between items-center mb-4">
            <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest group-hover:text-indigo-500 transition-colors">Enterprise Tier</span>
            <svg className={`w-3 h-3 text-slate-400 group-hover:translate-x-0.5 transition-transform ${activeTab === NavigationTab.Plans ? 'hidden' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
            </svg>
          </div>
          <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full mb-3 overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-400 h-full rounded-full" style={{ width: '65%' }} />
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-500 font-bold leading-relaxed">
            <span className="text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">650k tokens used</span> this month.
          </p>
        </button>
      </div>
    </aside>
  );
};

export default memo(Sidebar);
