
import React from 'react';
import { SensorData } from '../types';

interface RoomCardProps {
  room: SensorData;
  isWasting: boolean;
  onAction: (roomId: string, action: string) => void;
}

export const RoomCard: React.FC<RoomCardProps> = ({ room, isWasting, onAction }) => {
  return (
    <div className={`group p-6 rounded-[2.5rem] border transition-all duration-500 relative overflow-hidden ${
      isWasting 
      ? 'bg-rose-50/80 border-rose-200 neon-glow-rose scale-[1.03] z-10' 
      : 'bg-white border-slate-100 hover:border-indigo-100 hover:shadow-2xl hover:shadow-slate-200/50'
    }`}>
      {isWasting && (
        <div className="absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 bg-rose-500/10 rounded-full blur-3xl"></div>
      )}
      
      {room.prediction && !isWasting && (
        <div className="absolute top-0 left-0 px-4 py-1.5 bg-indigo-600 text-white text-[9px] font-black uppercase tracking-widest rounded-br-2xl shadow-lg z-20 flex items-center gap-2">
          <i className="fas fa-microscope animate-bounce"></i>
          AI Prediction: Waste in {room.prediction.timeUntilWaste} min
        </div>
      )}
      
      <div className="flex justify-between items-start mb-8 pt-4">
        <div>
          <h3 className="font-extrabold text-slate-900 text-xl tracking-tight">{room.roomName}</h3>
          <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mt-0.5">ZONE ID: {room.id}</p>
        </div>
        <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.15em] flex items-center gap-2 ${
          room.occupancy 
          ? 'bg-emerald-500/10 text-emerald-600' 
          : 'bg-slate-100 text-slate-400'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${room.occupancy ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
          {room.occupancy ? 'Occupied' : 'Vacant'}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="space-y-1">
          <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">System: Light</p>
          <div className="flex items-center gap-3">
             <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
               room.lightStatus === 'on' ? 'bg-amber-100 text-amber-600 neon-glow-emerald' : 'bg-slate-100 text-slate-300'
             }`}>
               <i className={`fas fa-lightbulb ${room.lightStatus === 'on' ? 'animate-pulse' : ''}`}></i>
             </div>
             <span className="text-sm font-bold text-slate-700 capitalize">{room.lightStatus}</span>
          </div>
        </div>
        <div className="space-y-1">
          <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase">System: Climate</p>
          <div className="flex items-center gap-3">
             <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
               room.hvacStatus !== 'off' ? 'bg-blue-100 text-blue-600 neon-glow-indigo' : 'bg-slate-100 text-slate-300'
             }`}>
               <i className={`fas fa-fan ${room.hvacStatus !== 'off' ? 'animate-spin' : ''}`}></i>
             </div>
             <span className="text-sm font-bold text-slate-700 capitalize">{room.hvacStatus}</span>
          </div>
        </div>
      </div>

      <div className="flex items-end justify-between pt-6 border-t border-slate-100">
        <div>
          <p className="text-[10px] font-bold text-slate-400 tracking-widest uppercase mb-1">Live Power Load</p>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-black text-slate-900 tracking-tighter">{room.currentPowerKW.toFixed(1)}</span>
            <span className="text-slate-400 font-bold text-xs">kW</span>
          </div>
        </div>
        
        {isWasting ? (
          <button 
            onClick={() => onAction(room.id, "Power Down Cycle")}
            className="bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black px-5 py-3 rounded-2xl shadow-lg shadow-rose-200 transition-all active:scale-95 flex items-center gap-2"
          >
            <i className="fas fa-power-off"></i>
            EXECUTE FIX
          </button>
        ) : room.prediction && room.prediction.likelihood > 70 ? (
          <button 
            onClick={() => onAction(room.id, "Pre-emptive Power Down")}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-black px-5 py-3 rounded-2xl shadow-lg transition-all active:scale-95 flex items-center gap-2"
          >
            <i className="fas fa-clock"></i>
            PRE-EMPTIVE FIX
          </button>
        ) : (
          <div className="text-[10px] font-bold text-emerald-600 flex items-center gap-1.5 bg-emerald-50 px-3 py-2 rounded-xl">
            <i className="fas fa-check"></i>
            SECURE
          </div>
        )}
      </div>
    </div>
  );
};
