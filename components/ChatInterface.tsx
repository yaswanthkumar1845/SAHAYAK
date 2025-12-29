
import React, { useState, useEffect } from 'react';
import { Send, User, Bot, Sparkles, BrainCircuit, Activity, HeartPulse } from 'lucide-react';
import { SahayakReport } from '../types';

interface ChatInterfaceProps {
  onSendMessage: (text: string) => void;
  isProcessing: boolean;
  latestReport: SahayakReport | null;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ onSendMessage, isProcessing, latestReport }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{ role: 'user' | 'system', text: string }[]>([
    { role: 'system', text: "SAHAYAK: I'm monitoring both your environment and your well-being. You can talk to me here, or I'll check in if I notice anything concerning." }
  ]);

  // Sync AI observations into the chat feed
  useEffect(() => {
    if (latestReport?.mental_wellbeing_agent) {
      const observation = latestReport.mental_wellbeing_agent.observation;
      // Filter out empty or technical observations if needed, but generally allow conversational flow
      if (!observation || observation.length < 5) return;

      setMessages(prev => {
        const lastMsg = prev[prev.length - 1];
        if (lastMsg.text.includes(observation)) return prev;
        return [...prev, { role: 'system', text: `AI: ${observation}` }];
      });
    }
  }, [latestReport]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isProcessing) return;

    const text = input.trim();
    setMessages(prev => [...prev, { role: 'user', text }]);
    onSendMessage(text);
    setInput('');
  };

  const riskLevel = latestReport?.mental_wellbeing_agent.risk_level || 'none';

  return (
    <div className="flex flex-col h-[400px] bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-2xl transition-all">
      <div className="p-4 border-b border-slate-800 bg-slate-950/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <HeartPulse className={`w-4 h-4 ${riskLevel === 'high' ? 'text-red-500 animate-bounce' :
              riskLevel === 'medium' ? 'text-orange-500 animate-pulse' :
                'text-emerald-500'
            }`} />
          <h3 className="text-xs font-black uppercase text-slate-300 tracking-wider">Well-Being Engine</h3>
        </div>

        <div className="flex items-center gap-2">
          <div className={`px-2 py-1 rounded-md flex items-center gap-1.5 transition-all duration-500 ${isProcessing ? 'bg-indigo-500/20 animate-pulse border border-indigo-500/30' : 'bg-slate-800 border border-slate-700'
            }`}>
            <Activity className={`w-3 h-3 ${isProcessing ? 'text-indigo-400' : 'text-slate-500'}`} />
            <span className="text-[8px] font-black uppercase text-slate-300 tracking-tighter">
              {isProcessing ? 'Detecting Mood Swings...' : `Sentiment: ${riskLevel === 'none' ? 'Stable' : riskLevel}`}
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-3 rounded-2xl text-[11px] leading-relaxed transition-all ${m.role === 'user'
                ? 'bg-indigo-600 text-white rounded-br-none shadow-lg'
                : m.text.startsWith('AI Observation')
                  ? 'bg-slate-950 text-indigo-300 border border-indigo-500/30 rounded-bl-none font-medium italic shadow-[0_0_15px_rgba(79,70,229,0.1)]'
                  : 'bg-slate-800 text-slate-300 rounded-bl-none border border-slate-700'
              }`}>
              {m.text}
            </div>
          </div>
        ))}
        {isProcessing && (
          <div className="flex justify-start">
            <div className="bg-slate-800 p-3 rounded-2xl rounded-bl-none border border-slate-700 flex items-center gap-2">
              <BrainCircuit className="w-3 h-3 text-indigo-400 animate-spin" />
              <div className="flex gap-1">
                <div className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce" />
                <div className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1 h-1 bg-indigo-500 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-3 bg-slate-950 border-t border-slate-800">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="How are you feeling right now?"
            className="w-full bg-slate-900 border border-slate-700 rounded-full py-2.5 pl-4 pr-12 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 placeholder:text-slate-600 transition-all"
          />
          <button
            type="submit"
            disabled={isProcessing}
            className="absolute right-1.5 top-1.5 p-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-full text-white transition-all disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="mt-2 flex items-center gap-1 px-1">
          <Sparkles className="w-3 h-3 text-indigo-500 animate-pulse" />
          <span className="text-[8px] text-slate-600 font-bold uppercase tracking-widest">Vision-linked Sentiment Analysis active</span>
        </div>
      </form>
    </div>
  );
};

export default ChatInterface;
