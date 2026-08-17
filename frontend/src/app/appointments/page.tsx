'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import { useAuthStore } from '@/store/useAuthStore';
import api from '@/lib/axios';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Doctor {
  name: string | null;
  avatar: string | null;
}
interface AppointmentItem {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  type: 'ONLINE' | 'OFFLINE';
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  tokenNumber?: number | null;
  meetingLink?: string | null;
  cancellationReason?: string | null;
  doctor?: Doctor | null;
  consultation?: { symptoms?: string; diagnosis?: string; prescriptionPdfUrl?: string | null } | null;
}

// ─── Status config ────────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  PENDING:   { label: 'Pending',   color: 'text-amber-700',  bg: 'bg-amber-50 border-amber-200',  icon: '⏳' },
  CONFIRMED: { label: 'Confirmed', color: 'text-blue-700',   bg: 'bg-blue-50 border-blue-200',    icon: '✅' },
  COMPLETED: { label: 'Completed', color: 'text-green-700',  bg: 'bg-green-50 border-green-200',  icon: '🎉' },
  CANCELLED: { label: 'Cancelled', color: 'text-red-700',    bg: 'bg-red-50 border-red-200',      icon: '❌' },
  NO_SHOW:   { label: 'No Show',   color: 'text-gray-600',   bg: 'bg-gray-50 border-gray-200',    icon: '👻' },
};

function formatTime(time: string) {
  // time like "10:00" or "10:00:00"
  const [h, m] = time.split(':');
  const hour = parseInt(h);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  return `${displayHour}:${m} ${suffix}`;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
}

const isUpcoming = (appt: AppointmentItem) => {
  const apptDate = new Date(appt.date + 'T' + appt.endTime);
  return apptDate >= new Date() && appt.status !== 'CANCELLED' && appt.status !== 'NO_SHOW';
};

export default function AppointmentsPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');

  useEffect(() => {
    if (!isAuthenticated) { router.push('/'); return; }
    api.get('/appointments/my')
      .then(({ data }) => setAppointments(data.data || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  const upcoming = appointments.filter(isUpcoming).sort((a, b) => a.date.localeCompare(b.date));
  const past = appointments.filter(a => !isUpcoming(a)).sort((a, b) => b.date.localeCompare(a.date));
  const display = tab === 'upcoming' ? upcoming : past;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-ivory pt-24 pb-20">
        {/* Header */}
        <div className="bg-primary py-12 mb-10 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <svg viewBox="0 0 600 300" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
              <circle cx="520" cy="60" r="180" fill="none" stroke="#C9A84C" strokeWidth="1.5" />
              <circle cx="50" cy="280" r="130" fill="none" stroke="#C9A84C" strokeWidth="1" />
            </svg>
          </div>
          <div className="container-brand text-center relative z-10">
            <span className="inline-block text-secondary font-semibold text-sm tracking-widest uppercase mb-3">
              Your Health Journey
            </span>
            <h1 className="font-heading text-white text-4xl md:text-5xl font-bold mb-2">
              My Appointments
            </h1>
            <p className="text-white/70 max-w-lg mx-auto text-sm">
              Track upcoming visits and view your consultation history
            </p>
          </div>
        </div>

        <div className="container-brand max-w-3xl">
          {/* Tabs + Book button */}
          <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
            <div className="flex gap-1 bg-white border border-border rounded-xl p-1 shadow-sm">
              {(['upcoming', 'past'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-5 py-2 rounded-lg text-sm font-semibold capitalize transition-all duration-200 ${
                    tab === t
                      ? 'bg-primary text-white shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t} {t === 'upcoming' ? `(${upcoming.length})` : `(${past.length})`}
                </button>
              ))}
            </div>
            <Link href="/book" className="btn-primary py-2 text-sm">
              + Book Appointment
            </Link>
          </div>

          {/* Loading skeleton */}
          {loading && (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-2xl p-6 shadow-card">
                  <div className="h-4 skeleton rounded w-1/3 mb-3" />
                  <div className="h-3 skeleton rounded w-1/2 mb-2" />
                  <div className="h-10 skeleton rounded-xl mt-4" />
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && display.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-16 text-center shadow-card border border-border"
            >
              <div className="text-6xl mb-4">{tab === 'upcoming' ? '📅' : '📋'}</div>
              <h2 className="font-heading text-xl text-foreground font-semibold mb-2">
                {tab === 'upcoming' ? 'No upcoming appointments' : 'No past appointments'}
              </h2>
              <p className="text-muted-foreground text-sm mb-6">
                {tab === 'upcoming'
                  ? 'Schedule your first consultation with Dr. Bharatiben Patel'
                  : 'Your completed consultations will appear here'}
              </p>
              {tab === 'upcoming' && (
                <Link href="/book" className="btn-primary inline-flex">
                  Book a Consultation
                </Link>
              )}
            </motion.div>
          )}

          {/* Appointment cards */}
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {!loading && display.map((appt, idx) => {
                const statusCfg = STATUS_CONFIG[appt.status] || STATUS_CONFIG.PENDING;
                const isOpen = expanded === appt.id;

                return (
                  <motion.div
                    key={appt.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ delay: idx * 0.06 }}
                    className="bg-white rounded-2xl shadow-card border border-border overflow-hidden"
                  >
                    {/* Card header / toggle */}
                    <button
                      className="w-full text-left p-5 hover:bg-ivory/40 transition-colors"
                      onClick={() => setExpanded(isOpen ? null : appt.id)}
                    >
                      <div className="flex items-start gap-4">
                        {/* Type icon */}
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${
                          appt.type === 'ONLINE' ? 'bg-primary/10' : 'bg-secondary/10'
                        }`}>
                          {appt.type === 'ONLINE' ? '💻' : '🏥'}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span className="font-heading font-bold text-foreground text-base">
                              {appt.type === 'ONLINE' ? 'Online Consultation' : 'Clinic Visit'}
                            </span>
                            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${statusCfg.bg} ${statusCfg.color}`}>
                              {statusCfg.icon} {statusCfg.label}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(appt.date)} · {formatTime(appt.startTime)} – {formatTime(appt.endTime)}
                          </p>
                          {appt.tokenNumber && (
                            <p className="text-xs text-secondary font-bold mt-1">
                              🎫 Token #{appt.tokenNumber}
                            </p>
                          )}
                        </div>

                        {/* Expand toggle */}
                        <svg
                          className={`w-5 h-5 text-muted-foreground flex-shrink-0 mt-1 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                          fill="none" stroke="currentColor" viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </button>

                    {/* Expanded details */}
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 pt-2 border-t border-border bg-ivory/30 space-y-4">
                            {/* Appointment ID */}
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <span className="font-mono font-medium">ID: #{appt.id.slice(-10).toUpperCase()}</span>
                            </div>

                            {/* Meet link */}
                            {appt.meetingLink && (
                              <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                                <p className="text-xs text-muted-foreground font-bold uppercase tracking-wide mb-2">🔗 Google Meet Link</p>
                                <a
                                  href={appt.meetingLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-primary font-semibold text-sm hover:underline break-all"
                                >
                                  {appt.meetingLink}
                                </a>
                                <p className="text-xs text-muted-foreground mt-2">
                                  Join at your scheduled time: {formatTime(appt.startTime)}
                                </p>
                              </div>
                            )}

                            {/* Token number card */}
                            {appt.tokenNumber && (
                              <div className="bg-secondary/10 border border-secondary/30 rounded-xl p-4 flex items-center gap-3">
                                <span className="text-3xl">🎫</span>
                                <div>
                                  <p className="text-xs text-muted-foreground">Your Clinic Queue Token</p>
                                  <p className="font-heading text-2xl font-bold text-secondary">#{appt.tokenNumber}</p>
                                  <p className="text-xs text-muted-foreground">Show at reception</p>
                                </div>
                              </div>
                            )}

                            {/* Consultation notes */}
                            {appt.consultation && (
                              <div className="bg-green-50 border border-green-200 rounded-xl p-4 space-y-3">
                                <p className="text-xs font-bold text-green-800 uppercase tracking-wide">📋 Consultation Summary</p>
                                {appt.consultation.symptoms && (
                                  <div>
                                    <p className="text-xs text-muted-foreground">Symptoms Reported</p>
                                    <p className="text-sm text-foreground">{appt.consultation.symptoms}</p>
                                  </div>
                                )}
                                {appt.consultation.diagnosis && (
                                  <div>
                                    <p className="text-xs text-muted-foreground">Diagnosis</p>
                                    <p className="text-sm text-foreground font-medium">{appt.consultation.diagnosis}</p>
                                  </div>
                                )}
                                {appt.consultation.prescriptionPdfUrl && (
                                  <a
                                    href={appt.consultation.prescriptionPdfUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 text-sm text-primary font-semibold hover:underline"
                                  >
                                    📄 Download Prescription PDF
                                  </a>
                                )}
                              </div>
                            )}

                            {/* Cancellation reason */}
                            {appt.status === 'CANCELLED' && appt.cancellationReason && (
                              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                                <p className="text-xs font-bold text-red-700 mb-1">Cancellation Reason</p>
                                <p className="text-sm text-red-600">{appt.cancellationReason}</p>
                              </div>
                            )}

                            {/* Action buttons */}
                            {isUpcoming(appt) && appt.status !== 'CANCELLED' && (
                              <div className="flex gap-3 pt-1">
                                {appt.meetingLink && (
                                  <a
                                    href={appt.meetingLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-primary flex-1 text-center text-sm py-2"
                                  >
                                    Join Meeting
                                  </a>
                                )}
                                <a
                                  href={`https://wa.me/919898344040?text=Hello%2C+I+would+like+to+cancel+my+appointment+on+${appt.date}+at+${appt.startTime}.+Appointment+ID%3A+${appt.id.slice(-8)}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn-ghost flex-1 text-center text-sm py-2 text-red-500 border-red-200 hover:bg-red-50"
                                >
                                  Cancel via WhatsApp
                                </a>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* WhatsApp CTA at bottom */}
          {!loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-10 bg-white border border-border rounded-2xl p-6 text-center shadow-card"
            >
              <p className="text-foreground font-medium mb-3">Need help with your appointment?</p>
              <a
                href="https://wa.me/919898344040?text=Hello%2C+I+need+help+with+my+appointment"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-xl transition-all text-sm"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                Chat on WhatsApp
              </a>
            </motion.div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
