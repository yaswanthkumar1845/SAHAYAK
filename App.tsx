
import React, { useState, useCallback, useEffect, useRef } from 'react';
import CameraMonitor from './components/CameraMonitor';
import AudioMonitor from './components/AudioMonitor';
import ChatInterface from './components/ChatInterface';
import StatusDashboard from './components/StatusDashboard';
import SafetyControls from './components/SafetyControls';
import AgentMetrics from './components/AgentMetrics';
import UserDashboard from './components/UserDashboard';
import UploadManager from './components/UploadManager';
import { analyzeInputs } from './services/geminiService';
import { SahayakReport, ThreatLevel, EmergencyContact } from './types';
import { ShieldAlert, Bell, PhoneCall, Zap, Lock, AlertCircle, LayoutDashboard, User as UserIcon, ArrowRight, CheckCircle2, MapPin, Smartphone, UserCircle2, Calendar, ArrowLeft, RefreshCw, MessageSquare, UploadCloud } from 'lucide-react';

interface UserData {
  name: string;
  age: string;
  location: string;
  gender: string;
  phone: string;
}

const App: React.FC = () => {
  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [step, setStep] = useState<'info' | 'otp'>('info');
  const [userData, setUserData] = useState<UserData>({
    name: '',
    age: '',
    location: '',
    gender: 'female',
    phone: '',
  });
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpError, setOtpError] = useState(false);
  const [showMockSms, setShowMockSms] = useState(false);
  const [isSendingSms, setIsSendingSms] = useState(false);

  // App State
  const [currentReport, setCurrentReport] = useState<SahayakReport | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [quotaBlocked, setQuotaBlocked] = useState(false);
  const [activeTab, setActiveTab] = useState<'monitor' | 'upload' | 'dashboard'>('monitor');
  const [contacts, setContacts] = useState<EmergencyContact[]>([
    { id: '1', name: 'Emergency Contact 1', phone: '911', isFavorite: true }
  ]);
  const [sosStatus, setSosStatus] = useState<string[]>([]);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const [realTimeMood, setRealTimeMood] = useState<string | null>(null);

  const lastImageRef = useRef<string>("");
  const lastAudioRef = useRef<string>("");
  const lastTextRef = useRef<string>("");

  const triggerAnalysis = useCallback(async (text?: string, uploadType?: 'video' | 'audio', uploadBase64?: string, detectedMood?: string) => {
    if (isProcessing) return;

    // Use the explicitly passed mood or fall back to the last known real-time mood
    const moodToAnalyze = detectedMood || realTimeMood || undefined;

    if (isProcessing) {
      console.log("App: triggerAnalysis skipped - ALREADY PROCESSING");
      return;
    }
    console.log("App: triggerAnalysis STARTED", { text, uploadType, moodToAnalyze });

    setIsProcessing(true);
    setQuotaBlocked(false);
    setAnalysisError(null);
    try {
      const report = await analyzeInputs(
        !uploadType ? (lastImageRef.current || undefined) : undefined,
        uploadType === 'audio' ? uploadBase64 : (lastAudioRef.current || undefined),
        text || lastTextRef.current || undefined,
        uploadType === 'video' ? uploadBase64 : undefined,
        1,
        moodToAnalyze
      );
      setCurrentReport(report);

      lastAudioRef.current = "";
      if (text) lastTextRef.current = "";

      if (report.orchestrator_decision.final_threat_level === ThreatLevel.HIGH) {
        setSosStatus(["Initiating Emergency Protocols..."]);
        setTimeout(() => setSosStatus(prev => [...prev, "📍 Locating User..."]), 800);
        setTimeout(() => setSosStatus(prev => [...prev, `📲 Notifying ${contacts.length} Contacts...`]), 1600);
        setTimeout(() => setSosStatus(prev => [...prev, "🚨 Alerting 112 & 100 Dispatchers..."]), 2400);
      }
    } catch (error: any) {
      console.error("App: triggerAnalysis ERROR:", error);
      console.error("Analysis failed:", error);
      setAnalysisError(error.message || "Unknown Analysis Error");
      if (error?.message?.includes("429") || error?.status === "RESOURCE_EXHAUSTED") {
        setQuotaBlocked(true);
      }
    } finally {
      console.log("App: triggerAnalysis FINISHED");
      setIsProcessing(false);
    }
  }, [isProcessing, contacts, realTimeMood]);

  useEffect(() => {
    let interval: any;
    if (isLoggedIn && isAnalyzing && activeTab === 'monitor') {
      triggerAnalysis();
      interval = setInterval(() => triggerAnalysis(), 25000);
    }
    return () => clearInterval(interval);
  }, [isLoggedIn, isAnalyzing, triggerAnalysis, activeTab]);

  const handleMoodDetected = (mood: string) => {
    setRealTimeMood(mood);
  };

  const handleFileUpload = (type: 'video' | 'audio', base64: string, simDescription?: string) => {
    triggerAnalysis(simDescription, type, base64);
  };



  const handleHighDecibel = () => {
    // Immediate SOS Trigger for >125dB
    if (threatLevel === ThreatLevel.HIGH) return; // Already in SOS

    console.log("App: High Decibel Triggered SOS");

    // Create a synthetic High Threat report to force UI update
    const syntheticReport: SahayakReport = {
      vision_agent: { threat_detected: true, confidence: 1, observation: "High Decibel Audio Trigger" },
      audio_agent: { threat_detected: true, confidence: 1, observation: "Loud Noise > 125dB" },
      mental_wellbeing_agent: { risk_level: 'high', detected_mood: 'fearful', confidence: 1, observation: "Panic detected via Audio" },
      orchestrator_decision: { final_threat_level: ThreatLevel.HIGH, reasoning: "Immediate Audio Trigger > 125dB", recommended_action: "SOS Protocol Initiated" },
      timestamp: Date.now()
    };

    setCurrentReport(syntheticReport);
    setSosStatus(["🔊 HIGH DECIBEL ALERT DETECTED"]);
    setTimeout(() => setSosStatus(prev => [...prev, "Initiating Emergency Protocols..."]), 500);
    setTimeout(() => setSosStatus(prev => [...prev, "📍 Locating User..."]), 1000);
    setTimeout(() => setSosStatus(prev => [...prev, `📲 Notifying ${contacts.length} Contacts...`]), 1800);
    setTimeout(() => setSosStatus(prev => [...prev, "🚨 Alerting 112 & 100 Dispatchers..."]), 2600);
  };

  const handleSimulateThreat = (level: number) => {
    // Reset if level 0
    if (level === 0) {
      setCurrentReport(null);
      setSosStatus([]);
      return;
    }

    // Create synthetic report
    const isSOS = level === ThreatLevel.HIGH;
    const syntheticReport: SahayakReport = {
      vision_agent: {
        threat_detected: level >= 2,
        confidence: 0.95,
        observation: isSOS ? "Weapon detected in frame" : "Suspicious movement pattern detected"
      },
      audio_agent: {
        threat_detected: level >= 2,
        confidence: 0.88,
        observation: isSOS ? "Aggressive shouting detected" : "Elevated voice levels"
      },
      mental_wellbeing_agent: {
        risk_level: isSOS ? 'high' : 'medium',
        detected_mood: isSOS ? 'fearful' : 'anxious',
        confidence: 0.9,
        observation: "High stress markers in expression"
      },
      orchestrator_decision: {
        final_threat_level: level as 0 | 1 | 2 | 3,
        reasoning: isSOS ? "CRITICAL THREAT: Multi-modal confirmation" : "POTENTIAL THREAT: Suspicious behavior monitored",
        recommended_action: isSOS ? "SOS Protocol Initiated" : "Monitor & Verify"
      },
      timestamp: Date.now()
    };

    setCurrentReport(syntheticReport);

    if (isSOS) {
      setSosStatus(["🚨 SIMULATION: HIGH THREAT TRIGGERED"]);
      setTimeout(() => setSosStatus(prev => [...prev, "Initiating Emergency Protocols..."]), 500);
      setTimeout(() => setSosStatus(prev => [...prev, "📍 Locating User..."]), 1000);
      setTimeout(() => setSosStatus(prev => [...prev, `📲 Notifying Contacts...`]), 1800);
    } else {
      setSosStatus([]);
    }
  };

  const handleEmergencyDispatch = () => {
    setSosStatus(prev => [...prev, "📍 Requesting Precise GPS Location..."]);

    if (!navigator.geolocation) {
      setSosStatus(prev => [...prev, "❌ GPS Unavailable on this device.", "🚨 DISPATCH SENT (Approximate Location)"]);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setSosStatus(prev => [
          ...prev,
          `✅ LOCATION ACQUIRED: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
          "📡 Transmitting to Emergency Services...",
          "🚨 DISPATCH TEAM ALERTED & EN ROUTE"
        ]);
      },
      (error) => {
        console.error("Location Error:", error);
        setSosStatus(prev => [...prev, "⚠️ Location Access Denied/Failed.", "🚨 DISPATCH SENT (Last Known Location)"]);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const generateAndSendOtp = () => {
    setIsSendingSms(true);
    setTimeout(() => {
      const code = Math.floor(1000 + Math.random() * 9000).toString();
      setGeneratedOtp(code);
      setIsSendingSms(false);
      setStep('otp');
      setShowMockSms(true);
      setTimeout(() => setShowMockSms(false), 10000);
    }, 1500);
  };

  const handleRegistration = (e: React.FormEvent) => {
    e.preventDefault();
    generateAndSendOtp();
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpInput === generatedOtp) {
      setIsLoggedIn(true);
      setShowMockSms(false);
    } else {
      setOtpError(true);
      setTimeout(() => setOtpError(false), 2000);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 font-sans text-slate-100 relative overflow-hidden">
        {showMockSms && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 w-full max-w-sm z-[200] animate-in slide-in-from-top-full duration-500 px-4">
            <div className="bg-slate-900/95 backdrop-blur-xl border border-indigo-500/30 rounded-2xl p-4 shadow-2xl flex items-start gap-4 ring-1 ring-white/10">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shrink-0">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] font-black uppercase tracking-tighter text-indigo-400">SAHAYAK SECURE SMS</span>
                  <span className="text-[10px] text-slate-500">now</span>
                </div>
                <p className="text-sm font-medium text-slate-200">
                  Your verification code is <span className="text-white font-black tracking-widest bg-indigo-500/20 px-2 py-0.5 rounded">{generatedOtp}</span>. Do not share this with anyone.
                </p>
              </div>
              <button onClick={() => setShowMockSms(false)} className="text-slate-500 hover:text-white transition-colors">
                <ArrowRight className="w-4 h-4 rotate-90" />
              </button>
            </div>
          </div>
        )}

        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-500 relative z-10">
          <div className="p-8 pb-4 text-center">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-500/20">
              <ShieldAlert className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-black tracking-tight mb-1">SAHAYAK <span className="text-indigo-500">AI</span></h1>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-[0.2em]">Safety & Mental Well-being</p>
          </div>

          <div className="p-8 pt-4">
            {step === 'info' ? (
              <form onSubmit={handleRegistration} className="space-y-4 animate-in slide-in-from-right duration-300">
                <div className="relative group">
                  <UserCircle2 className="absolute left-3 top-3 w-4 h-4 text-slate-500 group-focus-within:text-indigo-500 transition-colors" />
                  <input
                    required
                    placeholder="Full Name"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 outline-none transition-all"
                    value={userData.name}
                    onChange={e => setUserData({ ...userData, name: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                    <input
                      required
                      type="number"
                      placeholder="Age"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 outline-none transition-all"
                      value={userData.age}
                      onChange={e => setUserData({ ...userData, age: e.target.value })}
                    />
                  </div>
                  <select
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-sm focus:border-indigo-500 outline-none transition-all"
                    value={userData.gender}
                    onChange={e => setUserData({ ...userData, gender: e.target.value })}
                  >
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    required
                    placeholder="Current Location / City"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 outline-none transition-all"
                    value={userData.location}
                    onChange={e => setUserData({ ...userData, location: e.target.value })}
                  />
                </div>
                <div className="relative">
                  <Smartphone className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                  <input
                    required
                    type="tel"
                    placeholder="Phone Number"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 outline-none transition-all"
                    value={userData.phone}
                    onChange={e => setUserData({ ...userData, phone: e.target.value })}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSendingSms}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all shadow-xl shadow-indigo-500/10 active:scale-95 disabled:opacity-50"
                >
                  {isSendingSms ? <RefreshCw className="w-4 h-4 animate-spin" /> : <>Verify via SMS <ArrowRight className="w-4 h-4" /></>}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-6 animate-in slide-in-from-right duration-300">
                <div className="flex items-center justify-between mb-4">
                  <button type="button" onClick={() => setStep('info')} className="p-2 text-slate-500 hover:text-white transition-colors flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest"><ArrowLeft className="w-4 h-4" /> Back</button>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-500 uppercase font-black">Verify Mobile</p>
                    <p className="text-indigo-400 font-bold text-xs">{userData.phone}</p>
                  </div>
                </div>
                <div className="flex flex-col items-center gap-4">
                  <input
                    autoFocus
                    required
                    maxLength={4}
                    placeholder="0000"
                    className={`w-40 text-center text-4xl font-black bg-slate-950 border ${otpError ? 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.2)]' : 'border-slate-800'} rounded-2xl py-5 tracking-[0.3em] focus:border-indigo-500 outline-none transition-all`}
                    value={otpInput}
                    onChange={e => { setOtpInput(e.target.value.replace(/\D/g, '')); if (otpError) setOtpError(false); }}
                  />
                  {otpError && <p className="text-red-500 text-xs font-bold animate-pulse">Incorrect code.</p>}
                </div>
                <div className="space-y-3">
                  <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-xl active:scale-95">Authorize Access <CheckCircle2 className="w-5 h-5" /></button>
                  <button type="button" onClick={generateAndSendOtp} className="w-full text-indigo-400 text-[10px] font-black uppercase tracking-[0.2em] hover:text-indigo-300 transition-colors flex items-center justify-center gap-2"><RefreshCw className={`w-3 h-3 ${isSendingSms ? 'animate-spin' : ''}`} /> Resend Code</button>
                </div>
              </form>
            )}
          </div>
          <div className="p-4 bg-slate-950 border-t border-slate-800 text-center text-[10px] text-slate-600 font-bold uppercase tracking-widest leading-relaxed flex items-center justify-center gap-2"><Lock className="w-3 h-3" /> Encrypted Safety Protocol v2.5</div>
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-600/5 rounded-full blur-[120px] pointer-events-none" />
      </div>
    );
  }

  const goBackToMonitor = () => setActiveTab('monitor');
  const handleFrameCaptured = (base64: string) => { lastImageRef.current = base64; };
  const handleAudioEvent = (metadata: string) => { lastAudioRef.current = metadata; triggerAnalysis(); };
  const handleChatMessage = (text: string) => { lastTextRef.current = text; triggerAnalysis(text); };
  const addContact = (contact: Omit<EmergencyContact, 'id'>) => { setContacts(prev => [...prev, { ...contact, id: Date.now().toString() }]); };
  const removeContact = (id: string) => { setContacts(prev => prev.filter(c => c.id !== id)); };

  const threatLevel = currentReport?.orchestrator_decision.final_threat_level || 0;
  const currentMood = currentReport?.mental_wellbeing_agent.detected_mood;

  return (
    <div className="min-h-screen bg-slate-950 font-sans p-4 md:p-8 flex flex-col items-center">
      {quotaBlocked && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[150] animate-in slide-in-from-top-full">
          <div className="bg-orange-500/90 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 flex items-center gap-2 shadow-2xl">
            <AlertCircle className="w-4 h-4 text-white" />
            <span className="text-[10px] font-black text-white uppercase tracking-widest">Rate Limit Hit: Entering Cooldown Mode</span>
          </div>
        </div>
      )}

      {/* SOS OVERLAY */}
      {threatLevel === ThreatLevel.HIGH && (
        <div className="fixed inset-0 z-[100] bg-red-600/95 backdrop-blur-2xl flex flex-col items-center justify-center p-8 animate-in fade-in zoom-in duration-500 overflow-hidden">
          <div className="absolute w-[600px] h-[600px] border border-white/20 rounded-full animate-ping" />
          <ShieldAlert className="w-32 h-32 text-white mb-6 relative z-10" />
          <h1 className="text-6xl font-black text-white uppercase tracking-tighter mb-4 animate-pulse relative z-10 text-center">EMERGENCY SOS ACTIVE</h1>
          <div className="w-full max-w-md bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 mb-8 relative z-10">
            <div className="space-y-3">
              {sosStatus.map((msg, idx) => (
                <div key={idx} className="flex items-center gap-3 text-white font-bold animate-in slide-in-from-left duration-500">
                  <div className="w-1.5 h-1.5 bg-white rounded-full" />
                  <span className="text-sm tracking-wide">{msg}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col md:flex-row gap-4 relative z-10 w-full max-w-md">
            <button onClick={handleEmergencyDispatch} className="flex-1 py-5 bg-white text-red-600 rounded-2xl font-black text-xl flex items-center justify-center gap-3 shadow-2xl hover:scale-105 transition-transform active:scale-95"><PhoneCall className="w-6 h-6" /> 112 DISPATCH</button>
            <button onClick={() => { setCurrentReport(null); setSosStatus([]); }} className="flex-1 py-5 bg-red-800/50 backdrop-blur-md text-white border border-white/20 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 hover:bg-red-800 transition-all">FALSE ALARM</button>
          </div>
        </div>
      )}

      <header className="w-full max-w-6xl flex flex-col md:flex-row items-center justify-between gap-6 mb-12">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.4)]">
            <ShieldAlert className="text-white w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-100 uppercase">SAHAYAK <span className="text-indigo-500">AI</span></h1>
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.4em]">Protected: {userData.name}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-900/50 p-1.5 rounded-2xl border border-slate-800">
          <button onClick={() => setActiveTab('monitor')} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'monitor' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>
            <LayoutDashboard className="w-4 h-4" /> Live
          </button>
          <button onClick={() => setActiveTab('upload')} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'upload' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>
            <UploadCloud className="w-4 h-4" /> Evidence
          </button>
          <button onClick={() => setActiveTab('dashboard')} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'}`}>
            <UserIcon className="w-4 h-4" /> Profile
          </button>
        </div>
      </header>

      <main className="w-full max-w-6xl mb-20">
        {activeTab === 'monitor' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in duration-500">
            <div className="lg:col-span-4 space-y-6">
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2"><Zap className="w-4 h-4 text-indigo-400" /><h2 className="text-xs font-black uppercase text-slate-500 tracking-widest">Sensory Layer</h2></div>
                  <div className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 rounded-md text-[8px] font-bold uppercase border border-indigo-500/20">Live</div>
                </div>
                <CameraMonitor
                  onFrameCaptured={handleFrameCaptured}
                  isAnalyzing={isAnalyzing}
                  isProcessing={isProcessing}
                  detectedMood={currentMood}
                />
                <AudioMonitor onAudioEvent={handleAudioEvent} onHighDecibelDetected={handleHighDecibel} isAnalyzing={isAnalyzing} />
              </section>
              <section className="space-y-4">
                <div className="flex items-center gap-2 mb-2"><Lock className="w-4 h-4 text-emerald-400" /><h2 className="text-xs font-black uppercase text-slate-500 tracking-widest">Cognitive Layer</h2></div>
                <ChatInterface onSendMessage={handleChatMessage} isProcessing={isProcessing} latestReport={currentReport} />
              </section>
            </div>
            <div className="lg:col-span-8 space-y-8">
              <section className="space-y-4">
                <div className="flex items-center gap-2 mb-2"><ShieldAlert className="w-4 h-4 text-red-400" /><h2 className="text-xs font-black uppercase text-slate-500 tracking-widest">Safety Controls</h2></div>
                <SafetyControls
                  onSosTrigger={handleHighDecibel}
                  threatLevel={threatLevel}
                  isSosActive={threatLevel === ThreatLevel.HIGH}
                  onSimulate={handleSimulateThreat}
                />
                <AgentMetrics report={currentReport} isAnalyzing={isAnalyzing} />
              </section>
            </div>
          </div>
        ) : activeTab === 'upload' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6">
              <UploadManager onFileUpload={handleFileUpload} isProcessing={isProcessing} />
            </div>
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center gap-2 mb-2"><ShieldAlert className="w-4 h-4 text-red-400" /><h2 className="text-xs font-black uppercase text-slate-500 tracking-widest">Safety Controls</h2></div>
              <SafetyControls
                onSosTrigger={handleHighDecibel}
                threatLevel={threatLevel}
                isSosActive={threatLevel === ThreatLevel.HIGH}
                onSimulate={handleSimulateThreat}
              />
              <AgentMetrics report={currentReport} isAnalyzing={isAnalyzing} />
            </div>
          </div>
        ) : (
          <div className="animate-in fade-in duration-500">
            <button onClick={goBackToMonitor} className="mb-4 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-indigo-400 transition-colors"><ArrowLeft className="w-4 h-4" /> Back</button>
            <UserDashboard contacts={contacts} onAddContact={addContact} onRemoveContact={removeContact} userData={userData} />
          </div>
        )}
      </main>

      <footer className="fixed bottom-0 left-0 right-0 p-4 bg-slate-950/80 backdrop-blur-xl border-t border-slate-800 flex justify-center z-50 md:hidden">
        <div className="flex items-center gap-8 px-10 py-4 bg-slate-900 rounded-full border border-slate-700 shadow-2xl">
          <button onClick={() => setActiveTab('monitor')} className={activeTab === 'monitor' ? 'text-indigo-400' : 'text-slate-600'}><LayoutDashboard className="w-6 h-6" /></button>
          <button onClick={() => setActiveTab('upload')} className={activeTab === 'upload' ? 'text-indigo-400' : 'text-slate-600'}><UploadCloud className="w-6 h-6" /></button>
          <button onClick={() => setActiveTab('dashboard')} className={activeTab === 'dashboard' ? 'text-indigo-400' : 'text-slate-600'}><UserIcon className="w-6 h-6" /></button>
        </div>
      </footer>
    </div>
  );
};

export default App;
