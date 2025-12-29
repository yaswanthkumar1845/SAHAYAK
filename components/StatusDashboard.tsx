
import React from 'react';
import { SahayakReport, ThreatLevel } from '../types';
import { Shield, Eye, Volume2, Heart, AlertTriangle, ShieldCheck, BrainCircuit, Activity } from 'lucide-react';

interface StatusDashboardProps {
  report: SahayakReport | null;
  error?: string | null;
}

const StatusDashboard: React.FC<StatusDashboardProps> = ({ report, error }) => {
  if (error) return (
    <div className="flex flex-col items-center justify-center p-12 bg-red-950/20 rounded-2xl border border-dashed border-red-900/50 text-center animate-in fade-in duration-500">
      <AlertTriangle className="w-12 h-12 text-red-500 mb-4 animate-bounce" />
      <h3 className="text-red-400 font-bold uppercase tracking-wider mb-2">Analysis System Offline</h3>
      <p className="text-red-300/70 text-xs font-mono max-w-xs">{error}</p>
    </div>
  );

  if (!report) return (
    <div className="flex flex-col items-center justify-center p-12 bg-slate-900/50 rounded-2xl border border-dashed border-slate-800">
      <div className="relative">
        <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-full animate-pulse" />
        <ShieldCheck className="w-12 h-12 text-slate-700 mb-4 relative z-10" />
      </div>
      <p className="text-slate-500 text-sm font-medium animate-pulse">Synchronizing sensor data...</p>
      <p className="text-slate-600 text-[10px] mt-2 uppercase tracking-widest">Waiting for First Analysis Packet</p>
    </div>
  );

  const { vision_agent, audio_agent, mental_wellbeing_agent, orchestrator_decision } = report;

  const getLevelColor = (level: number) => {
    switch (level) {
      case 0: return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5';
      case 1: return 'text-yellow-400 border-yellow-500/20 bg-yellow-500/5';
      case 2: return 'text-orange-500 border-orange-500/20 bg-orange-500/5';
      case 3: return 'text-red-500 border-red-500/20 bg-red-500/5';
      default: return 'text-slate-400';
    }
  };

  const getStatusLabel = (level: number) => {
    switch (level) {
      case 0: return 'System Status: Secure';
      case 1: return 'Low Level Anomaly';
      case 2: return 'Warning: Active Distress';
      case 3: return 'Critical Emergency';
      default: return 'Unknown';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      {/* Orchestrator Summary - Enhanced with Threat Gauge */}
      <div className={`p-6 rounded-3xl border-2 transition-all duration-500 ${getLevelColor(orchestrator_decision.final_threat_level)} shadow-2xl relative overflow-hidden`}>
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <BrainCircuit className="w-32 h-32" />
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between mb-8 relative z-10 gap-6">
          <div className="flex items-center gap-4">
            <div className={`p-4 rounded-2xl ${orchestrator_decision.final_threat_level === 3 ? 'bg-red-500 text-white animate-pulse' :
                orchestrator_decision.final_threat_level === 2 ? 'bg-orange-500 text-white' :
                  orchestrator_decision.final_threat_level === 1 ? 'bg-yellow-500 text-slate-900' :
                    'bg-emerald-500 text-white'
              } shadow-lg`}>
              <Shield className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight uppercase">{getStatusLabel(orchestrator_decision.final_threat_level)}</h2>
              <div className="flex items-center gap-2">
                <Activity className="w-3 h-3 animate-pulse opacity-70" />
                <p className="text-[10px] font-bold opacity-70 uppercase tracking-[0.2em]">Live Threat Assessment</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-slate-950/30 p-2 rounded-xl backdrop-blur-md">
            {[0, 1, 2, 3].map((level) => (
              <div key={level} className={`w-12 h-8 rounded-lg flex items-center justify-center transition-all duration-500 ${orchestrator_decision.final_threat_level === level
                  ? level === 3 ? 'bg-red-500 scale-110 shadow-lg shadow-red-500/50' :
                    level === 2 ? 'bg-orange-500 scale-110 shadow-lg shadow-orange-500/50' :
                      level === 1 ? 'bg-yellow-400 scale-110 shadow-lg shadow-yellow-400/50' :
                        'bg-emerald-500 scale-110 shadow-lg shadow-emerald-500/50'
                  : 'bg-white/5 opacity-30 grayscale'
                }`}>
                <span className={`text-xs font-black ${orchestrator_decision.final_threat_level === level ? (level === 1 ? 'text-black' : 'text-white') : 'text-white'}`}>
                  L{level}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-950/40 backdrop-blur-md rounded-2xl p-5 border border-white/5 mb-6 relative z-10 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h4 className="text-[10px] font-black uppercase tracking-widest opacity-60">AI Reasoning Engine</h4>
            <span className="text-[9px] font-mono opacity-40">{report?.timestamp ? new Date(report.timestamp).toLocaleTimeString() : ''}</span>
          </div>
          <p className="text-sm font-medium leading-relaxed italic text-slate-200 pl-3 border-l-2 border-white/20">"{orchestrator_decision.reasoning}"</p>
        </div>

        <div className="flex flex-wrap gap-3 relative z-10">
          <div className="px-4 py-2 bg-white/10 rounded-xl border border-white/5 text-[10px] font-black uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-3 h-3" /> Protocol: {orchestrator_decision.recommended_action}
          </div>
          {orchestrator_decision.final_threat_level > 0 && (
            <div className="px-4 py-2 bg-red-500/20 text-red-200 rounded-xl border border-red-500/20 text-[10px] font-black uppercase tracking-wider animate-pulse flex items-center gap-2">
              <AlertTriangle className="w-3 h-3" /> Immediate Action Required
            </div>
          )}
        </div>
      </div>

      {/* Detailed Agent Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Vision Stats */}
        <div className="bg-slate-900/80 backdrop-blur-sm p-4 rounded-2xl border border-slate-800 shadow-xl group hover:border-sky-500/30 transition-all flex flex-col relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-sky-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-sky-400" />
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vision</h4>
            </div>
            <div className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${vision_agent.threat_detected ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
              {vision_agent.threat_detected ? 'Threat' : 'Safe'}
            </div>
          </div>
          <div className="mb-4 relative h-20 bg-slate-950 rounded-xl overflow-hidden group-hover:ring-1 ring-sky-500/20 transition-all">
            {/* Visual Bar representation of confidence */}
            <div className="absolute bottom-0 left-0 w-full bg-sky-500/10 h-full flex items-end">
              <div className="w-full bg-sky-500/20 transition-all duration-1000" style={{ height: `${vision_agent.confidence * 100}%` }} />
            </div>
            <p className="absolute inset-0 p-3 text-[10px] text-slate-300 leading-relaxed italic overflow-y-auto scrollbar-hide">"{vision_agent.observation}"</p>
          </div>
          <div className="mt-auto">
            <div className="flex justify-between items-end mb-1">
              <span className="text-[9px] text-slate-500 font-bold uppercase">Confidence</span>
              <span className="text-xs font-black text-sky-400">{Math.round(vision_agent.confidence * 100)}%</span>
            </div>
            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
              <div className="bg-sky-500 h-full transition-all duration-1000" style={{ width: `${vision_agent.confidence * 100}%` }} />
            </div>
          </div>
        </div>

        {/* Audio Stats */}
        <div className="bg-slate-900/80 backdrop-blur-sm p-4 rounded-2xl border border-slate-800 shadow-xl group hover:border-purple-500/30 transition-all flex flex-col relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-purple-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-purple-400" />
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Audio</h4>
            </div>
            <div className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${audio_agent.threat_detected ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
              {audio_agent.threat_detected ? 'Threat' : 'Safe'}
            </div>
          </div>
          <div className="mb-4 relative h-20 bg-slate-950 rounded-xl overflow-hidden group-hover:ring-1 ring-purple-500/20 transition-all">
            <div className="absolute bottom-0 left-0 w-full bg-purple-500/10 h-full flex items-end">
              <div className="w-full bg-purple-500/20 transition-all duration-1000" style={{ height: `${audio_agent.confidence * 100}%` }} />
            </div>
            <p className="absolute inset-0 p-3 text-[10px] text-slate-300 leading-relaxed italic overflow-y-auto scrollbar-hide">"{audio_agent.observation}"</p>
          </div>
          <div className="mt-auto">
            <div className="flex justify-between items-end mb-1">
              <span className="text-[9px] text-slate-500 font-bold uppercase">Anomaly Score</span>
              <span className="text-xs font-black text-purple-400">{Math.round(audio_agent.confidence * 100)}%</span>
            </div>
            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
              <div className="bg-purple-500 h-full transition-all duration-1000" style={{ width: `${audio_agent.confidence * 100}%` }} />
            </div>
          </div>
        </div>

        {/* Wellbeing Stats */}
        <div className="bg-slate-900/80 backdrop-blur-sm p-4 rounded-2xl border border-slate-800 shadow-xl group hover:border-emerald-500/30 transition-all flex flex-col relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-emerald-400" />
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mental</h4>
            </div>
            <div className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${mental_wellbeing_agent.risk_level === 'none' ? 'bg-emerald-500/20 text-emerald-400' :
                mental_wellbeing_agent.risk_level === 'low' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'
              }`}>
              {mental_wellbeing_agent.detected_mood}
            </div>
          </div>
          <div className="mb-4 relative h-20 bg-slate-950 rounded-xl overflow-hidden group-hover:ring-1 ring-emerald-500/20 transition-all">
            <div className="absolute bottom-0 left-0 w-full bg-emerald-500/10 h-full flex items-end">
              <div className="w-full bg-emerald-500/20 transition-all duration-1000" style={{ height: `${mental_wellbeing_agent.confidence * 100}%` }} />
            </div>
            <p className="absolute inset-0 p-3 text-[10px] text-slate-300 leading-relaxed italic overflow-y-auto scrollbar-hide">"{mental_wellbeing_agent.observation}"</p>
          </div>
          <div className="mt-auto">
            <div className="flex justify-between items-end mb-1">
              <span className="text-[9px] text-slate-500 font-bold uppercase">Confidence</span>
              <span className="text-xs font-black text-emerald-400">{Math.round(mental_wellbeing_agent.confidence * 100)}%</span>
            </div>
            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full transition-all duration-1000" style={{ width: `${mental_wellbeing_agent.confidence * 100}%` }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatusDashboard;
