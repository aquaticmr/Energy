
import React from 'react';
import { ViewType } from '../App';

interface SidebarProps {
  currentView: ViewType;
  onNavChange: (view: ViewType) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavChange }) => {
  return (
    <aside className="w-64 bg-slate-900 text-white h-screen fixed left-0 top-0 hidden lg:flex flex-col p-8 z-50">
      <div className="flex items-center gap-4 mb-14 px-2">
        <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-xl shadow-emerald-500/30 floating">
          <i className="fas fa-leaf text-white text-2xl"></i>
        </div>
        <div>
            <h1 className="text-2xl font-black tracking-tighter leading-none">EcoWatch</h1>
            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">AI Command</span>
        </div>
      </div>

      <nav className="flex-1 space-y-3">
        <button 
          onClick={() => onNavChange('dashboard')}
          className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 ${
            currentView === 'dashboard' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'text-slate-400 hover:bg-slate-800'
          }`}
        >
          <i className="fas fa-chart-line text-lg"></i>
          <span className="font-bold tracking-tight">Dashboard</span>
        </button>
        <button 
          onClick={() => onNavChange('map')}
          className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 ${
            currentView === 'map' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'text-slate-400 hover:bg-slate-800'
          }`}
        >
          <i className="fas fa-building text-lg"></i>
          <span className="font-bold tracking-tight text-left">Campus Map</span>
        </button>
        <button 
          onClick={() => onNavChange('logs')}
          className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 ${
            currentView === 'logs' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'text-slate-400 hover:bg-slate-800'
          }`}
        >
          <i className="fas fa-history text-lg"></i>
          <span className="font-bold tracking-tight text-left">Audit Center</span>
        </button>
        <button 
          onClick={() => onNavChange('report')}
          className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all duration-300 ${
            currentView === 'report' ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' : 'text-slate-400 hover:bg-slate-800'
          }`}
        >
          <i className="fas fa-file-contract text-lg"></i>
          <span className="font-bold tracking-tight text-left">Intelligence</span>
        </button>
      </nav>

      <div className="space-y-6 mt-auto">
        <div className="bg-slate-800/50 border border-slate-700/50 rounded-3xl p-5">
            <div className="flex justify-between items-center mb-3">
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Sustainability Score</p>
                <span className="text-emerald-400 font-black text-xs">A++</span>
            </div>
            <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full w-[94%] transition-all duration-1000"></div>
            </div>
            <p className="text-[9px] text-slate-500 font-bold mt-3 text-center uppercase tracking-widest">Global Rank: #4 of 120</p>
        </div>
      </div>
    </aside>
  );
};
