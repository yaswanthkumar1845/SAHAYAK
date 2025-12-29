
import React from 'react';
import { Volume2, Activity, ShieldCheck, AlertTriangle } from 'lucide-react';
import { SahayakReport } from '../types';

interface AgentMetricsProps {
    report: SahayakReport | null;
    isAnalyzing: boolean;
}

const AgentMetrics: React.FC<AgentMetricsProps> = ({ report, isAnalyzing }) => {
    const audioData = report?.audio_agent;

    // Default / Empty State
    if (!audioData) {
        return (
            <div className="bg-slate-900/50 border border-slate-800 rounded-3xl p-6 flex items-center justify-center gap-4 opacity-50">
                <Volume2 className="w-8 h-8 text-slate-600" />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Audio Agent Idle</p>
            </div>
        );
    }

    const isThreat = audioData.threat_detected;

    return (
        <div className={`relative overflow-hidden rounded-3xl border transition-all duration-500 ${isThreat ? 'bg-red-950/20 border-red-500/30' : 'bg-slate-900/80 border-slate-800'}`}>
            {/* Background Pulse for threat */}
            {isThreat && <div className="absolute inset-0 bg-red-500/5 animate-pulse" />}

            <div className="p-6 relative z-10">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className={`p-3 rounded-xl ${isThreat ? 'bg-red-500/20 text-red-400' : 'bg-purple-500/20 text-purple-400'}`}>
                            <Volume2 className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="text-sm font-black text-slate-200 uppercase tracking-widest">Audio Intelligence</h3>
                            <div className="flex items-center gap-2 mt-1">
                                <div className={`w-2 h-2 rounded-full ${isThreat ? 'bg-red-500 animate-ping' : 'bg-emerald-500'}`} />
                                <span className={`text-[10px] font-bold uppercase ${isThreat ? 'text-red-400' : 'text-emerald-400'}`}>
                                    {isThreat ? 'Anomaly Detected' : 'Acoustics Nominal'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Score Ring */}
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Confidence</span>
                        <span className={`text-2xl font-black ${isThreat ? 'text-red-400' : 'text-purple-400'}`}>
                            {Math.round(audioData.confidence * 100)}%
                        </span>
                    </div>
                </div>

                {/* Visualization Bars (Static/Simulated based on confidence for now as we don't have raw stream here) */}
                <div className="flex items-end justify-between h-16 gap-1 mb-6 px-1">
                    {Array.from({ length: 40 }).map((_, i) => {
                        // Generate a pseudo-wave based on confidence
                        const center = 20;
                        const dist = Math.abs(i - center);
                        const heightMod = Math.max(0.1, 1 - (dist / 20));
                        const randomNoise = Math.random() * 0.3;
                        const baseHeight = (audioData.confidence * 100) * heightMod;
                        const finalHeight = Math.min(100, Math.max(10, baseHeight + (randomNoise * 100)));

                        return (
                            <div
                                key={i}
                                className={`w-full rounded-full transition-all duration-500 ${isThreat ? 'bg-red-500/50' : 'bg-purple-500/50'}`}
                                style={{ height: `${finalHeight}%`, opacity: 0.3 + (finalHeight / 200) }}
                            />
                        );
                    })}
                </div>

                <div className="bg-slate-950/50 rounded-xl p-4 border border-white/5">
                    <p className="text-xs text-slate-300 font-medium italic leading-relaxed">
                        "{audioData.observation}"
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AgentMetrics;
