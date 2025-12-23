
import React, { useState } from 'react';
import { SensorData, WastageReport } from '../types';

interface CampusMapProps {
  rooms: SensorData[];
  wastageReports: WastageReport[];
  onFix: (roomId: string, action: string) => void;
}

export const CampusMap: React.FC<CampusMapProps> = ({ rooms, wastageReports, onFix }) => {
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  const selectedRoom = rooms.find(r => r.id === selectedRoomId);
  const selectedWastage = wastageReports.find(w => w.roomId === selectedRoomId);

  return (
    <div className="space-y-10">
      <div className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm min-h-[500px] flex flex-col md:flex-row gap-12">
        {/* Map visualization */}
        <div className="flex-1 relative bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 p-8 grid grid-cols-3 gap-6">
          {rooms.map((room) => {
            const isWasting = wastageReports.some(w => w.roomId === room.id);
            return (
              <button
                key={room.id}
                onClick={() => setSelectedRoomId(room.id)}
                className={`relative aspect-square rounded-2xl border-2 transition-all duration-500 flex flex-col items-center justify-center gap-2 group ${
                  selectedRoomId === room.id ? 'ring-4 ring-indigo-500 ring-offset-4' : ''
                } ${
                  isWasting 
                  ? 'bg-rose-50 border-rose-300 animate-pulse' 
                  : room.occupancy 
                  ? 'bg-emerald-50 border-emerald-200' 
                  : 'bg-white border-slate-200'
                }`}
              >
                <div className="absolute top-2 right-2 flex gap-1">
                  {room.occupancy && <span className="w-2 h-2 rounded-full bg-emerald-500"></span>}
                  {isWasting && <i className="fas fa-exclamation-triangle text-rose-500 text-[10px]"></i>}
                </div>
                <i className={`fas ${isWasting ? 'fa-bolt text-rose-500' : 'fa-door-open text-slate-400'} text-2xl`}></i>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">{room.roomName}</span>
                
                {/* Visual indicator for power */}
                <div className="absolute bottom-2 left-2 right-2 h-1 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${isWasting ? 'bg-rose-500' : 'bg-indigo-500'}`} 
                    style={{ width: `${Math.min(100, (room.currentPowerKW / 10) * 100)}%` }}
                  />
                </div>
              </button>
            );
          })}
          
          <div className="absolute bottom-4 right-4 bg-white/80 backdrop-blur px-4 py-2 rounded-xl text-[10px] font-bold text-slate-400 flex gap-4">
             <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> Occupied</div>
             <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-rose-500"></span> Wastage Alert</div>
             <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-slate-200"></span> Idle</div>
          </div>
        </div>

        {/* Info panel */}
        <div className="w-full md:w-80 space-y-6">
          {selectedRoom ? (
            <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl animate-in fade-in slide-in-from-right-4 duration-300">
              <h3 className="text-2xl font-black mb-1">{selectedRoom.roomName}</h3>
              <p className="text-indigo-400 text-[10px] font-bold uppercase tracking-widest mb-6">Zone Telemetry Active</p>
              
              <div className="space-y-4 mb-8">
                <div className="flex justify-between items-center py-2 border-b border-slate-800">
                  <span className="text-slate-400 text-xs font-bold">Occupancy</span>
                  <span className={`text-xs font-black ${selectedRoom.occupancy ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {selectedRoom.occupancy ? 'PRESENT' : 'ABSENT'}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-800">
                  <span className="text-slate-400 text-xs font-bold">Climate</span>
                  <span className="text-xs font-black text-indigo-400 capitalize">{selectedRoom.hvacStatus}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-800">
                  <span className="text-slate-400 text-xs font-bold">Lighting</span>
                  <span className="text-xs font-black text-amber-400 capitalize">{selectedRoom.lightStatus}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-slate-400 text-xs font-bold">Total Load</span>
                  <span className="text-xl font-black">{selectedRoom.currentPowerKW.toFixed(1)} kW</span>
                </div>
              </div>

              {selectedWastage ? (
                <div className="bg-rose-500/20 border border-rose-500/30 p-4 rounded-2xl mb-6">
                  <div className="flex items-center gap-2 text-rose-400 font-bold text-xs mb-2">
                    <i className="fas fa-brain"></i> AI Reasoning
                  </div>
                  <p className="text-[11px] text-slate-300 italic">"{selectedWastage.explanation}"</p>
                  <button 
                    onClick={() => onFix(selectedRoom.id, "Emergency Shutdown")}
                    className="w-full mt-4 bg-rose-500 hover:bg-rose-600 text-white font-black text-[10px] py-3 rounded-xl transition-all"
                  >
                    RESOLVE NOW
                  </button>
                </div>
              ) : (
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl text-center">
                  <i className="fas fa-check-circle text-emerald-400 text-xl mb-2"></i>
                  <p className="text-[10px] font-bold text-emerald-400">ZONE EFFICIENT</p>
                </div>
              )}
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-200 rounded-3xl opacity-50">
              <i className="fas fa-map-marker-alt text-4xl text-slate-300 mb-4"></i>
              <p className="text-xs font-bold text-slate-400">SELECT A ZONE TO VIEW DETAILED TELEMETRY</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
