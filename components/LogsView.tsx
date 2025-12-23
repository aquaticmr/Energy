
import React from 'react';
import { RemediationLog, WastageReport } from '../types';

interface LogsViewProps {
  logs: RemediationLog[];
  activeWastage: WastageReport[];
  onFix: (roomId: string, action: string) => void;
}

export const LogsView: React.FC<LogsViewProps> = ({ logs, activeWastage, onFix }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-in fade-in duration-500">
      {/* Active Alerts Table */}
      <section className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-3">
            <i className="fas fa-bell text-rose-500"></i>
            Current Leaks & Alerts
          </h2>
          <span className="bg-rose-100 text-rose-600 text-[10px] font-black px-3 py-1 rounded-full">
            {activeWastage.length} CRITICAL
          </span>
        </div>

        <div className="space-y-4">
          {activeWastage.length === 0 ? (
            <div className="py-20 text-center text-slate-300">
               <i className="fas fa-shield-heart text-4xl mb-4 opacity-20"></i>
               <p className="text-sm font-bold">All systems green. No active wastage detected.</p>
            </div>
          ) : (
            activeWastage.map((alert, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-100 p-6 rounded-3xl hover:border-rose-100 transition-all">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-rose-500 text-white rounded-xl flex items-center justify-center font-black">!</div>
                    <div>
                      <h4 className="font-bold text-slate-900">{alert.roomName}</h4>
                      <p className="text-[10px] text-slate-400 font-bold tracking-widest uppercase">Wastage Estimate: {alert.estimatedSaving} kW/h</p>
                    </div>
                  </div>
                  <span className="text-[10px] px-2 py-1 bg-rose-500 text-white rounded-lg font-black uppercase tracking-tighter">HIGH</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed italic border-l-2 border-rose-200 pl-4 my-4">"{alert.explanation}"</p>
                <button 
                  onClick={() => onFix(alert.roomId, alert.suggestedAction)}
                  className="w-full bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black py-3 rounded-2xl shadow-lg shadow-rose-100 transition-all"
                >
                  TRIGGER AUTO-CORRECTION CYCLE
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Historical Logs */}
      <section className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm flex flex-col">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-3">
            <i className="fas fa-history text-indigo-500"></i>
            Remediation History
          </h2>
        </div>

        <div className="flex-1 space-y-8 overflow-y-auto max-h-[700px] pr-4 custom-scrollbar">
          {logs.length === 0 ? (
            <div className="py-20 text-center text-slate-300">
               <i className="fas fa-folder-open text-4xl mb-4 opacity-20"></i>
               <p className="text-sm font-bold">Historical logs will appear here after corrective actions.</p>
            </div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="relative pl-10 border-l-2 border-slate-50 pb-8">
                <div className="absolute left-[-11px] top-0 w-5 h-5 rounded-xl bg-indigo-600 border-4 border-white shadow-sm flex items-center justify-center">
                   <i className="fas fa-check text-[8px] text-white"></i>
                </div>
                <div className="flex justify-between items-start mb-2">
                   <p className="text-sm font-black text-slate-900">{log.roomName}</p>
                   <p className="text-[10px] font-bold text-slate-400">{new Date(log.timestamp).toLocaleDateString()} • {new Date(log.timestamp).toLocaleTimeString()}</p>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-5 rounded-3xl">
                   <div className="flex items-center gap-2 mb-3">
                      <span className="px-2 py-0.5 bg-indigo-100 text-indigo-600 rounded-md text-[9px] font-black uppercase tracking-widest">ACTION</span>
                      <span className="text-[11px] font-bold text-slate-700">{log.action}</span>
                   </div>
                   <div className="space-y-1">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">AI Justification</p>
                      <p className="text-xs text-slate-500 leading-relaxed font-medium italic">"{log.aiJustification}"</p>
                   </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
