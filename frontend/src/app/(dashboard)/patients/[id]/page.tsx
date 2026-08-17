'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  User, Phone, Mail, Plus, Trash2,
  FileText, Package, Star, Send, ChevronDown, ChevronUp,
  Search, ShoppingBag, AlertCircle, CheckCircle2, Video, MapPin,
  Download, X,
} from 'lucide-react';
import api from '@/lib/axios';

// ─── Zod schema ───────────────────────────────────────────────────────────────
const consultSchema = z.object({
  appointmentId:      z.string().min(1, 'Select appointment'),
  symptoms:           z.string().min(3, 'Symptoms required'),
  durationOfSymptoms: z.string().optional(),
  currentMedicines:   z.string().optional(),
  diagnosis:          z.string().min(3, 'Diagnosis required'),
  prescribedMedicines: z.array(z.object({
    name:     z.string().min(1, 'Required'),
    dosage:   z.string().min(1, 'Required'),
    duration: z.string().min(1, 'Required'),
    timing:   z.string().min(1, 'Required'),
  })).min(1, 'At least 1 medicine'),
  doctorNotes:  z.string().optional(),
  followUpDate: z.string().optional(),
});

type ConsultForm = z.infer<typeof consultSchema>;

// ─── Types ────────────────────────────────────────────────────────────────────
interface Patient {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  avatar: string | null;
  createdAt: string;
  healthProfile: {
    age?: number;
    gender?: string;
    bodyType?: string;
    dominantDosha?: string;
    existingConditions?: string;
    allergies?: string;
    currentMedications?: string;
  } | null;
  addresses: Array<{ line1: string; city: string; state: string; pincode: string }>;
  appointmentsAsPatient: Array<{
    id: string;
    date: string;
    startTime: string;
    endTime: string;
    type: 'ONLINE' | 'OFFLINE';
    status: string;
    tokenNumber: number | null;
    meetingLink: string | null;
    consultation: {
      id: string;
      symptoms: string;
      diagnosis: string;
      prescribedMedicines: unknown;
      doctorNotes: string | null;
      prescriptionPdfUrl: string | null;
      followUpDate: string | null;
      createdAt: string;
    } | null;
  }>;
  orders: Array<{
    id: string;
    totalAmount: number;
    status: string;
    createdAt: string;
    items: Array<{ quantity: number; product: { name: string; imageUrls: string[] } }>;
  }>;
  recommendationsReceived: Array<{
    id: string;
    note: string | null;
    createdAt: string;
    product: { id: string; name: string; imageUrls: string[]; price: number; slug: string };
  }>;
}

// ─── Doshа Badge ─────────────────────────────────────────────────────────────
const doshaBadge: Record<string, string> = {
  VATA:'bg-blue-500/20 text-blue-300',PITTA:'bg-red-500/20 text-red-300',
  KAPHA:'bg-emerald-500/20 text-emerald-300',TRIDOSHIC:'bg-purple-500/20 text-purple-300',
  UNKNOWN:'bg-gray-600/20 text-gray-400',
};

const statusColor: Record<string, string> = {
  PENDING:'text-yellow-400',CONFIRMED:'text-blue-400',COMPLETED:'text-emerald-400',
  CANCELLED:'text-red-400',NO_SHOW:'text-gray-400',
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [patient,        setPatient]        = useState<Patient | null>(null);
  const [loading,        setLoading]        = useState(true);
  const [saving,         setSaving]         = useState(false);
  const [saveSuccess,    setSaveSuccess]    = useState(false);
  const [expandedAppt,   setExpandedAppt]   = useState<string | null>(null);
  const [productSearch,  setProductSearch]  = useState('');
  const [products,       setProducts]       = useState<Array<{ id: string; name: string; price: number }>>([]);
  const [,              setRecLoading]     = useState(false);
  const [recNote,        setRecNote]        = useState('');
  const [selectedProd,   setSelectedProd]   = useState<string | null>(null);
  const [recSaving,      setRecSaving]      = useState(false);

  // Form
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<ConsultForm>({
    resolver: zodResolver(consultSchema),
    defaultValues: {
      prescribedMedicines: [{ name: '', dosage: '', duration: '', timing: '' }],
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'prescribedMedicines' });

  // ── Fetch patient ──────────────────────────────────────────────────────────
  useEffect(() => {
    api.get(`/doctor/patients/${id}`)
      .then((res) => setPatient(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  // ── Product search ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!productSearch) { setProducts([]); return; }
    setRecLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await api.get(`/products?search=${encodeURIComponent(productSearch)}&limit=6`);
        setProducts(res.data.data?.products ?? []);
      } catch { setProducts([]); }
      finally { setRecLoading(false); }
    }, 300);
    return () => clearTimeout(t);
  }, [productSearch]);

  // ── Save consultation ──────────────────────────────────────────────────────
  const onSubmit = async (data: ConsultForm) => {
    setSaving(true);
    try {
      await api.post('/doctor/consultations', data);
      setSaveSuccess(true);
      reset({ prescribedMedicines: [{ name: '', dosage: '', duration: '', timing: '' }] });
      // Refresh patient
      const res = await api.get(`/doctor/patients/${id}`);
      setPatient(res.data.data);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err: unknown) {
      console.error('Save consultation error:', (err as { response?: { data?: unknown } }).response?.data ?? err);
    } finally {
      setSaving(false);
    }
  };

  // ── Recommend product ──────────────────────────────────────────────────────
  const recommendProduct = async () => {
    if (!selectedProd) return;
    setRecSaving(true);
    try {
      await api.post('/recommendations', { patientId: id, productId: selectedProd, note: recNote });
      const res = await api.get(`/doctor/patients/${id}`);
      setPatient(res.data.data);
      setSelectedProd(null);
      setProductSearch('');
      setRecNote('');
      setProducts([]);
    } catch (err) {
      console.error('Recommend error:', err);
    } finally {
      setRecSaving(false);
    }
  };

  // ── Remove recommendation ──────────────────────────────────────────────────
  const removeRecommendation = async (recId: string) => {
    try {
      await api.delete(`/recommendations/${recId}`);
      setPatient((p) => p ? {
        ...p,
        recommendationsReceived: p.recommendationsReceived.filter((r) => r.id !== recId),
      } : p);
    } catch (err) {
      console.error('Remove rec error:', err);
    }
  };

  // ── Pending appointments for form select ───────────────────────────────────
  const pendingAppts = patient?.appointmentsAsPatient.filter(
    (a) => (a.status === 'CONFIRMED' || a.status === 'PENDING') && !a.consultation
  ) ?? [];

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-32 bg-gray-900 border border-gray-800 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-96 bg-gray-900 border border-gray-800 rounded-2xl animate-pulse" />
          <div className="h-96 bg-gray-900 border border-gray-800 rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!patient) {
    return <div className="text-center py-20 text-gray-400">Patient not found</div>;
  }

  const dosha = patient.healthProfile?.dominantDosha ?? 'UNKNOWN';

  return (
    <div className="space-y-6">
      {/* ── Patient Header ──────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-900 border border-gray-800 rounded-2xl p-6"
      >
        <div className="flex items-start gap-5 flex-wrap">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
            {patient.name?.charAt(0) ?? <User />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-white">{patient.name ?? 'Unknown Patient'}</h1>
              <span className={`px-3 py-1 rounded-full text-xs ${doshaBadge[dosha] ?? doshaBadge.UNKNOWN}`}>
                {dosha}
              </span>
            </div>
            <div className="flex items-center gap-4 mt-2 flex-wrap">
              {patient.phone  && <span className="text-gray-400 text-sm flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {patient.phone}</span>}
              {patient.email  && <span className="text-gray-400 text-sm flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {patient.email}</span>}
              {patient.healthProfile?.age && <span className="text-gray-400 text-sm">{patient.healthProfile.age} yrs • {patient.healthProfile.gender}</span>}
            </div>
            <div className="flex items-center gap-4 mt-2 flex-wrap text-xs text-gray-500">
              {patient.healthProfile?.existingConditions && <span>Conditions: {patient.healthProfile.existingConditions}</span>}
              {patient.healthProfile?.allergies && <span className="text-amber-400">⚠️ Allergies: {patient.healthProfile.allergies}</span>}
            </div>
          </div>
          <div className="flex gap-3 flex-shrink-0 text-center">
            <div className="bg-gray-800 rounded-xl px-4 py-2">
              <p className="text-2xl font-bold text-emerald-400">{patient.appointmentsAsPatient.length}</p>
              <p className="text-gray-500 text-xs mt-0.5">Appointments</p>
            </div>
            <div className="bg-gray-800 rounded-xl px-4 py-2">
              <p className="text-2xl font-bold text-blue-400">{patient.orders.length}</p>
              <p className="text-gray-500 text-xs mt-0.5">Orders</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Two-column layout ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT: History */}
        <div className="space-y-5">
          {/* Consultation History */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-800">
              <h2 className="text-white font-semibold flex items-center gap-2">
                <FileText className="w-5 h-5 text-emerald-400" /> Consultation History
              </h2>
            </div>
            <div className="divide-y divide-gray-800 max-h-[400px] overflow-y-auto">
              {patient.appointmentsAsPatient.length === 0 ? (
                <p className="text-center text-gray-500 py-10">No appointments yet</p>
              ) : patient.appointmentsAsPatient.map((appt) => (
                <div key={appt.id} className="px-5 py-3">
                  <button
                    onClick={() => setExpandedAppt(expandedAppt === appt.id ? null : appt.id)}
                    className="flex items-center justify-between w-full text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-center">
                        <p className="text-white text-sm font-medium">
                          {new Date(appt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </p>
                        <p className="text-gray-500 text-xs">{appt.startTime}</p>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs ${statusColor[appt.status] ?? 'text-gray-400'}`}>{appt.status}</span>
                          {appt.type === 'ONLINE'
                            ? <span className="text-xs text-blue-400 flex items-center gap-0.5"><Video className="w-3 h-3" /> Online</span>
                            : <span className="text-xs text-amber-400 flex items-center gap-0.5"><MapPin className="w-3 h-3" /> Clinic</span>
                          }
                          {appt.consultation && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                        </div>
                      </div>
                    </div>
                    {appt.consultation && (expandedAppt === appt.id ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />)}
                  </button>

                  <AnimatePresence>
                    {expandedAppt === appt.id && appt.consultation && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-3 bg-gray-800/50 rounded-xl p-3 text-sm space-y-2">
                          <p><span className="text-gray-400">Symptoms:</span> <span className="text-white">{appt.consultation.symptoms}</span></p>
                          <p><span className="text-gray-400">Diagnosis:</span> <span className="text-white">{appt.consultation.diagnosis}</span></p>
                          {appt.consultation.doctorNotes && (
                            <p><span className="text-gray-400">Notes:</span> <span className="text-white">{appt.consultation.doctorNotes}</span></p>
                          )}
                          {appt.consultation.followUpDate && (
                            <p><span className="text-gray-400">Follow-up:</span> <span className="text-emerald-400">{new Date(appt.consultation.followUpDate).toLocaleDateString('en-IN')}</span></p>
                          )}
                          {appt.consultation.prescriptionPdfUrl && (
                            <a
                              href={appt.consultation.prescriptionPdfUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 transition"
                            >
                              <Download className="w-3.5 h-3.5" /> Download Prescription
                            </a>
                          )}
                          {/* Medicines */}
                          {Array.isArray(appt.consultation.prescribedMedicines) && appt.consultation.prescribedMedicines.length > 0 && (
                            <div className="mt-2">
                              <p className="text-gray-400 text-xs mb-1">Medicines:</p>
                              <div className="space-y-1">
                                {(appt.consultation.prescribedMedicines as Array<{ name: string; dosage: string; duration: string; timing: string }>).map((m, i) => (
                                  <div key={i} className="bg-gray-700/50 rounded px-2 py-1 text-xs text-gray-200">
                                    {m.name} — {m.dosage} | {m.duration} | {m.timing}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>

          {/* Orders */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-800">
              <h2 className="text-white font-semibold flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-400" /> Recent Orders
              </h2>
            </div>
            <div className="divide-y divide-gray-800 max-h-[220px] overflow-y-auto">
              {patient.orders.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No orders yet</p>
              ) : patient.orders.map((order) => (
                <div key={order.id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-white text-sm">#{order.id.slice(-8).toUpperCase()}</p>
                    <p className="text-gray-500 text-xs">{order.items.map((i) => i.product.name).join(', ')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white text-sm">₹{Number(order.totalAmount).toLocaleString('en-IN')}</p>
                    <p className={`text-xs ${statusColor[order.status] ?? 'text-gray-400'}`}>{order.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-800">
              <h2 className="text-white font-semibold flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-400" /> Recommended Products
              </h2>
            </div>
            <div className="p-5 space-y-3">
              {/* Search & recommend */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search product to recommend…"
                  value={productSearch}
                  onChange={(e) => { setProductSearch(e.target.value); setSelectedProd(null); }}
                  className="w-full pl-9 pr-3 py-2 bg-gray-800 border border-gray-700 focus:border-emerald-500 rounded-lg text-white placeholder-gray-500 text-sm outline-none"
                />
              </div>

              {/* Product results */}
              {products.length > 0 && (
                <div className="bg-gray-800 border border-gray-700 rounded-xl overflow-hidden max-h-40 overflow-y-auto">
                  {products.map((prod) => (
                    <button
                      key={prod.id}
                      onClick={() => { setSelectedProd(prod.id); setProductSearch(prod.name); setProducts([]); }}
                      className={`flex items-center gap-2 w-full px-3 py-2 text-left hover:bg-gray-700 transition text-sm ${selectedProd === prod.id ? 'bg-emerald-600/20' : ''}`}
                    >
                      <Package className="w-4 h-4 text-gray-500 flex-shrink-0" />
                      <span className="text-white truncate">{prod.name}</span>
                      <span className="text-gray-400 ml-auto text-xs">₹{Number(prod.price).toLocaleString('en-IN')}</span>
                    </button>
                  ))}
                </div>
              )}

              {selectedProd && (
                <>
                  <input
                    type="text"
                    placeholder="Note (optional, e.g. take after meals)…"
                    value={recNote}
                    onChange={(e) => setRecNote(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 focus:border-emerald-500 rounded-lg text-white placeholder-gray-500 text-sm outline-none"
                  />
                  <button
                    onClick={recommendProduct}
                    disabled={recSaving}
                    className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {recSaving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Star className="w-4 h-4" /> Recommend Product</>}
                  </button>
                </>
              )}

              {/* Current recommendations */}
              {patient.recommendationsReceived.length > 0 && (
                <div className="space-y-2 mt-2">
                  {patient.recommendationsReceived.map((rec) => (
                    <div key={rec.id} className="flex items-center gap-2 bg-gray-800/60 rounded-lg px-3 py-2">
                      <Package className="w-4 h-4 text-amber-400 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-sm truncate">{rec.product.name}</p>
                        {rec.note && <p className="text-gray-400 text-xs truncate">{rec.note}</p>}
                      </div>
                      <button
                        onClick={() => removeRecommendation(rec.id)}
                        className="p-1 text-gray-600 hover:text-red-400 transition"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: New Consultation Form */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden h-fit">
          <div className="px-5 py-4 border-b border-gray-800 bg-emerald-600/10">
            <h2 className="text-white font-semibold flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-400" /> New Consultation
            </h2>
          </div>

          {pendingAppts.length === 0 ? (
            <div className="p-6 text-center">
              <AlertCircle className="w-10 h-10 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400 text-sm">No confirmed appointments without consultation</p>
              <p className="text-gray-600 text-xs mt-1">Confirm an appointment first via the Calendar</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
              {/* Success */}
              <AnimatePresence>
                {saveSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 text-emerald-400 text-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Consultation saved! PDF prescription generated.
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Appointment select */}
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Appointment *</label>
                <select
                  {...register('appointmentId')}
                  className="w-full px-3 py-2.5 bg-gray-800 border border-gray-700 focus:border-emerald-500 rounded-xl text-white text-sm outline-none"
                >
                  <option value="">Select appointment…</option>
                  {pendingAppts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {new Date(a.date).toLocaleDateString('en-IN')} — {a.startTime} ({a.type})
                    </option>
                  ))}
                </select>
                {errors.appointmentId && <p className="text-red-400 text-xs mt-1">{errors.appointmentId.message}</p>}
              </div>

              {/* Symptoms */}
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Chief Complaints / Symptoms *</label>
                <textarea
                  {...register('symptoms')}
                  rows={2}
                  placeholder="e.g. Chronic fatigue, digestive issues, bloating…"
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 focus:border-emerald-500 rounded-xl text-white text-sm placeholder-gray-600 outline-none resize-none"
                />
                {errors.symptoms && <p className="text-red-400 text-xs mt-1">{errors.symptoms.message}</p>}
              </div>

              {/* Duration + Current Medicines in 2 cols */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-gray-400 text-xs mb-1 block">Duration of Symptoms</label>
                  <input
                    {...register('durationOfSymptoms')}
                    placeholder="e.g. 2 weeks"
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 focus:border-emerald-500 rounded-xl text-white text-sm placeholder-gray-600 outline-none"
                  />
                </div>
                <div>
                  <label className="text-gray-400 text-xs mb-1 block">Current Medicines</label>
                  <input
                    {...register('currentMedicines')}
                    placeholder="If any"
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 focus:border-emerald-500 rounded-xl text-white text-sm placeholder-gray-600 outline-none"
                  />
                </div>
              </div>

              {/* Diagnosis */}
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Diagnosis *</label>
                <textarea
                  {...register('diagnosis')}
                  rows={2}
                  placeholder="Ayurvedic diagnosis…"
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 focus:border-emerald-500 rounded-xl text-white text-sm placeholder-gray-600 outline-none resize-none"
                />
                {errors.diagnosis && <p className="text-red-400 text-xs mt-1">{errors.diagnosis.message}</p>}
              </div>

              {/* Prescribed Medicines */}
              <div>
                <label className="text-gray-400 text-xs mb-2 block">Prescribed Medicines *</label>
                <div className="space-y-2">
                  {fields.map((field, i) => (
                    <div key={field.id} className="grid grid-cols-5 gap-2 items-center bg-gray-800/50 rounded-xl p-2">
                      <input
                        {...register(`prescribedMedicines.${i}.name`)}
                        placeholder="Name"
                        className="col-span-2 px-2 py-1.5 bg-gray-800 border border-gray-700 focus:border-emerald-500 rounded-lg text-white text-xs placeholder-gray-600 outline-none"
                      />
                      <input
                        {...register(`prescribedMedicines.${i}.dosage`)}
                        placeholder="Dosage"
                        className="px-2 py-1.5 bg-gray-800 border border-gray-700 focus:border-emerald-500 rounded-lg text-white text-xs placeholder-gray-600 outline-none"
                      />
                      <input
                        {...register(`prescribedMedicines.${i}.duration`)}
                        placeholder="Duration"
                        className="px-2 py-1.5 bg-gray-800 border border-gray-700 focus:border-emerald-500 rounded-lg text-white text-xs placeholder-gray-600 outline-none"
                      />
                      <div className="flex items-center gap-1">
                        <input
                          {...register(`prescribedMedicines.${i}.timing`)}
                          placeholder="When"
                          className="flex-1 px-2 py-1.5 bg-gray-800 border border-gray-700 focus:border-emerald-500 rounded-lg text-white text-xs placeholder-gray-600 outline-none"
                        />
                        {fields.length > 1 && (
                          <button type="button" onClick={() => remove(i)} className="p-1 text-red-400 hover:text-red-300">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {errors.prescribedMedicines && (
                  <p className="text-red-400 text-xs mt-1">{errors.prescribedMedicines?.message ?? (errors.prescribedMedicines as { [key: number]: { name?: { message?: string } } } | undefined)?.[0]?.name?.message}</p>
                )}
                <button
                  type="button"
                  onClick={() => append({ name: '', dosage: '', duration: '', timing: '' })}
                  className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 text-xs mt-2 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Medicine
                </button>
              </div>

              {/* Doctor Notes */}
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Doctor&apos;s Notes</label>
                <textarea
                  {...register('doctorNotes')}
                  rows={2}
                  placeholder="Lifestyle advice, dietary recommendations…"
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 focus:border-emerald-500 rounded-xl text-white text-sm placeholder-gray-600 outline-none resize-none"
                />
              </div>

              {/* Follow-up date */}
              <div>
                <label className="text-gray-400 text-xs mb-1 block">Follow-up Date</label>
                <input
                  type="date"
                  {...register('followUpDate')}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 focus:border-emerald-500 rounded-xl text-white text-sm outline-none"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saving
                  ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving…</>
                  : <><Send className="w-4 h-4" /> Save Consultation & Generate PDF</>
                }
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
