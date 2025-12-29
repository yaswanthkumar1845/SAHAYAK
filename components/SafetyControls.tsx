
import React from 'react';
import { ShieldAlert, Activity } from 'lucide-react';

interface SafetyControlsProps {
    onSosTrigger: () => void;
    threatLevel: number; // 0-3
    isSosActive: boolean;
    onSimulate: (level: number) => void;
}

const SafetyControls: React.FC<SafetyControlsProps> = ({ onSosTrigger, threatLevel, isSosActive, onSimulate }) => {
    // Threat Level configuration
    const threatConfig = [
        { label: 'SAFE', color: 'text-emerald-500', bg: 'bg-emerald-500', border: 'border-emerald-500' },
        { label: 'LOW', color: 'text-yellow-500', bg: 'bg-yellow-500', border: 'border-yellow-500' },
        { label: 'MED', color: 'text-orange-500', bg: 'bg-orange-500', border: 'border-orange-500' },
        { label: 'HIGH', color: 'text-red-600', bg: 'bg-red-600', border: 'border-red-600' },
    ];

    const currentTheta = threatConfig[Math.min(threatLevel, 3)];

    return (
        <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
                {/* Visual Threat Gauge */}
                <div className="bg-slate-900/80 backdrop-blur-sm p-4 rounded-3xl border border-slate-800 shadow-xl flex flex-col items-center justify-center relative overflow-hidden group">
                    <div className={`absolute top-0 w-full h-1 ${currentTheta.bg} opacity-50 blur-sm transition-all duration-1000`} />

                    <div className="relative w-32 h-16 mb-2 overflow-hidden">
                        {/* Gauge Background */}
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-28 h-28 rounded-full border-[12px] border-slate-800" />
                        {/* Active Gauge Arc (Simulated with rotation) */}
                        <div
                            className={`absolute bottom-0 left-1/2 w-28 h-28 rounded-full border-[12px] ${currentTheta.border} border-t-transparent border-r-transparent border-l-transparent transition-all duration-1000 ease-out origin-center`}
                            style={{
                                transform: `translateX(-50%) rotate(${-45 + (threatLevel * 90)}deg)`,
                                opacity: 0.8
                            }}
                        />
                    </div>

                    <div className="flex flex-col items-center -mt-6">
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Threat Level</span>
                        <h2 className={`text-2xl font-black italic tracking-tighter ${currentTheta.color} transition-colors duration-500`}>
                            {currentTheta.label}
                        </h2>
                    </div>
                </div>

                {/* SOS Button */}
                <div className="bg-slate-900/80 backdrop-blur-sm p-4 rounded-3xl border border-slate-800 shadow-xl flex items-center justify-center relative overflow-hidden">
                    <button
                        onClick={onSosTrigger}
                        className={`active:scale-95 transition-all duration-200 group relative w-full h-full min-h-[100px] flex flex-col items-center justify-center gap-2 rounded-2xl overflow-hidden ${isSosActive ? 'bg-red-600' : 'bg-slate-950 hover:bg-slate-900'} border-2 ${isSosActive ? 'border-red-500' : 'border-red-900/30 hover:border-red-500/50'}`}
                    >
                        {/* Animated Background for SOS */}
                        <div className={`absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-red-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

                        <div className={`p-4 rounded-full ${isSosActive ? 'bg-white text-red-600 animate-bounce' : 'bg-red-600 text-white shadow-[0_0_30px_rgba(220,38,38,0.4)] group-hover:scale-110 transition-transform duration-300'}`}>
                            <ShieldAlert className="w-8 h-8" />
                        </div>
                        <span className={`text-xs font-black uppercase tracking-[0.2em] ${isSosActive ? 'text-white' : 'text-red-500 Group-hover:text-red-400'}`}>
                            {isSosActive ? 'SOS ACTIVE' : 'TRIGGER SOS'}
                        </span>
                    </button>
                </div>
            </div>

            {/* Simulation Controls (Demo Mode) */}
            <div className="flex items-center gap-2 justify-center bg-slate-950/30 p-2 rounded-xl border border-slate-800/50">
                <span className="text-[9px] font-black uppercase text-slate-600 tracking-wider mr-2">Demo:</span>
                <button
                    onClick={() => onSimulate(0)}
                    className="px-3 py-1 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border border-emerald-500/20 rounded-lg text-[10px] font-bold uppercase transition-all"
                >
                    Safe
                </button>
                <button
                    onClick={() => onSimulate(2)}
                    className="px-3 py-1 bg-orange-500/10 text-orange-500 hover:bg-orange-500/20 border border-orange-500/20 rounded-lg text-[10px] font-bold uppercase transition-all"
                >
                    Alert (Lvl 2)
                </button>
                <button
                    onClick={() => onSimulate(3)}
                    className="px-3 py-1 bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 rounded-lg text-[10px] font-bold uppercase transition-all"
                >
                    SOS (Lvl 3)
                </button>
            </div>
        </div>
    );
};

export default SafetyControls;
