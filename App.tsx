
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { RoomCard } from './components/RoomCard';
import { CampusMap } from './components/CampusMap';
import { LogsView } from './components/LogsView';
import { SensorData, WastageReport, RemediationLog, BuildingReport } from './types';
import { analyzeWastage, getAutoRemediationJustification, predictFutureWastage, generateRootCauseReport } from './services/geminiService';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

const INITIAL_ROOMS: SensorData[] = [
  { id: 'R1', roomName: 'Executive Suite', occupancy: true, lightStatus: 'on', hvacStatus: 'on', currentPowerKW: 4.8, lastOccupied: new Date().toISOString(), temperature: 21.5 },
  { id: 'R2', roomName: 'Finance Wing', occupancy: false, lightStatus: 'on', hvacStatus: 'on', currentPowerKW: 7.2, lastOccupied: new Date(Date.now() - 1800000).toISOString(), temperature: 23.8 },
  { id: 'R3', roomName: 'Cafeteria', occupancy: false, lightStatus: 'off', hvacStatus: 'eco', currentPowerKW: 0.9, lastOccupied: new Date(Date.now() - 7200000).toISOString(), temperature: 19.5 },
  { id: 'R4', roomName: 'Innovation Lab', occupancy: true, lightStatus: 'on', hvacStatus: 'on', currentPowerKW: 9.1, lastOccupied: new Date().toISOString(), temperature: 20.8 },
  { id: 'R5', roomName: 'Archives', occupancy: false, lightStatus: 'on', hvacStatus: 'on', currentPowerKW: 5.5, lastOccupied: new Date(Date.now() - 86400000).toISOString(), temperature: 24.2 },
  { id: 'R6', roomName: 'Social Hub', occupancy: true, lightStatus: 'on', hvacStatus: 'on', currentPowerKW: 3.4, lastOccupied: new Date().toISOString(), temperature: 22.1 },
];

const MOCK_CHART_DATA = [
  { time: '00:00', usage: 4.2 },
  { time: '04:00', usage: 3.8 },
  { time: '08:00', usage: 15.6 },
  { time: '12:00', usage: 28.4 },
  { time: '16:00', usage: 31.2 },
  { time: '20:00', usage: 12.5 },
];

const MOCK_SAVINGS_TREND = [
  { day: 'Mon', co2: 12.4 },
  { day: 'Tue', co2: 15.8 },
  { day: 'Wed', co2: 11.2 },
  { day: 'Thu', co2: 18.5 },
  { day: 'Fri', co2: 22.1 },
  { day: 'Sat', co2: 9.4 },
  { day: 'Sun', co2: 7.2 },
];

export type ViewType = 'dashboard' | 'map' | 'logs' | 'report';

const App: React.FC = () => {
  const [rooms, setRooms] = useState<SensorData[]>(INITIAL_ROOMS);
  const [wastageReports, setWastageReports] = useState<WastageReport[]>([]);
  const [logs, setLogs] = useState<RemediationLog[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());
  const [activeReport, setActiveReport] = useState<BuildingReport | null>(null);
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);

  // Add Room Form State
  const [newRoom, setNewRoom] = useState({
    name: '',
    power: 0,
    temp: 22,
    occupancy: false
  });

  // Simulation: Dynamic environment
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString());
      setRooms(prev => prev.map(r => ({
        ...r,
        currentPowerKW: r.lightStatus === 'on' ? Math.max(0.1, r.currentPowerKW + (Math.random() * 0.4 - 0.2)) : 0.1,
        occupancy: Math.random() > 0.99 ? !r.occupancy : r.occupancy
      })));
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // AI Prediction Engine
  useEffect(() => {
    const runPredictions = async () => {
      const updatedRooms = await Promise.all(rooms.map(async (r) => {
        if (!r.occupancy && r.lightStatus === 'off' && Math.random() > 0.6) {
          const pred = await predictFutureWastage(r);
          return { ...r, prediction: pred };
        }
        return r;
      }));
      setRooms(updatedRooms);
    };
    const interval = setInterval(runPredictions, 20000);
    return () => clearInterval(interval);
  }, [rooms.length]);

  const runAnalysis = useCallback(async () => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    try {
      const reports = await analyzeWastage(rooms);
      setWastageReports(reports);
    } catch (e) {
      console.error("AI Analysis failed", e);
    } finally {
      setIsAnalyzing(false);
    }
  }, [rooms, isAnalyzing]);

  useEffect(() => {
    const startTimeout = setTimeout(runAnalysis, 1500);
    return () => clearTimeout(startTimeout);
  }, []);

  const handleGenerateReport = async () => {
    setIsAnalyzing(true);
    const report = await generateRootCauseReport(logs, wastageReports);
    setActiveReport(report);
    setCurrentView('report');
    setIsAnalyzing(false);
  };

  const carbonSaved = useMemo(() => (logs.length * 0.45) + (wastageReports.reduce((s, w) => s + (w.co2Impact || 0), 0)), [logs, wastageReports]);

  const exportPDF = async () => {
    if (!activeReport) return;
    // @ts-ignore
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Professional Header
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text("ECOWATCH AI", 20, 25);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Sustainability & Energy Efficiency Intelligence", 20, 32);
    
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(18);
    doc.text("Quarterly Sustainability Report", 20, 55);
    doc.setFontSize(10);
    doc.text(`Report ID: EW-${Date.now().toString().slice(-6)}`, 20, 62);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 67);
    
    doc.setDrawColor(226, 232, 240);
    doc.line(20, 75, 190, 75);

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("AI Executive Summary", 20, 85);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    const splitSummary = doc.splitTextToSize(activeReport.summary, 170);
    doc.text(splitSummary, 20, 92);
    
    const startY = 120;
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(20, startY, 170, 30, 3, 3, 'F');
    doc.setTextColor(16, 185, 129);
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text(`${carbonSaved.toFixed(2)} kg CO2`, 30, startY + 15);
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(9);
    doc.text("TOTAL CARBON OFFSET", 30, startY + 22);
    
    doc.setTextColor(99, 102, 241);
    doc.setFontSize(16);
    doc.text(`${(carbonSaved/0.5).toFixed(0)} Units`, 110, startY + 15);
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(9);
    doc.text("EQUIVALENT TREES PLANTED", 110, startY + 22);

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Root Cause Analysis", 20, 165);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    activeReport.rootCauses.forEach((cause, i) => {
        doc.text(`• ${cause}`, 25, 172 + (i * 8));
    });

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("AI-Driven Recommendations", 20, 210);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    activeReport.recommendations.forEach((rec, i) => {
        doc.text(`> ${rec}`, 25, 217 + (i * 8));
    });

    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text("This report is auto-generated by EcoWatch AI based on real-time building telemetry.", 20, 285);
    doc.text("EcoWatch AI - Confidential", 160, 285);

    doc.save(`EcoWatch_Sustainability_Report_${Date.now()}.pdf`);
  };

  const handleAddRoom = () => {
    if (!newRoom.name) return;
    const room: SensorData = {
      id: `R${rooms.length + 1}`,
      roomName: newRoom.name,
      occupancy: newRoom.occupancy,
      lightStatus: newRoom.occupancy ? 'on' : 'off',
      hvacStatus: newRoom.occupancy ? 'on' : 'eco',
      currentPowerKW: newRoom.power,
      temperature: newRoom.temp,
      lastOccupied: new Date().toISOString()
    };
    setRooms([...rooms, room]);
    setShowAddRoomModal(false);
    setNewRoom({ name: '', power: 0, temp: 22, occupancy: false });
  };

  const handleFix = async (roomId: string, actionName: string) => {
    const room = rooms.find(r => r.id === roomId);
    if (!room) return;

    setRooms(prev => prev.map(r => 
      r.id === roomId ? { ...r, lightStatus: 'off', hvacStatus: 'eco', currentPowerKW: 0.1 } : r
    ));

    setWastageReports(prev => prev.filter(w => w.roomId !== roomId));

    try {
      const justification = await getAutoRemediationJustification(room, actionName);
      const newLog: RemediationLog = {
        id: Date.now().toString(),
        timestamp: new Date().toISOString(),
        roomName: room.roomName,
        action: actionName,
        reason: "Active Inactivity Mitigation",
        aiJustification: justification
      };
      setLogs(prev => [newLog, ...prev]);
    } catch (e) {
      console.error("Log failed", e);
    }
  };

  const totalLoad = useMemo(() => rooms.reduce((sum, r) => sum + r.currentPowerKW, 0), [rooms]);
  const detectedSaving = useMemo(() => wastageReports.reduce((sum, w) => sum + w.estimatedSaving, 0), [wastageReports]);

  const renderContent = () => {
    switch(currentView) {
      case 'map':
        return <CampusMap rooms={rooms} wastageReports={wastageReports} onFix={handleFix} />;
      case 'logs':
        return <LogsView logs={logs} activeWastage={wastageReports} onFix={handleFix} />;
      case 'report':
        return activeReport ? (
          <div className="max-w-5xl mx-auto stagger-in">
            <div className="bg-white p-12 rounded-[3.5rem] border border-slate-200 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-500 via-indigo-500 to-rose-500"></div>
              
              <div className="flex justify-between items-start mb-12">
                <div>
                  <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Sustainability Intelligence</h2>
                  <p className="text-slate-500 font-bold mt-2 uppercase tracking-widest text-xs">Deep Root-Cause Analysis Report</p>
                </div>
                <div className="flex gap-4">
                    <button onClick={exportPDF} className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-2xl font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-100">
                        <i className="fas fa-file-pdf"></i> Download PDF
                    </button>
                    <button onClick={() => setCurrentView('dashboard')} className="p-3 bg-slate-100 text-slate-400 rounded-full hover:bg-slate-200"><i className="fas fa-times"></i></button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-10">
                  <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100">
                    <h4 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <i className="fas fa-brain"></i> AI Executive Summary
                    </h4>
                    <p className="text-lg text-slate-700 leading-relaxed font-medium">{activeReport.summary}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="p-8 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm">
                      <h4 className="text-xs font-black text-rose-500 uppercase tracking-widest mb-6">Identified Root Causes</h4>
                      <ul className="space-y-4">
                        {activeReport.rootCauses.map((c, i) => (
                          <li key={i} className="flex gap-4 text-sm text-slate-600 items-start">
                            <div className="w-6 h-6 rounded-full bg-rose-50 text-rose-500 flex-shrink-0 flex items-center justify-center font-bold text-[10px]">{i+1}</div>
                            {c}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-8 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm">
                      <h4 className="text-xs font-black text-emerald-500 uppercase tracking-widest mb-6">Next-Step Recommendations</h4>
                      <ul className="space-y-4">
                        {activeReport.recommendations.map((r, i) => (
                          <li key={i} className="flex gap-4 text-sm text-slate-600 items-start">
                            <i className="fas fa-check-circle text-emerald-500 mt-1"></i>
                            {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                    <div className="p-8 bg-emerald-600 text-white rounded-[2.5rem] shadow-xl relative overflow-hidden floating">
                        <div className="absolute top-0 right-0 p-4 opacity-10"><i className="fas fa-cloud text-7xl"></i></div>
                        <p className="text-xs font-bold uppercase tracking-widest mb-2 opacity-80">Carbon Offset Logic</p>
                        <p className="text-5xl font-black mb-1">{carbonSaved.toFixed(1)}</p>
                        <p className="text-sm font-bold opacity-80 uppercase">Kilograms Saved</p>
                        <div className="mt-8 pt-8 border-t border-emerald-500/30">
                            <p className="text-xs leading-relaxed opacity-90">Your smart automated corrections have reduced building footprint by <span className="font-black text-emerald-200">12%</span> this quarter.</p>
                        </div>
                    </div>
                </div>
              </div>
            </div>
          </div>
        ) : null;
      default:
        return (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-10 stagger-in">
            <div className="xl:col-span-2 space-y-12">
              <section>
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                    <i className="fas fa-microchip text-indigo-600"></i>
                    Zone Health Monitoring
                  </h2>
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setShowAddRoomModal(true)}
                      className="text-[10px] font-black text-emerald-600 hover:text-white hover:bg-emerald-600 border border-emerald-200 px-5 py-2.5 rounded-2xl transition-all uppercase tracking-widest flex items-center gap-2"
                    >
                        <i className="fas fa-plus"></i> Add Zone
                    </button>
                    <button onClick={handleGenerateReport} className="text-[10px] font-black text-indigo-600 hover:text-white hover:bg-indigo-600 border border-indigo-200 px-5 py-2.5 rounded-2xl transition-all uppercase tracking-widest flex items-center gap-2">
                        <i className="fas fa-file-signature"></i> Intelligence Report
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {rooms.map(room => (
                    <RoomCard 
                      key={room.id} 
                      room={room} 
                      isWasting={wastageReports.some(w => w.roomId === room.id)}
                      onAction={handleFix}
                    />
                  ))}
                </div>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <section className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm relative overflow-hidden">
                  <div className="scanline"></div>
                  <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-3">
                    <i className="fas fa-wave-square text-indigo-500"></i>
                    Consumption Fidelity (24h)
                  </h2>
                  <div className="h-[450px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={MOCK_CHART_DATA}>
                        <defs>
                          <linearGradient id="usageGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                        <Tooltip contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)', padding: '15px'}} />
                        <Area type="monotone" dataKey="usage" stroke="#4f46e5" strokeWidth={4} fill="url(#usageGradient)" dot={{ r: 4, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </section>

                <section className="bg-white p-8 rounded-[3rem] border border-slate-200 shadow-sm relative overflow-hidden">
                  <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-3">
                    <i className="fas fa-leaf text-emerald-500"></i>
                    Weekly Sustainability Impact
                  </h2>
                  <div className="h-[450px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={MOCK_SAVINGS_TREND}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                        <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)', padding: '15px'}} />
                        <Bar dataKey="co2" radius={[10, 10, 0, 0]}>
                          {MOCK_SAVINGS_TREND.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#10b981' : '#6366f1'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </section>
              </div>
            </div>

            <div className="space-y-10">
              <section className="bg-slate-900 text-white rounded-[3rem] p-10 shadow-2xl relative overflow-hidden neon-border-indigo">
                 <div className="absolute top-0 right-0 p-8 opacity-5"><i className="fas fa-brain text-9xl"></i></div>
                 <h3 className="text-2xl font-black mb-8 flex items-center gap-3">
                   <i className="fas fa-sparkles text-indigo-400"></i>
                   AI Observations
                 </h3>
                 <div className="space-y-6">
                   {isAnalyzing ? (
                     <div className="py-20 flex flex-col items-center justify-center text-slate-500 gap-5">
                       <div className="w-14 h-14 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
                       <p className="text-xs font-black tracking-widest uppercase animate-pulse">Deep Neural Scan...</p>
                     </div>
                   ) : wastageReports.length === 0 ? (
                     <div className="py-12 text-center bg-indigo-500/10 rounded-[2rem] border border-indigo-500/20 px-8">
                       <i className="fas fa-award text-5xl text-emerald-400 mb-6 neon-text-emerald"></i>
                       <p className="text-xl font-black mb-2">Maximum Efficiency</p>
                       <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">No active leakage detected</p>
                     </div>
                   ) : (
                     wastageReports.slice(0, 3).map((report, idx) => (
                       <div key={idx} className="bg-slate-800/80 border border-slate-700/50 p-6 rounded-[2rem] hover:bg-slate-800 transition-all group">
                         <div className="flex justify-between items-center mb-4">
                           <span className="font-black text-indigo-400 text-lg tracking-tighter">{report.roomName}</span>
                           <i className="fas fa-chevron-right text-slate-600 group-hover:text-indigo-400 transition-colors"></i>
                         </div>
                         <p className="text-sm text-slate-400 leading-relaxed italic font-medium">"{report.explanation}"</p>
                       </div>
                     ))
                   )}
                 </div>
              </section>

              <section className="bg-white p-10 rounded-[3rem] border border-slate-200 shadow-sm relative overflow-hidden group">
                <div className="absolute -right-10 -bottom-10 opacity-5 group-hover:scale-110 transition-transform duration-1000">
                    <i className="fas fa-leaf text-[15rem] text-emerald-500"></i>
                </div>
                <h3 className="text-xl font-black text-slate-800 mb-8 flex items-center gap-3">
                  <i className="fas fa-chart-pie text-emerald-500"></i>
                  CO₂ Savings Impact
                </h3>
                <div className="flex items-center gap-8">
                    <div className="relative w-32 h-32 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90">
                            <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100" />
                            <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray="364" strokeDashoffset={364 - (Math.min(100, (carbonSaved / 50) * 100) * 3.64)} className="text-emerald-500 stroke-current transition-all duration-1000" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-2xl font-black text-slate-800">{carbonSaved.toFixed(0)}</span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase">kg Saved</span>
                        </div>
                    </div>
                    <div className="flex-1 space-y-4">
                        <div className="flex items-center gap-3">
                            <i className="fas fa-tree text-emerald-500 text-sm"></i>
                            <p className="text-xs font-bold text-slate-600">~{(carbonSaved/0.5).toFixed(0)} Trees worth</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <i className="fas fa-smog text-rose-400 text-sm"></i>
                            <p className="text-xs font-bold text-slate-600">Off-set logic active</p>
                        </div>
                    </div>
                </div>
              </section>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 relative">
      <Sidebar currentView={currentView} onNavChange={setCurrentView} />
      
      {/* Add Room Modal */}
      {showAddRoomModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white p-10 rounded-[3rem] max-w-lg w-full shadow-2xl stagger-in">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-2xl font-black text-slate-900">Provision New Zone</h3>
                  <button onClick={() => setShowAddRoomModal(false)} className="text-slate-400 hover:text-slate-600"><i className="fas fa-times"></i></button>
                </div>
                
                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Zone Identity Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Server Room Delta"
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-slate-700"
                      value={newRoom.name}
                      onChange={(e) => setNewRoom({...newRoom, name: e.target.value})}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Initial Load (kW)</label>
                      <input 
                        type="number" 
                        step="0.1"
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-slate-700"
                        value={newRoom.power}
                        onChange={(e) => setNewRoom({...newRoom, power: parseFloat(e.target.value)})}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Temperature (°C)</label>
                      <input 
                        type="number" 
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold text-slate-700"
                        value={newRoom.temp}
                        onChange={(e) => setNewRoom({...newRoom, temp: parseInt(e.target.value)})}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-4 p-4 bg-emerald-50 rounded-2xl">
                    <input 
                      type="checkbox" 
                      className="w-5 h-5 accent-emerald-600" 
                      id="initialOccupancy"
                      checked={newRoom.occupancy}
                      onChange={(e) => setNewRoom({...newRoom, occupancy: e.target.checked})}
                    />
                    <label htmlFor="initialOccupancy" className="text-sm font-bold text-emerald-800">Zone currently occupied?</label>
                  </div>
                </div>

                <div className="mt-10">
                  <button 
                    onClick={handleAddRoom}
                    className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100"
                  >
                      Initialize Zone Telemetry
                  </button>
                </div>
            </div>
        </div>
      )}

      <main className="flex-1 lg:ml-64 p-6 md:p-10 lg:p-14 max-w-[1600px] mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-10 mb-16">
          <div className="stagger-in">
            <h1 className="text-5xl font-black text-slate-900 tracking-tighter">
              {currentView === 'dashboard' ? 'AI Commander' : currentView === 'map' ? 'Spatial Telemetry' : currentView === 'logs' ? 'Correction Audit' : 'Sustainability Intelligence'}
            </h1>
            <p className="text-slate-500 font-bold mt-2 flex items-center gap-3">
              <span className="inline-flex items-center px-2 py-1 rounded-md bg-emerald-500 text-white text-[9px] font-black uppercase tracking-widest animate-pulse">Live</span>
              Synchronized Building Matrix • {currentTime}
            </p>
          </div>
          <div className="flex items-center gap-6">
             {currentView === 'dashboard' && (
              <div className="flex gap-4">
                  <button onClick={runAnalysis} disabled={isAnalyzing} className={`px-8 py-4 rounded-[1.5rem] font-bold flex items-center gap-3 shadow-2xl transition-all active:scale-95 ${isAnalyzing ? 'bg-slate-200 text-slate-400' : 'bg-indigo-600 text-white hover:bg-indigo-700 neon-glow-indigo'}`}>
                    <i className={`fas fa-microchip ${isAnalyzing ? 'animate-bounce' : ''}`}></i>
                    Audit Building
                  </button>
              </div>
             )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-16 stagger-in">
          <StatCard title="Total Demand" value={totalLoad.toFixed(1)} unit="kW" icon="bolt" color="indigo" trend="+2.1%" />
          <StatCard title="Carbon Impact" value={carbonSaved.toFixed(1)} unit="kg" icon="leaf" color="emerald" trend="Clean" danger={false} />
          <StatCard title="Leakage Detected" value={detectedSaving.toFixed(1)} unit="kW" icon="droplet-slash" color={wastageReports.length > 0 ? "rose" : "emerald"} trend={wastageReports.length > 0 ? `${wastageReports.length} Alerts` : "Clear"} danger={wastageReports.length > 0} />
          <StatCard title="Real-time Efficiency" value="94" unit="%" icon="gauge-high" color="emerald" trend="Optimal" />
        </div>

        {renderContent()}
      </main>
    </div>
  );
};

const StatCard = ({ title, value, unit, icon, color, trend, danger = false }: any) => {
  const colorMap: any = { indigo: 'bg-indigo-100 text-indigo-600', rose: 'bg-rose-100 text-rose-600', emerald: 'bg-emerald-100 text-emerald-600' };
  return (
    <div className={`p-8 rounded-[3rem] border transition-all glass-card ${danger ? 'neon-border-rose border-rose-200 bg-rose-50/50' : 'hover:shadow-2xl hover:-translate-y-2'}`}>
      <div className="flex justify-between items-start mb-6">
        <div className={`p-4 rounded-2xl ${colorMap[color] || colorMap.indigo}`}><i className={`fas fa-${icon} text-xl`}></i></div>
        <div className={`px-3 py-1.5 rounded-full text-[10px] font-black tracking-widest ${danger ? 'bg-rose-500 text-white animate-pulse' : 'bg-slate-100 text-slate-400 uppercase'}`}>{trend}</div>
      </div>
      <div>
        <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-1">{title}</p>
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-black text-slate-900 tracking-tighter">{value}</span>
          <span className="text-slate-400 font-bold text-xs uppercase">{unit}</span>
        </div>
      </div>
    </div>
  );
};

export default App;
