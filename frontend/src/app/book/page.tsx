'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/style.css';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import { useAuthStore } from '@/store/useAuthStore';
import { usePreConsultStore } from '@/store/usePreConsultStore';
import api from '@/lib/axios';

// ─── Types ────────────────────────────────────────────────────────────────────
interface TimeSlot {
  startTime: string;
  endTime: string;
  label: string;
  available: boolean;
}

// ─── Zod schema for pre-consult form ─────────────────────────────────────────
const preConsultSchema = z.object({
  symptoms: z.string().min(10, 'Please describe your symptoms (at least 10 characters)'),
  durationOfSymptoms: z.string().min(1, 'Please mention duration'),
  severity: z.number().min(1).max(10),
  currentMedicines: z.string().optional(),
  allergies: z.string().optional(),
});
type PreConsultFormData = z.infer<typeof preConsultSchema>;

// ─── Doctor ID (Dr. Bharatiben Patel — seeded) ───────────────────────────────
const DOCTOR_ID = process.env.NEXT_PUBLIC_DOCTOR_ID || '';

// ─── Step indicator ───────────────────────────────────────────────────────────
const STEPS = [
  { label: 'Type',     icon: '🏥' },
  { label: 'Date',     icon: '📅' },
  { label: 'Time',     icon: '⏰' },
  { label: 'Details',  icon: '📋' },
  { label: 'Confirm',  icon: '✅' },
  { label: 'Done',     icon: '🎉' },
];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-center mb-10 gap-0">
      {STEPS.map((step, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={i} className="flex items-center">
            <motion.div
              className={`flex flex-col items-center`}
              animate={{ opacity: 1 }}
              initial={{ opacity: 0.4 }}
            >
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all duration-300 ${
                  done
                    ? 'bg-primary border-primary text-white'
                    : active
                    ? 'bg-white border-primary text-primary shadow-md ring-4 ring-primary/20'
                    : 'bg-white border-border text-muted-foreground'
                }`}
              >
                {done ? '✓' : <span className="text-base">{step.icon}</span>}
              </div>
              <span
                className={`text-[10px] mt-1 font-medium hidden sm:block ${
                  active ? 'text-primary' : done ? 'text-primary/60' : 'text-muted-foreground'
                }`}
              >
                {step.label}
              </span>
            </motion.div>
            {i < STEPS.length - 1 && (
              <div className={`w-8 sm:w-14 h-0.5 mb-4 transition-colors duration-300 ${done ? 'bg-primary' : 'bg-border'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function BookPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { data: chatbotData, clearData: clearChatbotData } = usePreConsultStore();
  const [step, setStep] = useState(0);
  const [consultType, setConsultType] = useState<'ONLINE' | 'OFFLINE' | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingResult, setBookingResult] = useState<{
    id: string;
    tokenNumber?: number;
    meetingLink?: string;
    date: string;
    startTime: string;
    type: string;
  } | null>(null);

  // Pre-consult form
  const {
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<PreConsultFormData>({
    resolver: zodResolver(preConsultSchema),
    defaultValues: { severity: 5 },
  });
  const severityValue = watch('severity');

  // ─── Pre-fill from chatbot if available ─────────────────────────────────
  useEffect(() => {
    if (chatbotData) {
      setValue('symptoms', chatbotData.concern);
      setValue('durationOfSymptoms', chatbotData.duration);
      setValue('severity', chatbotData.severity);
      if (chatbotData.medicines) setValue('currentMedicines', chatbotData.medicines);
      if (chatbotData.allergies) setValue('allergies', chatbotData.allergies);
    }
  }, [chatbotData, setValue]);

  // ─── Redirect if not authenticated ───────────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/');
    }
  }, [isAuthenticated, router]);

  // ─── Fetch slots when date selected ──────────────────────────────────────
  const fetchSlots = useCallback(async (date: Date) => {
    setSlotsLoading(true);
    setSlots([]);
    try {
      const dateStr = date.toISOString().split('T')[0];
      const params: Record<string, string> = { date: dateStr };
      if (DOCTOR_ID) params.doctorId = DOCTOR_ID;
      const { data } = await api.get('/appointments/slots', { params });
      setSlots(data.data?.slots || []);
    } catch {
      setSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  }, []);

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    if (date) {
      fetchSlots(date);
      setStep(2);
    }
  };

  // ─── Disable past dates & Sundays ────────────────────────────────────────
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const isDayDisabled = (date: Date) => {
    return date < today || date.getDay() === 0; // 0 = Sunday
  };

  // ─── Book appointment ─────────────────────────────────────────────────────
  const onConfirm = handleSubmit(async (preConsultData) => {
    if (!selectedDate || !selectedSlot || !consultType) return;
    setBookingLoading(true);
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const payload: Record<string, unknown> = {
        type: consultType,
        date: dateStr,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        ...(DOCTOR_ID && { doctorId: DOCTOR_ID }),
        ...(consultType === 'ONLINE' && {
          symptoms: preConsultData.symptoms,
          durationOfSymptoms: preConsultData.durationOfSymptoms,
          severity: preConsultData.severity,
          currentMedicines: preConsultData.currentMedicines,
          allergies: preConsultData.allergies,
        }),
      };
      const { data } = await api.post('/appointments/book', payload);
      setBookingResult({
        id: data.data.id,
        tokenNumber: data.data.tokenNumber,
        meetingLink: data.data.meetingLink,
        date: dateStr,
        startTime: selectedSlot.startTime,
        type: consultType,
      });
      setStep(5);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      alert(msg || 'Booking failed. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  });

  // Confirm step (no pre-consult, offline)
  const onConfirmOffline = async () => {
    if (!selectedDate || !selectedSlot || !consultType) return;
    setBookingLoading(true);
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const payload: Record<string, unknown> = {
        type: consultType,
        date: dateStr,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        ...(DOCTOR_ID && { doctorId: DOCTOR_ID }),
      };
      const { data } = await api.post('/appointments/book', payload);
      setBookingResult({
        id: data.data.id,
        tokenNumber: data.data.tokenNumber,
        meetingLink: data.data.meetingLink,
        date: dateStr,
        startTime: selectedSlot.startTime,
        type: consultType,
      });
      setStep(5);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      alert(msg || 'Booking failed. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (!isAuthenticated) return null;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-ivory pt-24 pb-20">
        {/* ── Page Hero ───────────────────────────────────────────────────────── */}
        <section className="relative bg-primary pt-16 pb-24 mb-12 overflow-hidden">
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full border border-white/10 -translate-y-1/2 translate-x-1/3 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full border border-white/10 translate-y-1/3 -translate-x-1/3 pointer-events-none" />
          
          {/* Floating leaves */}
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute text-white/10 text-5xl pointer-events-none select-none"
              style={{
                top: `${15 + i * 20}%`,
                left: `${10 + i * 25}%`,
              }}
              animate={{ y: [-8, 8, -8], rotate: [-5, 5, -5] }}
              transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 }}
            >
              🌿
            </motion.div>
          ))}

          <div className="container-brand relative z-10 text-center">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-block text-secondary font-semibold text-sm tracking-widest uppercase mb-4"
            >
              Schedule a Visit
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="font-heading text-white text-5xl md:text-6xl font-bold mb-5 leading-tight"
            >
              Book a Consultation
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="text-white/70 text-lg max-w-xl mx-auto leading-relaxed"
            >
              Choose your type, pick a date and time — start your healing journey in under 2 minutes.
            </motion.p>
          </div>

          {/* Wave divider */}
          <div className="absolute bottom-0 left-0 right-0 overflow-hidden leading-[0]">
            <svg viewBox="0 0 1440 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
              <path d="M0,20 C360,40 1080,0 1440,20 L1440,40 L0,40 Z" fill="#F5F0E8" />
            </svg>
          </div>
        </section>

        <div className="container-brand max-w-2xl">
          <StepIndicator current={step} />

          <AnimatePresence mode="wait">
            {/* ── Step 0: Type selector ──────────────────────────────────────── */}
            {step === 0 && (
              <motion.div
                key="step0"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.28 }}
              >
                <h2 className="font-heading text-2xl text-primary font-bold text-center mb-2">
                  How would you like to consult?
                </h2>
                <p className="text-muted-foreground text-sm text-center mb-8">
                  Choose the consultation type that works best for you
                </p>
                <div className="grid sm:grid-cols-2 gap-5">
                  {/* Online */}
                  <motion.button
                    whileHover={{ scale: 1.02, y: -3 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => { setConsultType('ONLINE'); setStep(1); }}
                    className="group relative bg-white border-2 border-primary/20 hover:border-primary rounded-2xl p-7 text-left transition-all shadow-card hover:shadow-card-hover"
                  >
                    <span className="absolute top-4 right-4 text-[10px] font-bold px-2 py-1 bg-primary text-white rounded-full">
                      Most Popular
                    </span>
                    <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center text-3xl mb-5 shadow-md">
                      💻
                    </div>
                    <h3 className="font-heading text-lg font-bold text-foreground mb-1">Online Consultation</h3>
                    <p className="text-xs text-muted-foreground mb-4">Video call via Google Meet</p>
                    <ul className="space-y-1.5">
                      {['30-min video call', 'Prescription via WhatsApp', 'Available Mon–Sat'].map(f => (
                        <li key={f} className="flex items-center gap-2 text-xs text-foreground/80">
                          <span className="w-4 h-4 rounded-full bg-primary/10 text-primary flex items-center justify-center text-[10px]">✓</span>
                          {f}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5 flex items-center gap-2 text-primary font-semibold text-sm group-hover:gap-3 transition-all">
                      Select Online <span>→</span>
                    </div>
                  </motion.button>

                  {/* Offline */}
                  <motion.button
                    whileHover={{ scale: 1.02, y: -3 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => { setConsultType('OFFLINE'); setStep(1); }}
                    className="group relative bg-white border-2 border-secondary/20 hover:border-secondary rounded-2xl p-7 text-left transition-all shadow-card hover:shadow-card-hover"
                  >
                    <span className="absolute top-4 right-4 text-[10px] font-bold px-2 py-1 bg-secondary text-primary rounded-full">
                      Recommended
                    </span>
                    <div className="w-14 h-14 rounded-2xl gradient-gold flex items-center justify-center text-3xl mb-5 shadow-md">
                      🏥
                    </div>
                    <h3 className="font-heading text-lg font-bold text-foreground mb-1">Clinic Visit</h3>
                    <p className="text-xs text-muted-foreground mb-4">In-person at Nikol, Ahmedabad</p>
                    <ul className="space-y-1.5">
                      {['Nadi Pariksha (pulse diagnosis)', 'Token number issued', '10AM–1PM & 4PM–7PM'].map(f => (
                        <li key={f} className="flex items-center gap-2 text-xs text-foreground/80">
                          <span className="w-4 h-4 rounded-full bg-secondary/20 text-secondary-700 flex items-center justify-center text-[10px]">✓</span>
                          {f}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5 flex items-center gap-2 text-secondary font-semibold text-sm group-hover:gap-3 transition-all">
                      Select Clinic Visit <span>→</span>
                    </div>
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* ── Step 1: Calendar ───────────────────────────────────────────── */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.28 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <button onClick={() => setStep(0)} className="w-9 h-9 rounded-xl border border-border flex items-center justify-center hover:bg-ivory text-muted-foreground hover:text-foreground transition-all">
                    ←
                  </button>
                  <div>
                    <h2 className="font-heading text-2xl text-primary font-bold">Pick a Date</h2>
                    <p className="text-muted-foreground text-xs mt-0.5">
                      {consultType === 'ONLINE' ? '💻 Online Consultation' : '🏥 Clinic Visit'} · Mon–Sat only
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-card border border-border p-6">
                  {/* Legend */}
                  <div className="flex items-center gap-4 mb-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-primary inline-block" />Selected</span>
                    <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-gray-200 inline-block" />Unavailable</span>
                  </div>
                  <style>{`
                    .rdp { --rdp-accent-color: #2D5A27; --rdp-accent-background-color: #2D5A2720; font-family: var(--font-inter); }
                    .rdp-day_button { border-radius: 10px !important; font-size: 0.85rem; }
                    .rdp-selected .rdp-day_button { background: #2D5A27 !important; color: white !important; }
                    .rdp-today .rdp-day_button { border: 2px solid #C9A84C !important; }
                    .rdp-disabled .rdp-day_button { opacity: 0.3 !important; cursor: not-allowed !important; }
                    .rdp-month_caption { font-family: var(--font-playfair); color: #2D5A27; font-weight: 700; }
                    .rdp-nav button { border-radius: 8px; }
                  `}</style>
                  <DayPicker
                    mode="single"
                    selected={selectedDate}
                    onSelect={handleDateSelect}
                    disabled={isDayDisabled}
                    startMonth={new Date()}
                    showOutsideDays={false}
                    className="w-full"
                  />
                </div>

                <p className="text-center text-xs text-muted-foreground mt-4">
                  🔴 Sundays are closed · Past dates are disabled
                </p>
              </motion.div>
            )}

            {/* ── Step 2: Time slots ─────────────────────────────────────────── */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.28 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <button onClick={() => setStep(1)} className="w-9 h-9 rounded-xl border border-border flex items-center justify-center hover:bg-ivory text-muted-foreground hover:text-foreground transition-all">
                    ←
                  </button>
                  <div>
                    <h2 className="font-heading text-2xl text-primary font-bold">Choose a Time Slot</h2>
                    <p className="text-muted-foreground text-xs mt-0.5">
                      {selectedDate?.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-card border border-border p-6">
                  {slotsLoading ? (
                    <div className="grid grid-cols-3 gap-3">
                      {Array.from({ length: 9 }).map((_, i) => (
                        <div key={i} className="h-12 skeleton rounded-xl" />
                      ))}
                    </div>
                  ) : slots.length === 0 ? (
                    <div className="text-center py-10">
                      <div className="text-4xl mb-3">📅</div>
                      <p className="text-muted-foreground font-medium">No slots available for this date</p>
                      <p className="text-xs text-muted-foreground mt-1">Please try another date</p>
                    </div>
                  ) : (
                    <>
                      {/* Morning slots */}
                      {slots.filter(s => parseInt(s.startTime) < 13).length > 0 && (
                        <div className="mb-5">
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">
                            🌅 Morning · 10:00 AM – 1:00 PM
                          </p>
                          <div className="grid grid-cols-3 gap-2.5">
                            {slots.filter(s => parseInt(s.startTime) < 13).map((slot) => (
                              <SlotBadge
                                key={slot.startTime}
                                slot={slot}
                                selected={selectedSlot?.startTime === slot.startTime}
                                onSelect={() => { setSelectedSlot(slot); }}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                      {/* Evening slots */}
                      {slots.filter(s => parseInt(s.startTime) >= 16).length > 0 && (
                        <div>
                          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">
                            🌇 Evening · 4:00 PM – 7:00 PM
                          </p>
                          <div className="grid grid-cols-3 gap-2.5">
                            {slots.filter(s => parseInt(s.startTime) >= 16).map((slot) => (
                              <SlotBadge
                                key={slot.startTime}
                                slot={slot}
                                selected={selectedSlot?.startTime === slot.startTime}
                                onSelect={() => { setSelectedSlot(slot); }}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {selectedSlot && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-5"
                  >
                    <button
                      onClick={() => setStep(consultType === 'ONLINE' ? 3 : 4)}
                      className="btn-primary w-full py-3"
                    >
                      Continue with {selectedSlot.label}
                      <span>→</span>
                    </button>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* ── Step 3: Pre-consult form (ONLINE only) ────────────────────── */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.28 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <button onClick={() => setStep(2)} className="w-9 h-9 rounded-xl border border-border flex items-center justify-center hover:bg-ivory text-muted-foreground hover:text-foreground transition-all">
                    ←
                  </button>
                  <div>
                    <h2 className="font-heading text-2xl text-primary font-bold">Pre-Consultation Details</h2>
                    <p className="text-muted-foreground text-xs mt-0.5">Help Dr. Bharatiben prepare for your session</p>
                  </div>
                </div>

                <form onSubmit={(e) => { e.preventDefault(); setStep(4); }} className="bg-white rounded-2xl shadow-card border border-border p-6 space-y-5">
                  {/* Symptoms */}
                  <div>
                    <label className="label">Main Symptoms <span className="text-red-500">*</span></label>
                    <textarea
                      {...register('symptoms')}
                      className="input min-h-[90px] resize-none"
                      placeholder="e.g., Fatigue, joint pain for 3 weeks, poor digestion..."
                    />
                    {errors.symptoms && <p className="text-xs text-red-500 mt-1">{errors.symptoms.message}</p>}
                  </div>

                  {/* Duration */}
                  <div>
                    <label className="label">Duration of Symptoms <span className="text-red-500">*</span></label>
                    <select {...register('durationOfSymptoms')} className="input">
                      <option value="">Select duration</option>
                      <option value="Less than a week">Less than a week</option>
                      <option value="1–2 weeks">1–2 weeks</option>
                      <option value="2–4 weeks">2–4 weeks</option>
                      <option value="1–3 months">1–3 months</option>
                      <option value="3–6 months">3–6 months</option>
                      <option value="More than 6 months">More than 6 months</option>
                      <option value="Chronic (years)">Chronic (years)</option>
                    </select>
                    {errors.durationOfSymptoms && <p className="text-xs text-red-500 mt-1">{errors.durationOfSymptoms.message}</p>}
                  </div>

                  {/* Severity slider */}
                  <div>
                    <label className="label">
                      Severity Level
                      <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-bold ${
                        severityValue <= 3 ? 'bg-green-100 text-green-700' :
                        severityValue <= 6 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {severityValue}/10 — {severityValue <= 3 ? 'Mild' : severityValue <= 6 ? 'Moderate' : 'Severe'}
                      </span>
                    </label>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs text-green-600 font-medium">Mild</span>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        {...register('severity', { valueAsNumber: true })}
                        onChange={(e) => setValue('severity', parseInt(e.target.value))}
                        className="flex-1 accent-primary"
                      />
                      <span className="text-xs text-red-600 font-medium">Severe</span>
                    </div>
                  </div>

                  {/* Current medicines */}
                  <div>
                    <label className="label">Current Medicines <span className="text-muted-foreground text-xs font-normal">(optional)</span></label>
                    <input
                      {...register('currentMedicines')}
                      className="input"
                      placeholder="e.g., Metformin 500mg, Vitamin D3..."
                    />
                  </div>

                  {/* Allergies */}
                  <div>
                    <label className="label">Known Allergies <span className="text-muted-foreground text-xs font-normal">(optional)</span></label>
                    <input
                      {...register('allergies')}
                      className="input"
                      placeholder="e.g., Penicillin, peanuts, dust..."
                    />
                  </div>

                  <button type="button" onClick={() => {
                    const symptoms = watch('symptoms');
                    const duration = watch('durationOfSymptoms');
                    if (!symptoms || symptoms.length < 10) return alert('Please describe your symptoms (at least 10 characters)');
                    if (!duration) return alert('Please select duration of symptoms');
                    setStep(4);
                  }} className="btn-primary w-full py-3">
                    Review Booking <span>→</span>
                  </button>
                </form>
              </motion.div>
            )}

            {/* ── Step 4: Confirm summary ────────────────────────────────────── */}
            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.28 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <button onClick={() => setStep(consultType === 'ONLINE' ? 3 : 2)} className="w-9 h-9 rounded-xl border border-border flex items-center justify-center hover:bg-ivory text-muted-foreground hover:text-foreground transition-all">
                    ←
                  </button>
                  <div>
                    <h2 className="font-heading text-2xl text-primary font-bold">Confirm Your Booking</h2>
                    <p className="text-muted-foreground text-xs mt-0.5">Review your appointment details</p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-card border border-border overflow-hidden">
                  {/* Summary header */}
                  <div className="gradient-primary p-6 text-white">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-3xl">
                        {consultType === 'ONLINE' ? '💻' : '🏥'}
                      </div>
                      <div>
                        <p className="font-heading text-xl font-bold">
                          {consultType === 'ONLINE' ? 'Online Consultation' : 'Clinic Visit'}
                        </p>
                        <p className="text-white/70 text-sm">Dr. Bharatiben Patel</p>
                        <p className="text-white/70 text-sm">Krishna Ayurved & Panchkarma Centre</p>
                      </div>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-6 space-y-4">
                    <SummaryRow icon="📅" label="Date" value={
                      selectedDate?.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) || ''
                    } />
                    <SummaryRow icon="⏰" label="Time" value={selectedSlot?.label || ''} />
                    <SummaryRow icon="👩‍⚕️" label="Doctor" value="Dr. Bharatiben Patel" />
                    {consultType === 'OFFLINE' && (
                      <SummaryRow icon="📍" label="Clinic" value="Shop No 14, Suketu Chambers, Nikol, Ahmedabad" />
                    )}
                    {consultType === 'ONLINE' && (
                      <SummaryRow icon="🔗" label="Meeting" value="Google Meet link will be shared after booking" />
                    )}
                    {consultType === 'ONLINE' && watch('symptoms') && (
                      <div className="border-t border-border pt-4">
                        <p className="text-xs text-muted-foreground font-bold uppercase tracking-wide mb-2">Pre-Consultation Info</p>
                        <SummaryRow icon="🩺" label="Symptoms" value={watch('symptoms')} />
                        <SummaryRow icon="⏱" label="Duration" value={watch('durationOfSymptoms') || ''} />
                        <SummaryRow icon="📊" label="Severity" value={`${watch('severity')}/10`} />
                      </div>
                    )}
                  </div>

                  {/* Confirm CTA */}
                  <div className="p-6 border-t border-border bg-ivory/40">
                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      onClick={consultType === 'ONLINE' ? onConfirm : onConfirmOffline}
                      disabled={bookingLoading}
                      className="btn-primary w-full py-3.5 text-base"
                    >
                      {bookingLoading ? (
                        <span className="flex items-center gap-2">
                          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                          </svg>
                          Booking...
                        </span>
                      ) : (
                        <>Confirm Appointment 🎉</>
                      )}
                    </motion.button>
                    <p className="text-center text-xs text-muted-foreground mt-3">
                      By confirming, you agree to attend the appointment or cancel 2 hours prior.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── Step 5: Success ────────────────────────────────────────────── */}
            {step === 5 && bookingResult && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, type: 'spring', bounce: 0.3 }}
                className="text-center"
              >
                {/* Animated checkmark */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring', bounce: 0.5 }}
                  className="w-24 h-24 rounded-full gradient-primary flex items-center justify-center mx-auto mb-6 shadow-gold"
                >
                  <span className="text-5xl">🎉</span>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
                  <h2 className="font-heading text-3xl font-bold text-primary mb-2">Appointment Confirmed!</h2>
                  <p className="text-muted-foreground mb-8">
                    You&apos;re all set. We&apos;ll see you soon at Krishna Ayurved.
                  </p>

                  <div className="bg-white rounded-2xl shadow-card border border-border p-6 text-left space-y-4 mb-6">
                    <div className="flex items-center gap-3 pb-3 border-b border-border">
                      <span className="text-2xl">{bookingResult.type === 'ONLINE' ? '💻' : '🏥'}</span>
                      <div>
                        <p className="font-heading font-bold text-foreground">
                          {bookingResult.type === 'ONLINE' ? 'Online Consultation' : 'Clinic Visit'}
                        </p>
                        <p className="text-xs text-muted-foreground">Dr. Bharatiben Patel</p>
                      </div>
                    </div>

                    <SummaryRow icon="🆔" label="Appointment ID" value={`#${bookingResult.id.slice(-10).toUpperCase()}`} mono />
                    <SummaryRow icon="📅" label="Date" value={new Date(bookingResult.date + 'T00:00:00').toLocaleDateString('en-IN', {
                      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                    })} />
                    <SummaryRow icon="⏰" label="Time" value={selectedSlot?.label || bookingResult.startTime} />

                    {bookingResult.tokenNumber && (
                      <div className="bg-secondary/10 border border-secondary/30 rounded-xl p-4 flex items-center gap-3">
                        <span className="text-3xl">🎫</span>
                        <div>
                          <p className="text-xs text-muted-foreground font-medium">Your Queue Token</p>
                          <p className="font-heading text-3xl font-bold text-secondary">#{bookingResult.tokenNumber}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">Show this token at the clinic</p>
                        </div>
                      </div>
                    )}

                    {bookingResult.meetingLink && (
                      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                        <p className="text-xs text-muted-foreground font-medium mb-2">🔗 Google Meet Link</p>
                        <a
                          href={bookingResult.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:text-primary/80 font-semibold text-sm break-all underline"
                        >
                          {bookingResult.meetingLink}
                        </a>
                        <p className="text-xs text-muted-foreground mt-2">Join at your appointment time</p>
                      </div>
                    )}

                    {!bookingResult.meetingLink && bookingResult.type === 'ONLINE' && (
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
                        📲 Your Google Meet link will be shared via WhatsApp before your appointment.
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => router.push('/appointments')}
                      className="btn-primary flex-1 py-3"
                    >
                      View My Appointments
                    </button>
                    <button
                      onClick={() => {
                        setStep(0);
                        setConsultType(null);
                        setSelectedDate(undefined);
                        setSelectedSlot(null);
                        setBookingResult(null);
                      }}
                      className="btn-ghost flex-1 py-3"
                    >
                      Book Another
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
      <Footer />
    </>
  );
}

// ─── Slot Badge Component ─────────────────────────────────────────────────────
function SlotBadge({
  slot,
  selected,
  onSelect,
}: {
  slot: TimeSlot;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      whileHover={slot.available ? { scale: 1.04 } : {}}
      whileTap={slot.available ? { scale: 0.96 } : {}}
      onClick={slot.available ? onSelect : undefined}
      disabled={!slot.available}
      className={`relative py-2.5 px-2 rounded-xl text-center text-xs font-semibold border-2 transition-all duration-200 ${
        !slot.available
          ? 'bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed line-through'
          : selected
          ? 'bg-primary border-primary text-white shadow-md ring-4 ring-primary/20'
          : 'bg-white border-border text-foreground hover:border-primary/50 hover:bg-primary/5'
      }`}
    >
      {slot.label}
      {!slot.available && (
        <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-400 rounded-full flex items-center justify-center text-white text-[9px] leading-none">
          ✕
        </span>
      )}
    </motion.button>
  );
}

// ─── Summary Row ──────────────────────────────────────────────────────────────
function SummaryRow({ icon, label, value, mono }: { icon: string; label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-lg mt-0.5 flex-shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={`text-sm text-foreground font-medium ${mono ? 'font-mono' : ''}`}>{value}</p>
      </div>
    </div>
  );
}
