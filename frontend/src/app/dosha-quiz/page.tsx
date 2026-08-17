'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ShoppingCart, Leaf, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import { useCartStore } from '@/store/useCartStore';
import api from '@/lib/axios';

// ─── Quiz Questions ────────────────────────────────────────────────────────────
const QUESTIONS = [
  {
    id: 1,
    question: 'What best describes your body frame?',
    options: [
      { text: 'Thin, light, find it hard to gain weight', dosha: 'vata' },
      { text: 'Medium, athletic, gain or lose weight easily', dosha: 'pitta' },
      { text: 'Broad, sturdy, gain weight easily', dosha: 'kapha' },
    ],
  },
  {
    id: 2,
    question: 'How would you describe your skin?',
    options: [
      { text: 'Dry, rough, or thin — tends to crack', dosha: 'vata' },
      { text: 'Warm, oily in the T-zone, sensitive to sun', dosha: 'pitta' },
      { text: 'Thick, smooth, pale, and cool to touch', dosha: 'kapha' },
    ],
  },
  {
    id: 3,
    question: 'What is your appetite and digestion like?',
    options: [
      { text: 'Irregular — sometimes hungry, sometimes not', dosha: 'vata' },
      { text: 'Strong — I get irritable if I skip meals', dosha: 'pitta' },
      { text: 'Slow — I can easily skip meals', dosha: 'kapha' },
    ],
  },
  {
    id: 4,
    question: 'How do you sleep?',
    options: [
      { text: 'Light sleeper, wake up easily, often restless', dosha: 'vata' },
      { text: 'Moderate — fall asleep easily but wake for water', dosha: 'pitta' },
      { text: 'Deep, sound sleeper — hard to wake up', dosha: 'kapha' },
    ],
  },
  {
    id: 5,
    question: 'How do you handle stress?',
    options: [
      { text: 'I get anxious, worried, or fearful', dosha: 'vata' },
      { text: 'I get frustrated, irritable, or controlling', dosha: 'pitta' },
      { text: 'I withdraw, become quiet, or feel depressed', dosha: 'kapha' },
    ],
  },
  {
    id: 6,
    question: 'What is your natural energy level like?',
    options: [
      { text: 'Bursts of energy then fatigue — variable', dosha: 'vata' },
      { text: 'Consistent and focused — goal-oriented', dosha: 'pitta' },
      { text: 'Steady but slow — I build energy gradually', dosha: 'kapha' },
    ],
  },
  {
    id: 7,
    question: 'How is your memory and learning style?',
    options: [
      { text: 'Quick to learn, quick to forget', dosha: 'vata' },
      { text: 'Sharp memory, detail-oriented', dosha: 'pitta' },
      { text: 'Slow to learn but once learned, never forget', dosha: 'kapha' },
    ],
  },
  {
    id: 8,
    question: 'Which weather do you prefer?',
    options: [
      { text: 'Warm and humid — I dislike cold and wind', dosha: 'vata' },
      { text: 'Cool — I dislike hot and humid weather', dosha: 'pitta' },
      { text: 'Warm and dry — I dislike cold and damp', dosha: 'kapha' },
    ],
  },
  {
    id: 9,
    question: 'How would friends describe your personality?',
    options: [
      { text: 'Talkative, enthusiastic, creative, and spontaneous', dosha: 'vata' },
      { text: 'Ambitious, focused, decisive, and intense', dosha: 'pitta' },
      { text: 'Calm, patient, loyal, and nurturing', dosha: 'kapha' },
    ],
  },
  {
    id: 10,
    question: 'What health concerns do you experience most often?',
    options: [
      { text: 'Dry skin, constipation, anxiety, joint pain', dosha: 'vata' },
      { text: 'Acidity, inflammation, skin rashes, anger', dosha: 'pitta' },
      { text: 'Weight gain, congestion, lethargy, water retention', dosha: 'kapha' },
    ],
  },
];

// ─── Dosha Visual Config ──────────────────────────────────────────────────────
const DOSHA_CONFIG: Record<string, { color: string; bg: string; border: string; text: string; gradient: string }> = {
  VATA: { color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-300', text: 'text-blue-800', gradient: 'from-blue-400 to-indigo-600' },
  PITTA: { color: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-300', text: 'text-orange-800', gradient: 'from-orange-400 to-red-600' },
  KAPHA: { color: 'text-green-700', bg: 'bg-green-50', border: 'border-green-300', text: 'text-green-800', gradient: 'from-green-400 to-teal-600' },
  TRIDOSHIC: { color: 'text-purple-700', bg: 'bg-purple-50', border: 'border-purple-300', text: 'text-purple-800', gradient: 'from-purple-400 to-indigo-600' },
};

type DoshaResult = {
  dominantDosha: string;
  name: string;
  emoji: string;
  tagline: string;
  description: string;
  dietTips: string[];
  lifestyleTips: string[];
  recommendedProducts: Array<{
    id: string; name: string; slug: string;
    price: number; discountPrice: number | null;
    imageUrls: string[]; doshaType: string;
  }>;
};

export default function DoshaQuizPage() {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [quizStarted, setQuizStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DoshaResult | null>(null);
  const [direction, setDirection] = useState(1);
  const addItem = useCartStore((s) => s.addItem);

  const question = QUESTIONS[currentQ];
  const progress = ((currentQ) / QUESTIONS.length) * 100;

  const handleSelect = (dosha: string) => {
    setSelectedOption(dosha);
  };

  const handleNext = async () => {
    if (!selectedOption) return;

    const newAnswers = { ...answers, [currentQ]: selectedOption };
    setAnswers(newAnswers);
    setDirection(1);

    if (currentQ < QUESTIONS.length - 1) {
      setSelectedOption(null);
      setCurrentQ((q) => q + 1);
    } else {
      // Submit quiz
      const scores = { vataScore: 0, pittaScore: 0, kaphaScore: 0 };
      Object.values(newAnswers).forEach((d) => {
        if (d === 'vata') scores.vataScore++;
        if (d === 'pitta') scores.pittaScore++;
        if (d === 'kapha') scores.kaphaScore++;
      });

      setLoading(true);
      try {
        const { data } = await api.post('/quiz/submit', scores);
        if (data.success) setResult(data.data);
      } catch (err) {
        // fallback: calculate locally
        const max = Math.max(scores.vataScore, scores.pittaScore, scores.kaphaScore);
        const leaders = [scores.vataScore === max, scores.pittaScore === max, scores.kaphaScore === max].filter(Boolean).length;
        const dominantDosha = leaders > 1 ? 'TRIDOSHIC' : scores.vataScore === max ? 'VATA' : scores.pittaScore === max ? 'PITTA' : 'KAPHA';
        setResult({ dominantDosha, name: dominantDosha, emoji: '✨', tagline: 'Your Dosha', description: '', dietTips: [], lifestyleTips: [], recommendedProducts: [] });
      } finally {
        setLoading(false);
      }
    }
  };

  const handleBack = () => {
    if (currentQ > 0) {
      setDirection(-1);
      setCurrentQ((q) => q - 1);
      setSelectedOption(answers[currentQ - 1] || null);
    }
  };

  // ── Intro Screen ──────────────────────────────────────────────────────────────
  if (!quizStarted) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-gradient-to-br from-primary/5 via-ivory to-secondary/5 pt-24 pb-20">
          <div className="container-brand max-w-3xl text-center">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="w-24 h-24 bg-primary rounded-3xl flex items-center justify-center mx-auto shadow-lg text-5xl">🌿</div>
              <div>
                <span className="inline-block px-4 py-1.5 bg-secondary/10 text-secondary rounded-full text-sm font-bold uppercase tracking-wider mb-4">Free Assessment</span>
                <h1 className="font-heading text-5xl text-primary font-bold mb-4">Discover Your Dosha</h1>
                <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                  Answer 10 simple questions about your body, mind, and habits. In 2 minutes, discover your unique Ayurvedic constitution and get personalised diet, lifestyle, and product recommendations.
                </p>
              </div>
              <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
                {[{ e: '💨', n: 'Vata', d: 'Air & Space' }, { e: '🔥', n: 'Pitta', d: 'Fire & Water' }, { e: '🌊', n: 'Kapha', d: 'Earth & Water' }].map((d) => (
                  <div key={d.n} className="bg-white border border-border rounded-2xl p-4 text-center shadow-sm">
                    <div className="text-3xl mb-2">{d.e}</div>
                    <div className="font-bold text-foreground text-sm">{d.n}</div>
                    <div className="text-xs text-muted-foreground">{d.d}</div>
                  </div>
                ))}
              </div>
              <button onClick={() => setQuizStarted(true)} className="px-10 py-4 bg-primary hover:bg-primary/90 text-white font-bold rounded-2xl shadow-lg shadow-primary/30 text-lg transition-all hover:-translate-y-0.5 flex items-center gap-2 mx-auto">
                Start Quiz <ArrowRight className="w-5 h-5" />
              </button>
              <p className="text-xs text-muted-foreground">10 questions • 2 minutes • 100% free</p>
            </motion.div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // ── Loading Screen ────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-ivory flex items-center justify-center pt-24">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-6" />
            <h2 className="font-heading text-2xl text-primary font-bold mb-2">Analysing Your Responses...</h2>
            <p className="text-muted-foreground">Calculating your unique Ayurvedic constitution 🌿</p>
          </motion.div>
        </main>
        <Footer />
      </>
    );
  }

  // ── Results Screen ────────────────────────────────────────────────────────────
  if (result) {
    const cfg = DOSHA_CONFIG[result.dominantDosha] || DOSHA_CONFIG.TRIDOSHIC;

    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-ivory pt-24 pb-20">
          <div className="container-brand max-w-4xl">
            {/* Result Hero */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={`rounded-3xl bg-gradient-to-br ${cfg.gradient} p-10 text-white mb-8 text-center shadow-xl overflow-hidden relative`}>
              <div className="absolute inset-0 opacity-10 pointer-events-none">
                <svg viewBox="0 0 600 300" className="w-full h-full"><circle cx="500" cy="50" r="200" fill="none" stroke="white" strokeWidth="2" /></svg>
              </div>
              <div className="relative z-10">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.5, delay: 0.3 }} className="text-7xl mb-4">{result.emoji}</motion.div>
                <p className="text-white/70 uppercase tracking-widest text-sm font-semibold mb-2">Your Dominant Dosha</p>
                <h1 className="font-heading text-5xl font-bold mb-2">{result.name}</h1>
                <p className="text-white/80 text-lg">{result.tagline}</p>
              </div>
            </motion.div>

            {/* Description */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="bg-white rounded-2xl p-8 shadow-card mb-6 border border-border">
              <p className="text-muted-foreground text-lg leading-relaxed">{result.description}</p>
            </motion.div>

            {/* Tips Grid */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl p-6 shadow-card border border-border">
                <h2 className="font-heading font-bold text-xl text-foreground mb-4 flex items-center gap-2">🥗 Diet Recommendations</h2>
                <ul className="space-y-3">
                  {result.dietTips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                      <span className={`w-5 h-5 rounded-full ${cfg.bg} ${cfg.color} flex-shrink-0 flex items-center justify-center text-xs font-bold mt-0.5`}>{i + 1}</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }} className="bg-white rounded-2xl p-6 shadow-card border border-border">
                <h2 className="font-heading font-bold text-xl text-foreground mb-4 flex items-center gap-2">🧘 Lifestyle Tips</h2>
                <ul className="space-y-3">
                  {result.lifestyleTips.map((tip, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                      <span className={`w-5 h-5 rounded-full ${cfg.bg} ${cfg.color} flex-shrink-0 flex items-center justify-center text-xs font-bold mt-0.5`}>{i + 1}</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>

            {/* Recommended Products */}
            {result.recommendedProducts.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="font-heading text-2xl font-bold text-foreground">Recommended for You</h2>
                  <Link href="/products" className="text-primary text-sm font-semibold hover:underline">View All</Link>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
                  {result.recommendedProducts.map((p) => (
                    <div key={p.id} className="flex-shrink-0 w-52 bg-white rounded-2xl border border-border shadow-card overflow-hidden group hover:shadow-card-hover transition-all">
                      <div className="h-36 bg-ivory overflow-hidden">
                        {p.imageUrls?.[0] ? (
                          <img src={p.imageUrls[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-4xl">🌿</div>
                        )}
                      </div>
                      <div className="p-3">
                        <h3 className="font-semibold text-xs text-foreground leading-tight mb-2 line-clamp-2">{p.name}</h3>
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            {p.discountPrice ? (
                              <>
                                <span className="text-primary font-bold text-sm">₹{Number(p.discountPrice).toLocaleString('en-IN')}</span>
                                <span className="text-muted-foreground text-xs line-through ml-1">₹{Number(p.price).toLocaleString('en-IN')}</span>
                              </>
                            ) : (
                              <span className="text-primary font-bold text-sm">₹{Number(p.price).toLocaleString('en-IN')}</span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => addItem({ id: p.id, name: p.name, price: Number(p.price), discountPrice: p.discountPrice ? Number(p.discountPrice) : null, imageUrl: p.imageUrls?.[0] || '', slug: p.slug, doshaType: p.doshaType })}
                          className="w-full py-1.5 bg-primary text-white rounded-lg text-xs font-semibold hover:bg-primary/90 transition-colors flex items-center justify-center gap-1"
                        >
                          <ShoppingCart className="w-3 h-3" /> Add to Cart
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* CTAs */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-8 flex flex-wrap gap-4 justify-center">
              <Link href="/book" className="px-8 py-3 bg-primary text-white font-bold rounded-xl shadow-lg hover:-translate-y-0.5 transition-all">
                Book a Consultation
              </Link>
              <button onClick={() => { setResult(null); setCurrentQ(0); setAnswers({}); setSelectedOption(null); setQuizStarted(false); }} className="px-8 py-3 bg-white border border-border text-foreground font-bold rounded-xl hover:border-primary/40 transition-all">
                Retake Quiz
              </button>
            </motion.div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // ── Quiz Screen ───────────────────────────────────────────────────────────────
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-br from-primary/5 via-ivory to-secondary/5 pt-24 pb-20 flex items-center">
        <div className="container-brand max-w-2xl w-full">
          {/* Progress */}
          <div className="mb-8">
            <div className="flex justify-between text-sm font-semibold text-muted-foreground mb-2">
              <span>Question {currentQ + 1} of {QUESTIONS.length}</span>
              <span>{Math.round(progress)}% complete</span>
            </div>
            <div className="w-full h-2 bg-border rounded-full overflow-hidden">
              <motion.div className="h-full bg-gradient-to-r from-primary to-secondary rounded-full" animate={{ width: `${progress}%` }} transition={{ ease: 'easeOut', duration: 0.4 }} />
            </div>
          </div>

          {/* Question Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQ}
              initial={{ opacity: 0, x: direction * 80 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -80 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <div className="bg-white rounded-3xl shadow-card border border-border p-8 mb-6">
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-9 h-9 bg-primary text-white rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0">{currentQ + 1}</span>
                  <h2 className="font-heading text-xl font-bold text-foreground">{question.question}</h2>
                </div>

                <div className="space-y-3">
                  {question.options.map((opt, i) => (
                    <motion.button
                      key={i}
                      onClick={() => handleSelect(opt.dosha)}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className={`w-full text-left px-5 py-4 rounded-2xl border-2 transition-all font-medium text-sm ${
                        selectedOption === opt.dosha
                          ? 'border-primary bg-primary/5 text-primary shadow-sm'
                          : 'border-border bg-ivory hover:border-primary/40 text-foreground'
                      }`}
                    >
                      <span className="mr-3 text-muted-foreground">{String.fromCharCode(65 + i)}.</span>
                      {opt.text}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Navigation */}
              <div className="flex justify-between items-center">
                <button onClick={handleBack} disabled={currentQ === 0} className="flex items-center gap-2 px-5 py-3 bg-white border border-border rounded-xl font-semibold text-sm hover:border-primary/40 transition-all disabled:opacity-40">
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>

                <button
                  onClick={handleNext}
                  disabled={!selectedOption}
                  className="flex items-center gap-2 px-8 py-3 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  {currentQ === QUESTIONS.length - 1 ? (
                    <>See Results <Leaf className="w-4 h-4" /></>
                  ) : (
                    <>Next <ChevronRight className="w-4 h-4" /></>
                  )}
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
      <Footer />
    </>
  );
}
