'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar, Users, ShoppingBag, TrendingUp,
  CheckCircle2, User, Phone, Video, MapPin,
  ArrowRight, RefreshCw,
} from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/axios';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Stats {
  todayAppointments: number;
  totalPatients:     number;
  pendingOrders:     number;
  totalRevenue:      number;
}

interface TodayAppointment {
  id:          string;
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
    healthProfile?: { dominantDosha?: string; age?: number; gender?: string } | null;
  };
  consultation: { id: string } | null;
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color, suffix = '' }: {
  icon:   React.ElementType;
  label:  string;
  value:  number;
  color:  string;
  suffix?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-gray-700 transition-all"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-400 text-sm mb-2">{label}</p>
          <p className="text-3xl font-bold text-white">
            {suffix === '₹' ? '₹' : ''}{value.toLocaleString('en-IN')}{suffix !== '₹' ? suffix : ''}
          </p>
        </div>
        <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </motion.div>
  );
}

// ─── Status Badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    PENDING:   'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
    CONFIRMED: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    COMPLETED: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    CANCELLED: 'bg-red-500/20 text-red-300 border-red-500/30',
    NO_SHOW:   'bg-gray-500/20 text-gray-300 border-gray-500/30',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs border ${map[status] ?? 'bg-gray-700 text-gray-300'}`}>
      {status.replace('_', ' ')}
    </span>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const [stats,      setStats]      = useState<Stats | null>(null);
  const [appts,      setAppts]      = useState<TodayAppointment[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [statsRes, apptsRes] = await Promise.all([
        api.get('/doctor/stats'),
        api.get('/doctor/appointments/today'),
      ]);
      setStats(statsRes.data.data);
      setAppts(apptsRes.data.data);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good Morning' : now.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 animate-pulse">
              <div className="h-4 w-24 bg-gray-800 rounded mb-3" />
              <div className="h-8 w-16 bg-gray-800 rounded" />
            </div>
          ))}
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 animate-pulse">
          <div className="h-6 w-48 bg-gray-800 rounded mb-4" />
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-800 rounded-xl mb-3" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">{greeting}, Dr. Bharatiben! 🌿</h1>
          <p className="text-gray-400 mt-1">
            {now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button
          onClick={() => fetchData(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition text-sm"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Calendar}     label="Today's Appointments" value={stats?.todayAppointments ?? 0} color="bg-emerald-600" />
        <StatCard icon={Users}        label="Total Patients"        value={stats?.totalPatients     ?? 0} color="bg-blue-600" />
        <StatCard icon={ShoppingBag}  label="Pending Orders"        value={stats?.pendingOrders     ?? 0} color="bg-amber-600" />
        <StatCard icon={TrendingUp}   label="Total Revenue"         value={stats?.totalRevenue      ?? 0} color="bg-purple-600" suffix="₹" />
      </div>

      {/* Today's Appointments */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between">
          <h2 className="text-white font-semibold text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-400" />
            Today&apos;s Appointments
            <span className="bg-emerald-600 text-white text-xs px-2 py-0.5 rounded-full">{appts.length}</span>
          </h2>
          <Link
            href="/dashboard/calendar"
            className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 text-sm transition"
          >
            Full Calendar <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {appts.length === 0 ? (
          <div className="text-center py-16">
            <Calendar className="w-12 h-12 text-gray-700 mx-auto mb-3" />
            <p className="text-gray-400">No appointments today</p>
            <p className="text-gray-600 text-sm mt-1">Enjoy your day! 🌿</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-800">
            {appts.map((appt, i) => (
              <motion.div
                key={appt.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="px-6 py-4 hover:bg-gray-800/50 transition"
              >
                <div className="flex items-center gap-4">
                  {/* Time */}
                  <div className="text-center w-16 flex-shrink-0">
                    <p className="text-emerald-400 font-bold text-sm">{appt.startTime}</p>
                    <p className="text-gray-600 text-xs">–{appt.endTime}</p>
                  </div>

                  {/* Patient avatar */}
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {appt.patient.name?.charAt(0) ?? <User className="w-4 h-4" />}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-white font-medium">{appt.patient.name ?? 'Unknown Patient'}</p>
                      <StatusBadge status={appt.status} />
                      {appt.consultation && (
                        <span className="flex items-center gap-1 text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" /> Consulted
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      {appt.type === 'ONLINE' ? (
                        <span className="flex items-center gap-1 text-xs text-blue-400">
                          <Video className="w-3 h-3" /> Online
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-amber-400">
                          <MapPin className="w-3 h-3" /> Offline — Token #{appt.tokenNumber}
                        </span>
                      )}
                      {appt.patient.phone && (
                        <span className="flex items-center gap-1 text-xs text-gray-500">
                          <Phone className="w-3 h-3" /> {appt.patient.phone}
                        </span>
                      )}
                      {appt.patient.healthProfile?.dominantDosha && (
                        <span className="text-xs text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full">
                          {appt.patient.healthProfile.dominantDosha}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {appt.type === 'ONLINE' && appt.meetingLink && (
                      <a
                        href={appt.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-lg transition"
                      >
                        <Video className="w-3.5 h-3.5" /> Join Meet
                      </a>
                    )}
                    <Link
                      href={`/dashboard/patients/${appt.patient.id}`}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 text-xs rounded-lg border border-emerald-500/30 transition"
                    >
                      <User className="w-3.5 h-3.5" /> View Patient
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'View Full Calendar',  href: '/dashboard/calendar',  icon: Calendar,    color: 'text-emerald-400' },
          { label: 'All Patients',        href: '/dashboard/patients',  icon: Users,       color: 'text-blue-400' },
          { label: 'Pending Orders',      href: '/dashboard/orders',    icon: ShoppingBag, color: 'text-amber-400' },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center justify-between p-4 bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-2xl group transition"
          >
            <div className="flex items-center gap-3">
              <item.icon className={`w-5 h-5 ${item.color}`} />
              <span className="text-gray-300 group-hover:text-white text-sm transition">{item.label}</span>
            </div>
            <ArrowRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400 transition" />
          </Link>
        ))}
      </div>
    </div>
  );
}
