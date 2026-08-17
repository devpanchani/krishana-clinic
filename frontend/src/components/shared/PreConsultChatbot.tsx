'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, ChevronRight, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { usePreConsultStore } from '@/store/usePreConsultStore';
import { useAuthStore } from '@/store/useAuthStore';

// ─── Chatbot Steps ────────────────────────────────────────────────────────────
type Step = 'idle' | 'concern' | 'duration' | 'severity' | 'medicines' | 'allergies' | 'done';

const CONCERNS = [
  '🌊 Digestive Issues', '🔥 Acidity / Heartburn', '💨 Stress / Anxiety',
  '🦴 Joint / Back Pain', '🌿 Skin / Hair Problems', '⚡ Fatigue / Low Energy',
  '😴 Sleep Problems', '⚖️ Weight Management', '🤧 Cold / Allergies', '📋 Other',
];

const DURATIONS = [
  'Just started (< 1 week)', 'A few weeks (1–4 weeks)',
  'A few months (1–6 months)', 'More than 6 months',
];

// ─── Chat Message Types ───────────────────────────────────────────────────────
interface Message {
  id: number;
  from: 'bot' | 'user';
  text: string;
}

let msgId = 0;
function botMsg(text: string): Message { return { id: ++msgId, from: 'bot', text }; }
function userMsg(text: string): Message { return { id: ++msgId, from: 'user', text }; }

export default function PreConsultChatbot() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>('idle');
  const [messages, setMessages] = useState<Message[]>([]);
  const [data, setData] = useState({ concern: '', duration: '', severity: 5, medicines: '', allergies: '' });
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { setData: storeData } = usePreConsultStore();
  const { isAuthenticated } = useAuthStore();

  const addMessage = (msg: Message) => setMessages((prev) => [...prev, msg]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initialize on open
  const handleOpen = () => {
    setOpen(true);
    if (step === 'idle') {
      setStep('concern');
      setTimeout(() => {
        addMessage(botMsg('Namaste! 🙏 I\'m your Ayurvedic health assistant.'));
        setTimeout(() => addMessage(botMsg('Let me gather some information before your consultation with Dr. Patel.')), 600);
        setTimeout(() => addMessage(botMsg('What is your primary health concern today?')), 1200);
      }, 300);
    }
  };

  const handleConcernSelect = (concern: string) => {
    addMessage(userMsg(concern));
    setData((d) => ({ ...d, concern }));
    setStep('duration');
    setTimeout(() => addMessage(botMsg('Got it! How long have you been experiencing this?')), 400);
  };

  const handleDurationSelect = (duration: string) => {
    addMessage(userMsg(duration));
    setData((d) => ({ ...d, duration }));
    setStep('severity');
    setTimeout(() => addMessage(botMsg('On a scale of 1–10, how severe is your discomfort? (use the slider below)')), 400);
  };

  const handleSeveritySubmit = () => {
    addMessage(userMsg(`Severity: ${data.severity}/10`));
    setStep('medicines');
    setTimeout(() => addMessage(botMsg('Are you currently taking any medicines or supplements? (type "None" if not)')), 400);
  };

  const handleTextSubmit = () => {
    if (!input.trim()) return;
    const text = input.trim();
    setInput('');

    if (step === 'medicines') {
      addMessage(userMsg(text));
      setData((d) => ({ ...d, medicines: text }));
      setStep('allergies');
      setTimeout(() => addMessage(botMsg('Do you have any known allergies? (type "None" if not)')), 400);
    } else if (step === 'allergies') {
      addMessage(userMsg(text));
      setData((d) => ({ ...d, allergies: text }));
      setStep('done');

      const finalData = { ...data, allergies: text };
      storeData(finalData);

      setTimeout(() => addMessage(botMsg('Thank you for sharing that! 🌿')), 400);
      setTimeout(() => addMessage(botMsg('Your information has been saved. Dr. Patel will review it before your consultation.')), 900);
      setTimeout(() => addMessage(botMsg('Would you like to book your consultation now?')), 1400);
    }
  };

  const handleBookNow = () => {
    router.push('/book');
    setOpen(false);
  };

  const reset = () => {
    setStep('idle');
    setMessages([]);
    setData({ concern: '', duration: '', severity: 5, medicines: '', allergies: '' });
    setInput('');
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        id="preconsult-chatbot-btn"
        onClick={handleOpen}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-primary hover:bg-primary/90 text-white rounded-full shadow-xl flex items-center justify-center transition-all"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        animate={open ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }}
      >
        <MessageCircle className="w-6 h-6" />
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-secondary rounded-full border-2 border-white" />
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 w-[360px] max-h-[580px] bg-white rounded-3xl shadow-2xl border border-border flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-primary px-5 py-4 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center text-lg">🌿</div>
                <div>
                  <p className="text-white font-bold text-sm">Health Assistant</p>
                  <p className="text-white/70 text-xs">Krishna Ayurved</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={reset} className="text-white/60 hover:text-white text-xs transition-colors px-2 py-1 rounded-lg hover:bg-white/10">Reset</button>
                <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white transition-colors w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-ivory/30">
              <AnimatePresence initial={false}>
                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      msg.from === 'user'
                        ? 'bg-primary text-white rounded-br-sm'
                        : 'bg-white text-foreground border border-border rounded-bl-sm shadow-sm'
                    }`}>
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              <div ref={bottomRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 border-t border-border bg-white flex-shrink-0">
              {/* Concern selection */}
              {step === 'concern' && (
                <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto">
                  {CONCERNS.map((c) => (
                    <button key={c} onClick={() => handleConcernSelect(c)} className="text-left px-3 py-2 bg-ivory hover:bg-primary/5 border border-border hover:border-primary/30 rounded-xl text-xs font-medium text-foreground transition-all">
                      {c}
                    </button>
                  ))}
                </div>
              )}

              {/* Duration selection */}
              {step === 'duration' && (
                <div className="space-y-1.5">
                  {DURATIONS.map((d) => (
                    <button key={d} onClick={() => handleDurationSelect(d)} className="w-full text-left px-3 py-2.5 bg-ivory hover:bg-primary/5 border border-border hover:border-primary/30 rounded-xl text-xs font-medium text-foreground transition-all flex items-center justify-between">
                      {d} <ChevronRight className="w-3 h-3 text-muted-foreground" />
                    </button>
                  ))}
                </div>
              )}

              {/* Severity slider */}
              {step === 'severity' && (
                <div className="space-y-3">
                  <div className="flex justify-between text-xs text-muted-foreground px-1">
                    <span>Mild</span>
                    <span className="font-bold text-primary text-base">{data.severity}/10</span>
                    <span>Severe</span>
                  </div>
                  <input
                    type="range" min={1} max={10} value={data.severity}
                    onChange={(e) => setData((d) => ({ ...d, severity: Number(e.target.value) }))}
                    className="w-full accent-primary"
                  />
                  <button onClick={handleSeveritySubmit} className="w-full py-2.5 bg-primary text-white rounded-xl text-sm font-bold hover:bg-primary/90 transition-colors">
                    Confirm Severity
                  </button>
                </div>
              )}

              {/* Text input for medicines & allergies */}
              {(step === 'medicines' || step === 'allergies') && (
                <div className="flex gap-2">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleTextSubmit()}
                    placeholder={step === 'medicines' ? 'e.g. Aspirin, Vitamin D...' : 'e.g. Penicillin, pollen...'}
                    className="flex-1 bg-ivory border border-border rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 outline-none"
                    autoFocus
                  />
                  <button onClick={handleTextSubmit} className="w-10 h-10 bg-primary rounded-xl text-white flex items-center justify-center hover:bg-primary/90 transition-colors flex-shrink-0">
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Done — Book button */}
              {step === 'done' && (
                <button onClick={handleBookNow} className="w-full py-3 bg-secondary hover:bg-secondary/90 text-white font-bold rounded-xl text-sm transition-colors shadow-md">
                  📅 Book My Consultation
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
