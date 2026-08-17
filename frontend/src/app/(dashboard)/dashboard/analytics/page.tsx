'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, Users, Calendar, Package,
  AlertTriangle, BarChart2, RefreshCw,
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar,
} from 'recharts';
import api from '@/lib/axios';

// ─── Types ────────────────────────────────────────────────────────────────────
interface RevenueData {
  chartData:    Array<{ month: string; revenue: number; orders: number }>;
  totalRevenue: number;
}
interface ApptData {
  total:          number;
  completed:      number;
  cancelled:      number;
  completionRate: number;
  typeBreakdown:  Array<{ name: string; value: number }>;
  topSlots:       Array<{ slot: string; count: number }>;
}
interface ProductData {
  topProducts: Array<{ id: string; name: string; totalSold: number; totalOrders: number; inventoryCount: number }>;
  lowStock:    Array<{ id: string; name: string; inventoryCount: number }>;
}
interface PatientData {
  total:          number;
  newThisMonth:   number;
  repeatPatients: number;
  commonSymptoms: Array<{ symptom: string; count: number }>;
}

// ─── Color palettes ───────────────────────────────────────────────────────────
const CHART_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: React.ElementType; label: string; value: string | number; sub?: string; color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-900 border border-gray-800 rounded-2xl p-5"
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-gray-400 text-sm">{label}</p>
        <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center`}>
          <Icon className="w-4.5 h-4.5 text-white" />
        </div>
      </div>
      <p className="text-3xl font-bold text-white">{value}</p>
      {sub && <p className="text-gray-500 text-xs mt-1">{sub}</p>}
    </motion.div>
  );
}

// ─── Custom tooltip ───────────────────────────────────────────────────────────
interface TooltipPayloadItem { name: string; value: number | string; color: string; }
function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipPayloadItem[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-xl p-3 text-sm shadow-xl">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((p, i: number) => (
        <p key={i} style={{ color: p.color }} className="font-semibold">
          {p.name}: {p.name === 'Revenue' || p.name === 'revenue' ? `₹${Number(p.value).toLocaleString('en-IN')}` : p.value}
        </p>
      ))}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function AnalyticsPage() {
  const [revenue,    setRevenue]    = useState<RevenueData | null>(null);
  const [appts,      setAppts]      = useState<ApptData | null>(null);
  const [products,   setProducts]   = useState<ProductData | null>(null);
  const [patients,   setPatients]   = useState<PatientData | null>(null);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAll = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const [rRes, aRes, pRes, ptRes] = await Promise.all([
        api.get('/analytics/revenue'),
        api.get('/analytics/appointments'),
        api.get('/analytics/products'),
        api.get('/analytics/patients'),
      ]);
      setRevenue(rRes.data.data);
      setAppts(aRes.data.data);
      setProducts(pRes.data.data);
      setPatients(ptRes.data.data);
    } catch (err) {
      console.error('Analytics fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-gray-900 border border-gray-800 rounded-2xl animate-pulse" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => <div key={i} className="h-72 bg-gray-900 border border-gray-800 rounded-2xl animate-pulse" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <BarChart2 className="w-6 h-6 text-purple-400" /> Analytics
        </h1>
        <button
          onClick={() => fetchAll(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition text-sm"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* ── Stat cards ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={TrendingUp} label="Total Revenue" color="bg-emerald-600"
          value={`₹${Number(revenue?.totalRevenue ?? 0).toLocaleString('en-IN')}`}
          sub="All verified orders"
        />
        <StatCard
          icon={Calendar} label="Total Appointments" color="bg-blue-600"
          value={appts?.total ?? 0}
          sub={`${appts?.completionRate ?? 0}% completion rate`}
        />
        <StatCard
          icon={Users} label="Total Patients" color="bg-purple-600"
          value={patients?.total ?? 0}
          sub={`+${patients?.newThisMonth ?? 0} this month`}
        />
        <StatCard
          icon={Package} label="Low Stock Items" color="bg-amber-600"
          value={products?.lowStock.length ?? 0}
          sub="Products below 10 units"
        />
      </div>

      {/* ── Charts grid ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue line chart */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h2 className="text-white font-semibold mb-4">Revenue (Last 12 Months)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={revenue?.chartData ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" tick={{ fill: '#6b7280', fontSize: 11 }} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#10b981" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="orders"  name="Orders"  stroke="#3b82f6" strokeWidth={2} dot={false} strokeDasharray="4 2" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Appointments donut */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h2 className="text-white font-semibold mb-4">Appointment Type Breakdown</h2>
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="50%" height={200}>
              <PieChart>
                <Pie
                  data={appts?.typeBreakdown ?? []}
                  cx="50%" cy="50%"
                  innerRadius={55} outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {(appts?.typeBreakdown ?? []).map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-3">
              {(appts?.typeBreakdown ?? []).map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: CHART_COLORS[i] }} />
                  <div className="flex-1">
                    <p className="text-white text-sm">{item.name}</p>
                    <p className="text-gray-400 text-xs">{item.value} appointments</p>
                  </div>
                </div>
              ))}
              <div className="mt-2 pt-2 border-t border-gray-800">
                <p className="text-gray-400 text-xs">Completion rate</p>
                <p className="text-emerald-400 font-bold text-lg">{appts?.completionRate ?? 0}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Top products bar chart */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h2 className="text-white font-semibold mb-4">Top Products by Units Sold</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={products?.topProducts.slice(0, 8) ?? []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#6b7280', fontSize: 10 }} width={100} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="totalSold" name="Units Sold" fill="#10b981" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Patient insights */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
          <h2 className="text-white font-semibold">Patient Insights</h2>

          {/* Patient stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Total',   value: patients?.total          ?? 0 },
              { label: 'New (30d)', value: patients?.newThisMonth ?? 0 },
              { label: 'Repeat',  value: patients?.repeatPatients ?? 0 },
            ].map((s) => (
              <div key={s.label} className="bg-gray-800 rounded-xl p-3 text-center">
                <p className="text-2xl font-bold text-white">{s.value}</p>
                <p className="text-gray-500 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Common symptoms */}
          <div>
            <p className="text-gray-400 text-sm mb-2 font-medium">Most Common Symptoms</p>
            <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
              {(patients?.commonSymptoms ?? []).map((s, i) => {
                const max = patients?.commonSymptoms[0]?.count ?? 1;
                return (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-gray-400 text-xs w-4 text-right">{i + 1}.</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-gray-200 text-xs capitalize">{s.symptom}</span>
                        <span className="text-gray-500 text-xs">{s.count}</span>
                      </div>
                      <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all"
                          style={{ width: `${(s.count / max) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
              {(!patients?.commonSymptoms || patients.commonSymptoms.length === 0) && (
                <p className="text-gray-600 text-xs">No consultation data yet</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Low stock alert */}
      {products?.lowStock && products.lowStock.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5">
          <h2 className="text-amber-400 font-semibold flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5" /> Low Stock Alert
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {products.lowStock.map((p) => (
              <div key={p.id} className="bg-gray-900 border border-amber-500/20 rounded-xl p-3">
                <p className="text-white text-sm font-medium truncate">{p.name}</p>
                <p className={`text-xs mt-0.5 ${p.inventoryCount === 0 ? 'text-red-400' : 'text-amber-400'}`}>
                  {p.inventoryCount === 0 ? '⚠️ Out of stock' : `${p.inventoryCount} units left`}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top slots */}
      {appts?.topSlots && appts.topSlots.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h2 className="text-white font-semibold mb-3">Most Popular Time Slots</h2>
          <div className="flex flex-wrap gap-2">
            {appts.topSlots.map((s, i) => (
              <div key={i} className={`px-4 py-2 rounded-xl border text-sm ${i === 0 ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' : 'bg-gray-800 border-gray-700 text-gray-300'}`}>
                🕐 {s.slot} — <span className="font-semibold">{s.count}</span> bookings
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
