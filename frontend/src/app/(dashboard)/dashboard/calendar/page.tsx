'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, X, User, Phone,
  Video, MapPin, Clock, CheckCircle2, XCircle,
  AlertCircle, Calendar,
} from 'lucide-react';
import api from '@/lib/axios';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Appointment {
  id:          string;
  date:        string;
  startTime:   string;
  endTime:     string;
  type:        'ONLINE' | 'OFFLINE';
  status:      string;
  tokenNumber: number | null;
  meetingLink: string | null;
  patient: {
    id:     string;
    name:   string | null;
    phone:  string | null;
    email:  string | null;
    avatar: string | null;
  };
  consultation: { id: string; diagnosis: string } | null;
}

// ─── Status Config ────────────────────────────────────────────────────────────
const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
  PENDING:   { color: 'text-yellow-400', bg: 'bg-yellow-500/20 border-yellow-500/30', label: 'Pending' },
  CONFIRMED: { color: 'text-blue-400',   bg: 'bg-blue-500/20 border-blue-500/30',     label: 'Confirmed' },
  COMPLETED: { color: 'text-emerald-400',bg: 'bg-emerald-500/20 border-emerald-500/30',label: 'Completed' },
  CANCELLED: { color: 'text-red-400',    bg: 'bg-red-500/20 border-red-500/30',        label: 'Cancelled' },
  NO_SHOW:   { color: 'text-gray-400',   bg: 'bg-gray-500/20 border-gray-500/30',      label: 'No Show' },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function isSameDay(d1: Date, d2: Date) {
  return d1.getFullYear() === d2.getFullYear() &&
         d1.getMonth()    === d2.getMonth()    &&
         d1.getDate()     === d2.getDate();
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

// ─── Month Names ─────────────────────────────────────────────────────────────
const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function CalendarPage() {
  const today = new Date();
  const [currentYear,  setCurrentYear]  = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selected,     setSelected]     = useState<Appointment | null>(null);
  const [loading,      setLoading]      = useState(true);
  const [updatingId,   setUpdatingId]   = useState<string | null>(null);

  const fetchMonth = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch all appointments (no date filter in URL; filter client-side)
      const res = await api.get('/doctor/appointments?limit=200');
      setAppointments(res.data.data);
    } catch (err) {
      console.error('Calendar fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMonth(); }, [currentYear, currentMonth, fetchMonth]);

  // ── Calendar grid ──────────────────────────────────────────────────────────
  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay    = getFirstDayOfWeek(currentYear, currentMonth);
  const cells       = Array.from({ length: firstDay + daysInMonth }, (_, i) =>
    i < firstDay ? null : i - firstDay + 1
  );

  function getApptsForDay(day: number) {
    const d = new Date(currentYear, currentMonth, day);
    return appointments.filter((a) => isSameDay(new Date(a.date), d));
  }

  // ── Status update ──────────────────────────────────────────────────────────
  async function updateStatus(apptId: string, status: string) {
    setUpdatingId(apptId);
    try {
      await api.put(`/appointments/${apptId}/status`, { status });
      setAppointments((prev) => prev.map((a) => a.id === apptId ? { ...a, status } : a));
      if (selected?.id === apptId) setSelected((s) => s ? { ...s, status } : s);
    } catch (err) {
      console.error('Status update error:', err);
    } finally {
      setUpdatingId(null);
    }
  }

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear((y) => y - 1); }
    else setCurrentMonth((m) => m - 1);
  };
  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear((y) => y + 1); }
    else setCurrentMonth((m) => m + 1);
  };

  const sc = selected ? (statusConfig[selected.status] ?? statusConfig.PENDING) : null;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Appointment Calendar</h1>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="xl:col-span-2 bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
          {/* Month navigation */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
            <button onClick={prevMonth} className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-white font-bold text-lg">{MONTHS[currentMonth]} {currentYear}</h2>
            <button onClick={nextMonth} className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 border-b border-gray-800">
            {DAYS.map((d) => (
              <div key={d} className="py-3 text-center text-gray-500 text-xs font-semibold uppercase tracking-wide">
                {d}
              </div>
            ))}
          </div>

          {/* Grid */}
          {loading ? (
            <div className="py-20 text-center">
              <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : (
            <div className="grid grid-cols-7">
              {cells.map((day, i) => {
                if (!day) return <div key={`empty-${i}`} className="h-24 border-b border-r border-gray-800/50" />;
                const dayAppts  = getApptsForDay(day);
                const isToday   = isSameDay(new Date(currentYear, currentMonth, day), today);
                const isSunday  = new Date(currentYear, currentMonth, day).getDay() === 0;

                return (
                  <div
                    key={day}
                    className={`h-24 p-1.5 border-b border-r border-gray-800/50 overflow-hidden cursor-pointer hover:bg-gray-800/30 transition ${
                      isSunday ? 'bg-gray-800/20' : ''
                    }`}
                    onClick={() => dayAppts.length > 0 && setSelected(dayAppts[0])}
                  >
                    <p className={`text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full mb-1 ${
                      isToday ? 'bg-emerald-600 text-white' : isSunday ? 'text-red-400' : 'text-gray-400'
                    }`}>{day}</p>
                    {dayAppts.slice(0, 3).map((a) => (
                      <div
                        key={a.id}
                        onClick={(e) => { e.stopPropagation(); setSelected(a); }}
                        className={`text-xs px-1.5 py-0.5 rounded mb-0.5 truncate cursor-pointer border ${
                          statusConfig[a.status]?.bg ?? 'bg-gray-700 text-gray-300 border-gray-600'
                        } ${statusConfig[a.status]?.color ?? ''}`}
                      >
                        {a.startTime} {a.patient.name?.split(' ')[0]}
                      </div>
                    ))}
                    {dayAppts.length > 3 && (
                      <p className="text-xs text-gray-500">+{dayAppts.length - 3} more</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Side sheet */}
        <div className="xl:col-span-1">
          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x:  0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden"
              >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800 bg-gray-800/50">
                  <h3 className="text-white font-semibold">Appointment Detail</h3>
                  <button onClick={() => setSelected(null)} className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-5 space-y-4">
                  {/* Patient */}
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold">
                      {selected.patient.name?.charAt(0) ?? <User className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="text-white font-semibold">{selected.patient.name ?? 'Unknown'}</p>
                      {selected.patient.phone && (
                        <p className="text-gray-400 text-sm flex items-center gap-1">
                          <Phone className="w-3 h-3" /> {selected.patient.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Status */}
                  {sc && (
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm border ${sc.bg} ${sc.color}`}>
                      {selected.status === 'COMPLETED' ? <CheckCircle2 className="w-4 h-4" /> :
                       selected.status === 'CANCELLED' ? <XCircle className="w-4 h-4" /> :
                       <AlertCircle className="w-4 h-4" />}
                      {sc.label}
                    </span>
                  )}

                  {/* Time */}
                  <div className="bg-gray-800 rounded-xl p-3 space-y-2">
                    <div className="flex items-center gap-2 text-gray-300 text-sm">
                      <Calendar className="w-4 h-4 text-emerald-400" />
                      {new Date(selected.date).toLocaleDateString('en-IN', {
                        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
                      })}
                    </div>
                    <div className="flex items-center gap-2 text-gray-300 text-sm">
                      <Clock className="w-4 h-4 text-emerald-400" />
                      {selected.startTime} – {selected.endTime}
                    </div>
                    <div className="flex items-center gap-2 text-gray-300 text-sm">
                      {selected.type === 'ONLINE'
                        ? <><Video className="w-4 h-4 text-blue-400" /> Online Consultation</>
                        : <><MapPin className="w-4 h-4 text-amber-400" /> Clinic Visit — Token #{selected.tokenNumber}</>
                      }
                    </div>
                  </div>

                  {/* Meet link */}
                  {selected.type === 'ONLINE' && selected.meetingLink && (
                    <a
                      href={selected.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm transition justify-center"
                    >
                      <Video className="w-4 h-4" /> Join Google Meet
                    </a>
                  )}

                  {/* Action buttons */}
                  {selected.status === 'PENDING' && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => updateStatus(selected.id, 'CONFIRMED')}
                        disabled={!!updatingId}
                        className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm transition disabled:opacity-50"
                      >
                        ✓ Confirm
                      </button>
                      <button
                        onClick={() => updateStatus(selected.id, 'CANCELLED')}
                        disabled={!!updatingId}
                        className="px-3 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 rounded-xl text-sm transition disabled:opacity-50"
                      >
                        ✕ Cancel
                      </button>
                    </div>
                  )}
                  {selected.status === 'CONFIRMED' && (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => updateStatus(selected.id, 'COMPLETED')}
                        disabled={!!updatingId}
                        className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm transition disabled:opacity-50"
                      >
                        ✓ Complete
                      </button>
                      <button
                        onClick={() => updateStatus(selected.id, 'NO_SHOW')}
                        disabled={!!updatingId}
                        className="px-3 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-xl text-sm transition disabled:opacity-50"
                      >
                        No Show
                      </button>
                    </div>
                  )}

                  {/* Patient link */}
                  <a
                    href={`/dashboard/patients/${selected.patient.id}`}
                    className="flex items-center gap-2 w-full px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-xl text-sm transition justify-center"
                  >
                    <User className="w-4 h-4" /> View Patient Profile
                  </a>

                  {selected.consultation && (
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3">
                      <p className="text-emerald-400 text-sm font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Consultation saved
                      </p>
                      <p className="text-gray-400 text-xs mt-1">{selected.consultation.diagnosis}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center"
              >
                <Calendar className="w-12 h-12 text-gray-700 mx-auto mb-3" />
                <p className="text-gray-400">Click an appointment on the calendar to view details</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
