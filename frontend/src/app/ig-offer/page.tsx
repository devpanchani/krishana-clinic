'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Leaf, Phone, User, Activity, AlertCircle } from 'lucide-react';
import api from '@/lib/axios';
import Link from 'next/link';

export default function IgOfferPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    age: '',
    concern: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || formData.phone.length < 10) {
      setError('Please provide a valid name and phone number.');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      await api.post('/leads', {
        name: formData.name,
        phone: formData.phone,
        age: formData.age ? Number(formData.age) : undefined,
        concern: formData.concern,
        source: 'IG_STORY_OFFER',
      });
      
      setStep(2);
    } catch (err) {
      console.error('Lead submission error:', err);
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-ivory flex flex-col items-center sm:py-12">
      {/* Mobile container to enforce app-like feel on desktop too */}
      <div className="w-full max-w-[480px] bg-white min-h-screen sm:min-h-0 sm:rounded-[40px] sm:shadow-2xl relative overflow-hidden flex flex-col">
        
        {/* Header Graphic */}
        <div className="relative h-64 bg-primary overflow-hidden flex-shrink-0 flex items-center justify-center rounded-b-[40px]">
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <svg viewBox="0 0 400 300" className="w-full h-full">
              <circle cx="300" cy="50" r="150" fill="none" stroke="#C9A84C" strokeWidth="2" />
              <circle cx="50" cy="250" r="100" fill="none" stroke="#C9A84C" strokeWidth="1" />
            </svg>
          </div>
          
          <div className="relative z-10 text-center px-6">
            <motion.div 
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.5 }}
              className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/20 shadow-lg"
            >
              <span className="text-4xl">🌿</span>
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="font-heading text-3xl text-white font-bold leading-tight"
            >
              Discover Your<br/>Healing Blueprint
            </motion.h1>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 sm:p-8 flex flex-col relative z-20 -mt-6">
          <AnimatePresence mode="wait">
            
            {/* Step 1: Form */}
            {step === 1 && (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="flex-1 flex flex-col"
              >
                <div className="bg-white rounded-3xl p-6 shadow-card border border-border mb-6">
                  <p className="text-sm font-semibold text-secondary uppercase tracking-wider mb-2 text-center">Exclusive Offer</p>
                  <p className="text-muted-foreground text-center text-sm leading-relaxed mb-6">
                    Book a personalized Ayurvedic consultation with <strong>Dr. Bharatiben Patel</strong> (10+ Years Exp).
                  </p>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                      <div className="bg-red-50 text-red-600 p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        {error}
                      </div>
                    )}

                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <User className="w-5 h-5 text-muted-foreground/60" />
                      </div>
                      <input 
                        type="text" 
                        required
                        placeholder="Your Full Name *" 
                        className="w-full bg-ivory border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary/30 transition-all text-sm font-medium"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                      />
                    </div>

                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Phone className="w-5 h-5 text-muted-foreground/60" />
                      </div>
                      <input 
                        type="tel" 
                        required
                        placeholder="WhatsApp Number *" 
                        className="w-full bg-ivory border-none rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-primary/30 transition-all text-sm font-medium"
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="relative">
                        <input 
                          type="number" 
                          placeholder="Age (Optional)" 
                          className="w-full bg-ivory border-none rounded-2xl py-4 px-4 focus:ring-2 focus:ring-primary/30 transition-all text-sm font-medium"
                          value={formData.age}
                          onChange={(e) => setFormData({...formData, age: e.target.value})}
                        />
                      </div>
                      <div className="relative">
                        <select 
                          className="w-full bg-ivory border-none rounded-2xl py-4 px-4 focus:ring-2 focus:ring-primary/30 transition-all text-sm font-medium appearance-none text-muted-foreground"
                          value={formData.concern}
                          onChange={(e) => setFormData({...formData, concern: e.target.value})}
                        >
                          <option value="">Concern...</option>
                          <option value="Digestion">Digestion</option>
                          <option value="Skin/Hair">Skin/Hair</option>
                          <option value="Joint Pain">Joint Pain</option>
                          <option value="Stress/Sleep">Stress/Sleep</option>
                          <option value="Weight Management">Weight</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    <button 
                      type="submit" 
                      disabled={loading}
                      className="w-full bg-secondary hover:bg-secondary/90 text-white font-bold rounded-2xl py-4 shadow-lg shadow-secondary/30 transition-all active:scale-95 flex justify-center items-center gap-2 mt-2"
                    >
                      {loading ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>Claim Consultation <Leaf className="w-4 h-4" /></>
                      )}
                    </button>
                    <p className="text-[10px] text-center text-muted-foreground/60 mt-4">
                      By submitting, you agree to receive messages via WhatsApp. 100% secure.
                    </p>
                  </form>
                </div>
              </motion.div>
            )}

            {/* Step 2: Success */}
            {step === 2 && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex-1 flex flex-col items-center justify-center text-center py-10"
              >
                <motion.div
                  initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", bounce: 0.6, delay: 0.2 }}
                  className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-500 mb-6 mx-auto shadow-lg shadow-green-100"
                >
                  <CheckCircle2 className="w-12 h-12" />
                </motion.div>
                
                <h2 className="font-heading text-3xl text-primary font-bold mb-3">Request Received!</h2>
                <p className="text-muted-foreground text-sm leading-relaxed mb-8">
                  Thank you, <strong>{formData.name}</strong>. Our clinic assistant will reach out to you on WhatsApp within 24 hours to schedule your consultation with Dr. Patel.
                </p>

                <div className="bg-ivory rounded-2xl p-6 w-full text-left mb-8 border border-border">
                  <h3 className="font-bold text-sm text-foreground mb-4 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-primary" /> What to expect next:
                  </h3>
                  <ul className="text-xs text-muted-foreground space-y-3">
                    <li className="flex gap-2">
                      <span className="text-secondary font-bold">1.</span> We will confirm your preferred timing via WhatsApp.
                    </li>
                    <li className="flex gap-2">
                      <span className="text-secondary font-bold">2.</span> You will receive a link to our Dosha Quiz.
                    </li>
                    <li className="flex gap-2">
                      <span className="text-secondary font-bold">3.</span> Dr. Patel will assess your profile during the consult.
                    </li>
                  </ul>
                </div>

                <Link href="/" className="text-sm font-bold text-primary hover:underline">
                  ← Return to Website
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </main>
  );
}
