
import React from 'react';
import { User } from '../types';

interface ProfileProps {
  user: User;
  onLogout: () => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onLogout }) => {
  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white uppercase">User Profile</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your identity and subscription preferences.</p>
        </div>
        <button 
          onClick={onLogout}
          className="px-6 py-2.5 bg-red-500/10 text-red-600 dark:text-red-500 border border-red-200 dark:border-red-900/30 rounded-xl text-sm font-bold hover:bg-red-600 hover:text-white transition-all active:scale-95"
        >
          Logout Session
        </button>
      </div>
      
      <div className="space-y-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm">
          <div className="flex items-center gap-6 mb-8 pb-8 border-b border-slate-100 dark:border-slate-800">
            <div className="w-20 h-20 rounded-3xl bg-indigo-600 shadow-xl shadow-indigo-600/20 flex items-center justify-center text-3xl font-black text-white">
              {user.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{user.name}</h2>
              <p className="text-sm text-slate-500 mb-2">{user.email}</p>
              <div className="flex gap-2">
                <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-[10px] font-black uppercase text-slate-500 rounded border border-slate-200 dark:border-slate-700">Member since {user.joinedAt}</span>
                <span className={`px-2 py-0.5 text-[10px] font-black uppercase rounded border ${user.role === 'admin' ? 'bg-red-500/10 text-red-600 border-red-200' : 'bg-indigo-500/10 text-indigo-600 border-indigo-200'}`}>{user.role}</span>
              </div>
            </div>
          </div>

          <h2 className="text-lg font-bold mb-6 text-slate-900 dark:text-slate-100">Identity Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Full Name</label>
              <input 
                type="text" 
                defaultValue={user.name} 
                className="w-full bg-slate-50 dark:bg-black border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:border-indigo-500 outline-none transition text-slate-900 dark:text-slate-200" 
              />
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Email Address</label>
              <input 
                type="email" 
                defaultValue={user.email} 
                className="w-full bg-slate-50 dark:bg-black border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:border-indigo-500 outline-none transition text-slate-900 dark:text-slate-200" 
              />
            </div>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 md:p-8 shadow-sm">
          <h2 className="text-lg font-bold mb-6 text-slate-900 dark:text-slate-100">Subscription & Billing</h2>
          <div className="flex items-center justify-between p-6 bg-indigo-50 dark:bg-indigo-600/10 border border-indigo-100 dark:border-indigo-600/30 rounded-2xl mb-8 group transition-all hover:bg-indigo-100/50 dark:hover:bg-indigo-600/15">
            <div>
              <p className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-1">Available Balance</p>
              <h3 className="text-3xl font-black text-slate-900 dark:text-white">$452.10</h3>
            </div>
            <button className="bg-indigo-600 hover:bg-indigo-500 px-6 py-2.5 rounded-xl text-sm font-bold text-white transition shadow-lg shadow-indigo-600/20 active:scale-95">Top Up</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-black/20">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Current Plan</span>
              <span className="text-sm font-black text-slate-700 dark:text-slate-300">Enterprise Pro</span>
            </div>
            <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-black/20">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Next Payment</span>
              <span className="text-sm font-black text-slate-700 dark:text-slate-300">Dec 15, 2023</span>
            </div>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-red-100 dark:border-red-900/30 rounded-2xl p-6 md:p-8 shadow-sm">
          <h2 className="text-lg font-bold mb-2 text-red-600 dark:text-red-500">Danger Zone</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Irreversibly delete your account and all associated model usage data.</p>
          <button className="border-2 border-red-100 dark:border-red-900/30 text-red-600 dark:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 px-6 py-2.5 rounded-xl text-sm font-bold transition active:scale-95">Terminate Account</button>
        </section>
      </div>
    </div>
  );
};

export default Profile;
