
import React, { useState, useRef } from 'react';
import { Upload, Video, Music, PlayCircle, Info, RefreshCw, X, Loader2 } from 'lucide-react';

interface UploadManagerProps {
  onFileUpload: (type: 'video' | 'audio', base64: string, description?: string) => void;
  isProcessing: boolean;
}

const EXAMPLES = [
  {
    title: "Suspicious Shadow",
    description: "Simulation: A person maintaining consistent distance behind user in a dark alley with rigid posture.",
    type: "video" as const,
    // Small valid MP4 header base64 to satisfy API type checking
    mockBase64: "AAAAIGZ0eXBtcDQyAAAAAG1wNDJpc29tYXZjMQAAAZxtb292AAAAbG12aGQAAAAA" 
  },
  {
    title: "Muffled Struggle",
    description: "Simulation: Audio clip containing heavy breathing and sounds of clothing rustling.",
    type: "audio" as const,
    mockBase64: "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA"
  }
];

const UploadManager: React.FC<UploadManagerProps> = ({ onFileUpload, isProcessing }) => {
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'video' | 'audio' | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [activeSim, setActiveSim] = useState<string | null>(null);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);

  const handleFile = (file: File) => {
    const type = file.type.startsWith('video') ? 'video' : 'audio';
    setFileType(type);
    setFileName(file.name);
    
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      onFileUpload(type, base64);
    };
    reader.readAsDataURL(file);
  };

  const runSimulation = (ex: typeof EXAMPLES[0]) => {
    if (isProcessing) return;
    setActiveSim(ex.title);
    setFileType(ex.type);
    setFileName(`SIMULATION: ${ex.title}`);
    onFileUpload(ex.type, ex.mockBase64, ex.description);
  };

  const onDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const clearFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setFileType(null);
    setFileName(null);
    setActiveSim(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {!previewUrl && !activeSim ? (
        <div 
          onDragEnter={onDrag}
          onDragLeave={onDrag}
          onDragOver={onDrag}
          onDrop={onDrop}
          className={`relative border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center transition-all duration-300 min-h-[240px] ${
            dragActive ? 'border-indigo-500 bg-indigo-500/10 scale-[0.98]' : 'border-slate-800 bg-slate-900/30 hover:border-slate-700'
          }`}
        >
          <input 
            type="file" 
            accept="video/*,audio/*" 
            className="absolute inset-0 opacity-0 cursor-pointer"
            onChange={(e) => e.target.files && handleFile(e.target.files[0])}
          />
          
          <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mb-4 text-indigo-400">
            {isProcessing ? <RefreshCw className="w-8 h-8 animate-spin" /> : <Upload className="w-8 h-8" />}
          </div>
          
          <h3 className="text-lg font-black text-slate-100 mb-2">Upload Evidence</h3>
          <p className="text-xs text-slate-500 text-center max-w-xs leading-relaxed">
            Drag and drop video (MP4) or audio (MP3/WAV) for temporal AI analysis.
          </p>
        </div>
      ) : (
        <div className="bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden relative group">
          <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {fileType === 'video' ? <Video className="w-4 h-4 text-indigo-400" /> : <Music className="w-4 h-4 text-purple-400" />}
              <span className="text-[10px] font-black uppercase text-slate-300 truncate max-w-[150px]">{fileName}</span>
            </div>
            <button 
              onClick={clearFile}
              className="p-1 hover:bg-slate-800 rounded-md text-slate-500 hover:text-red-400 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="aspect-video bg-black flex items-center justify-center relative">
            {activeSim ? (
              <div className="flex flex-col items-center gap-6 p-8 text-center">
                 <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center border border-indigo-500/30">
                    {fileType === 'video' ? <Video className="w-8 h-8 text-indigo-400" /> : <Music className="w-8 h-8 text-purple-400" />}
                 </div>
                 <div>
                    <h4 className="text-white font-black uppercase tracking-widest text-sm mb-2">Simulation Active</h4>
                    <p className="text-[10px] text-slate-500 max-w-[250px] leading-relaxed">The Orchestrator is currently analyzing the forensic markers for this scenario.</p>
                 </div>
              </div>
            ) : fileType === 'video' ? (
              <video 
                ref={videoPreviewRef}
                src={previewUrl!} 
                controls 
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-4 w-full p-8">
                <audio src={previewUrl!} controls className="w-full max-w-xs" />
              </div>
            )}
            
            {isProcessing && (
              <div className="absolute inset-0 bg-indigo-900/40 backdrop-blur-sm flex flex-col items-center justify-center z-10">
                <RefreshCw className="w-10 h-10 text-white animate-spin mb-4" />
                <span className="text-xs font-black text-white uppercase tracking-widest animate-pulse">Forensic Engine Analyzing...</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="space-y-4 pt-4 border-t border-slate-900">
        <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] flex items-center gap-2">
           <Info className="w-3.5 h-3.5" /> Simulation Examples
        </h3>
        <div className="grid grid-cols-1 gap-3">
          {EXAMPLES.map((ex, idx) => (
            <button 
              key={idx} 
              disabled={isProcessing}
              onClick={() => runSimulation(ex)}
              className="w-full bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex justify-between items-center group hover:border-indigo-500/50 transition-all text-left disabled:opacity-50"
            >
              <div className="flex gap-4 items-start">
                <div className={`p-2 rounded-lg ${ex.type === 'video' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-purple-500/10 text-purple-400'}`}>
                  {ex.type === 'video' ? <Video className="w-4 h-4" /> : <Music className="w-4 h-4" />}
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-100">{ex.title}</h5>
                  <p className="text-[10px] text-slate-500">{ex.description}</p>
                </div>
              </div>
              <div className="shrink-0">
                {isProcessing && activeSim === ex.title ? (
                  <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />
                ) : (
                  <PlayCircle className="w-5 h-5 text-slate-700 group-hover:text-indigo-500 transition-colors" />
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UploadManager;
