'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Calendar, User, ShoppingBag, ArrowRight, Video, MapPin, Pill, Activity } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import api from '@/lib/axios';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Profile {
  name: string;
  healthProfile?: {
    dominantDosha?: string;
  };
}

interface Appointment {
  id: string;
  startTime: string;
  endTime: string;
  type: 'ONLINE' | 'OFFLINE';
  status: string;
  meetingLink: string | null;
  tokenNumber: number | null;
}

interface Order {
  id: string;
  status: string;
  total: number;
  createdAt: string;
}

export default function PatientDashboard() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [nextAppt, setNextAppt] = useState<Appointment | null>(null);
  const [recentOrder, setRecentOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profRes, apptRes, orderRes] = await Promise.all([
          api.get('/patients/profile').catch(() => null),
          api.get('/patients/appointments').catch(() => null),
          api.get('/orders/my').catch(() => null),
        ]);

        if (profRes?.data?.data) {
          setProfile(profRes.data.data);
        }

        if (apptRes?.data?.data) {
          // Find the next upcoming appointment
          const upcoming = apptRes.data.data.find((a: Appointment) => ['PENDING', 'CONFIRMED'].includes(a.status));
          if (upcoming) setNextAppt(upcoming);
        }

        if (orderRes?.data?.data) {
          // Get the most recent order
          if (orderRes.data.data.length > 0) {
            setRecentOrder(orderRes.data.data[0]);
          }
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const dosha = profile?.healthProfile?.dominantDosha || 'UNKNOWN';
  const getDoshaDetails = (d: string) => {
    switch (d) {
      case 'VATA': return { emoji: '💨', color: 'bg-blue-100 text-blue-800 border-blue-200' };
      case 'PITTA': return { emoji: '🔥', color: 'bg-orange-100 text-orange-800 border-orange-200' };
      case 'KAPHA': return { emoji: '🌊', color: 'bg-green-100 text-green-800 border-green-200' };
      case 'TRIDOSHIC': return { emoji: '✨', color: 'bg-purple-100 text-purple-800 border-purple-200' };
      default: return { emoji: '❓', color: 'bg-gray-100 text-gray-800 border-gray-200' };
    }
  };
  const doshaInfo = getDoshaDetails(dosha);

  if (loading) {
    return (
      <div className="container-brand py-12 flex justify-center items-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="container-brand py-12 space-y-8">
      {/* ── Welcome Banner ────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-primary rounded-3xl p-8 md:p-10 text-white relative overflow-hidden shadow-card"
      >
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <svg viewBox="0 0 600 300" className="w-full h-full"><circle cx="500" cy="50" r="200" fill="none" stroke="#C9A84C" strokeWidth="2" /></svg>
        </div>
        <div className="relative z-10">
          <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2">
            Welcome back, {user?.name?.split(' ')[0] || 'Guest'}! 🌿
          </h1>
          <p className="text-white/80 max-w-lg mb-6">
            Track your health journey, manage appointments, and explore personalised Ayurvedic care all in one place.
          </p>
          <div className="flex flex-wrap gap-4 items-center">
            <Link
              href="/dosha-quiz"
              className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-bold text-sm shadow-sm transition-transform hover:-translate-y-0.5 ${doshaInfo.color}`}
            >
              <span>{doshaInfo.emoji}</span>
              {dosha === 'UNKNOWN' ? 'Take Dosha Quiz' : `Dosha: ${dosha}`}
            </Link>
            <Link href="/book" className="flex items-center gap-2 px-5 py-2.5 bg-secondary text-white font-bold rounded-xl shadow-md hover:bg-secondary/90 transition-all hover:-translate-y-0.5 text-sm">
              <Calendar className="w-4 h-4" /> Book Consultation
            </Link>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          
          {/* ── Upcoming Appointment ─────────────────────────────────────── */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-2xl font-bold text-foreground">Next Appointment</h2>
              <Link href="/appointments" className="text-primary text-sm font-semibold hover:underline">View All</Link>
            </div>
            
            {nextAppt ? (
              <div className="bg-white border border-border rounded-2xl p-6 shadow-card hover:shadow-card-hover transition-all">
                <div className="flex flex-col sm:flex-row justify-between gap-6">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-xl gradient-primary flex flex-col items-center justify-center text-white flex-shrink-0 shadow-inner">
                      <span className="text-xs font-bold uppercase">{new Date(nextAppt.startTime).toLocaleDateString('en-IN', { month: 'short' })}</span>
                      <span className="text-xl font-bold leading-none">{new Date(nextAppt.startTime).getDate()}</span>
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground text-lg mb-1">Consultation with Dr. Patel</h3>
                      <p className="text-muted-foreground text-sm mb-3">
                        {new Date(nextAppt.startTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        {' - '}
                        {new Date(nextAppt.endTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                      {nextAppt.type === 'ONLINE' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold">
                          <Video className="w-3.5 h-3.5" /> Online Consultation
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-xs font-bold">
                          <MapPin className="w-3.5 h-3.5" /> Clinic Visit (Token #{nextAppt.tokenNumber})
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col justify-center sm:items-end gap-2 border-t sm:border-t-0 sm:border-l border-border pt-4 sm:pt-0 sm:pl-6">
                    {nextAppt.type === 'ONLINE' && nextAppt.meetingLink ? (
                      <a href={nextAppt.meetingLink} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm transition-colors text-center">
                        Join Meeting
                      </a>
                    ) : (
                      <button disabled className="w-full sm:w-auto px-5 py-2.5 bg-gray-100 text-gray-400 font-bold rounded-xl text-sm cursor-not-allowed text-center">
                        {nextAppt.type === 'ONLINE' ? 'Link pending' : 'Arrive 10 mins early'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-ivory border border-dashed border-border rounded-2xl p-8 text-center flex flex-col items-center justify-center h-48">
                <Calendar className="w-10 h-10 text-muted-foreground/40 mb-3" />
                <p className="text-muted-foreground font-medium mb-4">You have no upcoming appointments.</p>
                <Link href="/book" className="px-5 py-2 bg-white border border-border rounded-xl text-sm font-semibold hover:border-primary/50 hover:text-primary transition-colors">
                  Book Now
                </Link>
              </div>
            )}
          </motion.div>

          {/* ── Quick Actions ────────────────────────────────────────────── */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h2 className="font-heading text-2xl font-bold text-foreground mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Health Profile', icon: Activity, href: '/profile', color: 'text-rose-500 bg-rose-50' },
                { label: 'Dosha Quiz', icon: User, href: '/dosha-quiz', color: 'text-purple-500 bg-purple-50' },
                { label: 'My Orders', icon: ShoppingBag, href: '/orders', color: 'text-amber-500 bg-amber-50' },
                { label: 'Shop Herbs', icon: Pill, href: '/products', color: 'text-green-500 bg-green-50' },
              ].map((action) => (
                <Link key={action.label} href={action.href} className="bg-white border border-border rounded-2xl p-5 hover:border-primary/40 hover:shadow-card transition-all group text-center flex flex-col items-center">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 ${action.color} group-hover:scale-110 transition-transform`}>
                    <action.icon className="w-6 h-6" />
                  </div>
                  <span className="font-semibold text-foreground text-sm">{action.label}</span>
                </Link>
              ))}
            </div>
          </motion.div>

        </div>

        {/* ── Sidebar Column ──────────────────────────────────────────── */}
        <div className="space-y-8">
          
          {/* Recent Order */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading text-xl font-bold text-foreground">Recent Order</h2>
              <Link href="/orders" className="text-primary text-sm font-semibold hover:underline">All Orders</Link>
            </div>
            
            {recentOrder ? (
              <div className="bg-white border border-border rounded-2xl p-5 shadow-sm">
                <div className="flex justify-between items-center border-b border-border pb-3 mb-3">
                  <span className="text-xs font-bold text-muted-foreground">Order #{recentOrder.id.slice(-6).toUpperCase()}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    recentOrder.status === 'DELIVERED' ? 'bg-green-100 text-green-700' :
                    recentOrder.status === 'SHIPPED' ? 'bg-blue-100 text-blue-700' :
                    recentOrder.status === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {recentOrder.status}
                  </span>
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">{new Date(recentOrder.createdAt).toLocaleDateString()}</p>
                    <p className="font-bold text-foreground">₹{recentOrder.total.toLocaleString('en-IN')}</p>
                  </div>
                  <Link href={`/orders`} className="text-xs font-semibold text-primary flex items-center gap-1 hover:underline">
                    Track <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="bg-ivory border border-border rounded-2xl p-6 text-center">
                <p className="text-sm text-muted-foreground mb-3">No recent orders found.</p>
                <Link href="/products" className="text-sm font-semibold text-primary hover:underline">Browse Products</Link>
              </div>
            )}
          </motion.div>

          {/* Tips / Info */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-gradient-to-br from-green-50 to-emerald-100 border border-emerald-200 rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 text-6xl opacity-20 rotate-12">🌿</div>
            <h3 className="font-heading font-bold text-emerald-900 mb-2 relative z-10">Daily Wellness Tip</h3>
            <p className="text-sm text-emerald-800/80 leading-relaxed relative z-10 mb-4">
              Start your day with a glass of warm water and lemon to kickstart your digestion (Agni) and flush out toxins (Ama).
            </p>
            <Link href="/blog" className="inline-block text-xs font-bold text-emerald-700 bg-white/60 hover:bg-white px-3 py-1.5 rounded-lg transition-colors relative z-10">
              Read More Articles
            </Link>
          </motion.div>

        </div>
      </div>
    </div>
  );
}
