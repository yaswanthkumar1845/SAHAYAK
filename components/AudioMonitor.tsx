
import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, AlertCircle, ShieldCheck, Activity } from 'lucide-react';

interface AudioMonitorProps {
  onAudioEvent: (metadata: string) => void;
  onHighDecibelDetected?: () => void;
  isAnalyzing: boolean;
}

const AudioMonitor: React.FC<AudioMonitorProps> = ({ onAudioEvent, onHighDecibelDetected, isAnalyzing }) => {
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const [frequencies, setFrequencies] = useState<number[]>(new Array(20).fill(0));
  const [decibels, setDecibels] = useState(0);

  const initAudio = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }

      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 64; // Smaller for cleaner bar visualization
      setIsActive(true);
    } catch (err: any) {
      console.error("Audio access error:", err);
      if (err.name === 'NotAllowedError') {
        setError("Microphone access denied.");
      } else {
        setError("Could not access microphone.");
      }
      setIsActive(false);
    }
  };

  useEffect(() => {
    initAudio();
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    let animationFrame: number;
    const checkAudio = () => {
      if (analyserRef.current && isActive) {
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);

        // Convert Uint8Array to a standard number array for React state
        const freqData = Array.from(dataArray).slice(0, 20);
        setFrequencies(freqData);

        const sum = dataArray.reduce((a, b) => a + b, 0);
        const average = sum / dataArray.length;
        setDecibels(average);

        // Threshold for anomaly (> 125dB trigger)
        if (average > 125 && isAnalyzing) {
          // Throttle slightly to prevent spam, but allow re-trigger
          onAudioEvent(`WARNING: High Decibel (${Math.round(average)}dB) detected! Potential danger.`);
          onHighDecibelDetected?.();
        }
      }
      animationFrame = requestAnimationFrame(checkAudio);
    };

    if (isActive) {
      checkAudio();
    }
    return () => cancelAnimationFrame(animationFrame);
  }, [isActive, isAnalyzing, onAudioEvent]);

  return (
    <div className={`bg-slate-900 p-4 rounded-2xl border transition-all duration-500 shadow-xl flex flex-col gap-4 ${isActive ? 'border-indigo-500/30' : 'border-slate-800'
      }`}>
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-4">
          <div className={`p-3 rounded-xl transition-all duration-500 ${isActive ? 'bg-indigo-500/20 text-indigo-400 shadow-[0_0_15px_rgba(79,70,229,0.2)]' : 'bg-slate-800 text-slate-500'
            }`}>
            {isActive ? <Mic className="w-5 h-5 animate-pulse" /> : <MicOff className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-black uppercase text-slate-200 tracking-wider">Audio Agent</h3>
              {isActive && <ShieldCheck className="w-3 h-3 text-emerald-500" />}
            </div>
            <p className="text-[9px] text-slate-500 uppercase tracking-widest font-black">
              {isActive ? 'Acoustic Threat Detection Active' : 'Waiting for Authorization'}
            </p>
          </div>
        </div>

        {error ? (
          <button
            onClick={initAudio}
            className="flex items-center gap-1.5 px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-full text-red-500 text-[9px] font-black uppercase hover:bg-red-500/20 transition-all"
          >
            <AlertCircle className="w-3 h-3" /> Reconnect
          </button>
        ) : isActive && (
          <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/10 rounded-full border border-indigo-500/20">
            <Activity className="w-3 h-3 text-indigo-400" />
            <span className="text-[8px] font-black text-indigo-300 uppercase tracking-tighter">Monitoring dB: {Math.round(decibels)}</span>
          </div>
        )}
      </div>

      {/* Dynamic Equalizer Visualization */}
      <div className="flex items-center justify-center gap-1 h-12 w-full px-2 overflow-hidden bg-slate-950/50 rounded-xl border border-white/5">
        {frequencies.map((val, i) => {
          // Normalize value (0-255) to percentage (0-100)
          const height = isActive ? Math.max(8, (val / 255) * 100) : 4;
          return (
            <div
              key={i}
              className={`flex-1 rounded-full transition-all duration-75 ${isActive ? 'bg-gradient-to-t from-indigo-600 to-cyan-400' : 'bg-slate-800'
                }`}
              style={{
                height: `${height}%`,
                opacity: 0.4 + (i / frequencies.length) * 0.6,
                boxShadow: isActive && height > 40 ? `0 0 10px rgba(79, 70, 229, ${height / 200})` : 'none'
              }}
            />
          );
        })}
        {!isActive && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="text-[8px] font-black text-slate-700 uppercase tracking-[0.3em]">Microphone Offline</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default AudioMonitor;
