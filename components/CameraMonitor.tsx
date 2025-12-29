
import { Camera, CameraOff, RefreshCcw, Maximize2, ShieldCheck, Smile, Frown, Meh, Loader2, Target, Upload, FileQuestion } from 'lucide-react';
import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as tmImage from '@teachablemachine/image';

interface CameraMonitorProps {
  onFrameCaptured: (base64: string) => void;
  isAnalyzing: boolean;
  isProcessing?: boolean;
  detectedMood?: string;
  onMoodDetected?: (mood: string) => void;
}

const CameraMonitor: React.FC<CameraMonitorProps> = ({ onFrameCaptured, isAnalyzing, isProcessing, detectedMood }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<{ message: string; isPermission: boolean } | null>(null);
  const [model, setModel] = useState<tmImage.CustomMobileNet | null>(null);
  const [localMood, setLocalMood] = useState<string | null>(null);
  const [modelLoading, setModelLoading] = useState(true);
  const [modelError, setModelError] = useState(false);

  const startCamera = async () => {
    try {
      setError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      console.error("Camera access error:", err);
      const isPermErr = err.name === 'NotAllowedError' || err.message?.toLowerCase().includes('permission');
      setError({
        message: isPermErr
          ? "Camera access denied. Please enable permissions in your browser bar."
          : "Could not access camera hardware.",
        isPermission: isPermErr
      });
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  useEffect(() => {
    startCamera();

    // Load Teachable Machine Model
    const loadModel = async (url?: string) => {
      try {
        setModelLoading(true); // Set loading true when starting
        setModelError(false);

        // Default to the user-provided URL
        let modelURL = 'https://teachablemachine.withgoogle.com/models/_ziCfWVLe/model.json';
        let metadataURL = 'https://teachablemachine.withgoogle.com/models/_ziCfWVLe/metadata.json';

        if (url) {
          // Clean URL and append filenames if needed or use as base
          const baseURL = url.endsWith('/') ? url : `${url}/`;
          // If user pasted full model.json link, handle that, otherwise assume base dir
          if (url.endsWith('model.json')) {
            modelURL = url;
            metadataURL = url.replace('model.json', 'metadata.json');
          } else {
            modelURL = `${baseURL}model.json`;
            metadataURL = `${baseURL}metadata.json`;
          }
        }

        console.log(`Loading TM Model from: ${modelURL}`);
        const loadedModel = await tmImage.load(modelURL, metadataURL);
        setModel(loadedModel);
        setModelError(false);
        console.log("TM Model Loaded Successfully");
      } catch (e) {
        console.warn("Could not load TM model:", e);
        setModelError(true);
      } finally {
        setModelLoading(false);
      }
    };

    // Initial load try
    loadModel();

    return () => stopCamera();
  }, []);

  const captureFrame = useCallback(() => {
    if (videoRef.current && canvasRef.current && stream) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (context && video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', 0.5).split(',')[1];
        onFrameCaptured(base64);
      }
    }
  }, [onFrameCaptured, stream]);

  useEffect(() => {
    let interval: any;
    if (stream && isAnalyzing) {
      // Immediate capture on mount, then balanced interval
      setTimeout(captureFrame, 1000);
      interval = setInterval(captureFrame, 20000);
    }
    return () => clearInterval(interval);
  }, [stream, isAnalyzing, captureFrame]);

  // Real-time prediction loop
  useEffect(() => {
    if (!model || !videoRef.current || !stream) return;

    let animationFrameId: number;
    const loop = async () => {
      if (videoRef.current && videoRef.current.readyState === 4) {
        try {
          const prediction = await model.predict(videoRef.current);
          // prediction is { className: string, probability: number }[]
          const top = prediction.sort((a, b) => b.probability - a.probability)[0];
          if (top.probability > 0.75) {
            setLocalMood(top.className);
            onMoodDetected?.(top.className);
          } else {
            setLocalMood(null); // Uncertain
          }
        } catch (err) {
          // ignore frame error
        }
      }
      animationFrameId = requestAnimationFrame(loop);
    };
    loop();

    return () => cancelAnimationFrame(animationFrameId);
  }, [model, stream]);


  const moodConfig: Record<string, { icon: React.ReactNode, color: string, glow: string, label: string }> = {
    happy: { icon: <Smile className="w-5 h-5 text-yellow-400" />, color: 'border-yellow-400', glow: 'shadow-[0_0_20px_rgba(250,204,21,0.4)]', label: 'Happy' },
    sad: { icon: <Frown className="w-5 h-5 text-blue-400" />, color: 'border-blue-400', glow: 'shadow-[0_0_20px_rgba(96,165,250,0.4)]', label: 'Sad' },
    neutral: { icon: <Meh className="w-5 h-5 text-emerald-400" />, color: 'border-emerald-400', glow: 'shadow-[0_0_20px_rgba(52,211,153,0.4)]', label: 'Normal' },
  };

  // Prioritize local model if active, otherwise fallback to server detected mood
  const rawMood = localMood || detectedMood || 'neutral';
  // Normalize string (TM classes might be 'Happy', 'Sad' - capitalized)
  const normalizedMood = rawMood.toLowerCase();

  const currentMood = (moodConfig[normalizedMood] ? normalizedMood : 'neutral') as keyof typeof moodConfig;
  const moodStyle = moodConfig[currentMood];

  return (
    <div className="relative w-full aspect-video bg-slate-950 rounded-2xl overflow-hidden border-2 border-slate-800 shadow-2xl group ring-1 ring-indigo-500/20">
      {stream ? (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover scale-x-[-1] transition-all duration-700"
          />

          {/* Facial Landmark Tracking Sim Overlay */}
          <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
            <div className={`w-40 h-40 border-2 rounded-[2rem] transition-all duration-700 ${isProcessing ? 'border-indigo-500 scale-105 opacity-100' : `${moodStyle.color} ${moodStyle.glow} opacity-60`}`}>
              <Target className={`absolute -top-3 -left-3 w-6 h-6 ${isProcessing ? 'text-indigo-500' : 'text-slate-500'} opacity-50`} />
              {isProcessing && (
                <div className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-[2rem]">
                  <div className="w-full h-1 bg-indigo-500/50 blur-[2px] animate-[scan_2.5s_ease-in-out_infinite]" />
                </div>
              )}
            </div>
          </div>

          {/* HUD Mood Overlay */}
          <div className="absolute bottom-4 left-4 z-20 flex items-center gap-3">
            <div className={`px-4 py-2 bg-slate-950/90 backdrop-blur-xl border ${moodStyle.color} border-opacity-30 rounded-2xl flex items-center gap-2 shadow-2xl transition-all duration-500`}>
              {isProcessing && !localMood ? (
                <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
              ) : (
                moodStyle.icon
              )}
              <span className="text-[10px] font-black uppercase tracking-widest text-white">
                {localMood ? `Real-time: ${moodStyle.label}` : (isProcessing ? 'Decoding Face...' : `Detecting: ${moodStyle.label}`)}
              </span>
            </div>
            {model ? (
              <div className="px-2 py-1 bg-indigo-500/20 rounded-md border border-indigo-500/30">
                <span className="text-[8px] font-bold text-indigo-300 uppercase tracking-widest">Neural Engine Active</span>
              </div>
            ) : modelError && (
              <div className="flex flex-col gap-2 animate-in slide-in-from-bottom duration-500 pointer-events-auto">
                <div className="px-3 py-2 bg-red-500/10 rounded-xl border border-red-500/30 backdrop-blur-md flex items-center gap-2 max-w-xs">
                  <FileQuestion className="w-4 h-4 text-red-400 shrink-0" />
                  <div>
                    <p className="text-[10px] font-bold text-red-200 uppercase tracking-wide">Model Not Found</p>
                    <p className="text-[8px] text-red-300/80 leading-tight">/public/model/model.json</p>
                  </div>
                </div>

                {/* URL Input Fallback */}
                <div className="p-3 bg-slate-900/90 backdrop-blur-xl border border-slate-700/50 rounded-xl max-w-xs shadow-2xl">
                  <p className="text-[9px] text-slate-400 mb-2 font-medium">Or paste Teachable Machine URL:</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="https://teachablemachine.withgoogle.com/..."
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-[10px] text-slate-200 outline-none focus:border-indigo-500"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const val = (e.target as HTMLInputElement).value;
                          if (val) loadModel(val);
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="absolute inset-0 pointer-events-none z-10">
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.02),rgba(0,255,0,0.01),rgba(0,0,255,0.02))] bg-[length:100%_2px,3px_100%] pointer-events-none opacity-20" />
          </div>
        </>
      ) : (
        <div className="flex flex-col items-center justify-center h-full p-6 text-center gap-4">
          <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center border border-slate-800 animate-pulse">
            <CameraOff className="w-8 h-8 text-slate-700" />
          </div>
          {error ? (
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest max-w-[200px] baseline-relaxed">{error.message}</p>
          ) : (
            <p className="text-slate-600 text-[10px] font-bold uppercase tracking-widest">Activating Visual Cortex...</p>
          )}
          <button onClick={startCamera} className="flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl">
            <RefreshCcw className="w-3 h-3" /> Connect
          </button>
        </div>
      )}

      <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none z-20">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-950/90 backdrop-blur-md rounded-full border border-slate-800/50">
          <div className={`w-2 h-2 rounded-full ${stream ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]' : 'bg-slate-600'}`} />
          <span className="text-[10px] font-black uppercase tracking-widest text-white">Live</span>
        </div>
        <div className="p-1.5 bg-slate-950/90 backdrop-blur-md rounded-lg border border-slate-800/50">
          <Maximize2 className="w-3 h-3 text-slate-500" />
        </div>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default CameraMonitor;
