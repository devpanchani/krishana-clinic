'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Search, Users, Phone, Mail, Calendar, Clock,
  ChevronLeft, ChevronRight, ArrowRight, User,
} from 'lucide-react';
import Link from 'next/link';
import api from '@/lib/axios';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Patient {
  id:           string;
  name:         string | null;
  phone:        string | null;
  email:        string | null;
  avatar:       string | null;
  createdAt:    string;
  lastVisit:    string | null;
  totalConsults: number;
  healthProfile?: { dominantDosha?: string; age?: number; gender?: string } | null;
}

interface Pagination {
  page:  number;
  limit: number;
  total: number;
  pages: number;
}

// ─── Dosha Badge ──────────────────────────────────────────────────────────────
const doshaBadge: Record<string, string> = {
  VATA:     'bg-blue-500/20 text-blue-300 border-blue-500/30',
  PITTA:    'bg-red-500/20 text-red-300 border-red-500/30',
  KAPHA:    'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  TRIDOSHIC:'bg-purple-500/20 text-purple-300 border-purple-500/30',
  UNKNOWN:  'bg-gray-600/20 text-gray-400 border-gray-600/30',
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function PatientsPage() {
  const [patients,   setPatients]   = useState<Patient[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, limit: 20, total: 0, pages: 0 });
  const [search,     setSearch]     = useState('');
  const [loading,    setLoading]    = useState(true);
  const [page,       setPage]       = useState(1);

  const fetchPatients = useCallback(async (p = 1, q = '') => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(p), limit: '20' });
      if (q) params.set('search', q);
      const res = await api.get(`/doctor/patients?${params}`);
      setPatients(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error('fetchPatients error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => fetchPatients(1, search), 300);
    setPage(1);
    return () => clearTimeout(t);
  }, [search, fetchPatients]);

  useEffect(() => { fetchPatients(page, search); }, [page, fetchPatients, search]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Users className="w-6 h-6 text-emerald-400" /> Patients
          <span className="text-gray-500 text-lg font-normal">({pagination.total})</span>
        </h1>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
        <input
          type="text"
          placeholder="Search patients by name, phone, or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-gray-900 border border-gray-800 focus:border-emerald-500 rounded-xl text-white placeholder-gray-500 outline-none transition"
        />
      </div>

      {/* Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-800/50">
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider hidden md:table-cell">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider hidden lg:table-cell">Dosha</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider hidden xl:table-cell">Last Visit</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">Consults</th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-400 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(5)].map((_, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-4 bg-gray-800 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : patients.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-gray-500">
                    <User className="w-12 h-12 mx-auto mb-2 text-gray-700" />
                    {search ? 'No patients found matching your search' : 'No patients yet'}
                  </td>
                </tr>
              ) : (
                patients.map((patient, i) => (
                  <motion.tr
                    key={patient.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.03 }}
                    className="hover:bg-gray-800/40 transition"
                  >
                    {/* Patient */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                          {patient.name?.charAt(0) ?? '?'}
                        </div>
                        <div>
                          <p className="text-white font-medium text-sm">{patient.name ?? 'Unknown'}</p>
                          {patient.healthProfile?.age && (
                            <p className="text-gray-500 text-xs">
                              {patient.healthProfile.age} yrs {patient.healthProfile.gender ? `• ${patient.healthProfile.gender}` : ''}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="px-6 py-4 hidden md:table-cell">
                      <div className="space-y-0.5">
                        {patient.phone && (
                          <p className="text-gray-300 text-sm flex items-center gap-1">
                            <Phone className="w-3 h-3 text-gray-500" /> {patient.phone}
                          </p>
                        )}
                        {patient.email && (
                          <p className="text-gray-500 text-xs flex items-center gap-1 truncate max-w-[160px]">
                            <Mail className="w-3 h-3" /> {patient.email}
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Dosha */}
                    <td className="px-6 py-4 hidden lg:table-cell">
                      {patient.healthProfile?.dominantDosha ? (
                        <span className={`px-2 py-0.5 text-xs rounded-full border ${doshaBadge[patient.healthProfile.dominantDosha] ?? doshaBadge.UNKNOWN}`}>
                          {patient.healthProfile.dominantDosha}
                        </span>
                      ) : (
                        <span className="text-gray-600 text-xs">—</span>
                      )}
                    </td>

                    {/* Last visit */}
                    <td className="px-6 py-4 hidden xl:table-cell">
                      {patient.lastVisit ? (
                        <p className="text-gray-300 text-sm flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-gray-500" />
                          {new Date(patient.lastVisit).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      ) : (
                        <span className="text-gray-600 text-xs">Never</span>
                      )}
                    </td>

                    {/* Consults */}
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 text-sm text-white bg-gray-800 px-2.5 py-1 rounded-lg">
                        <Clock className="w-3.5 h-3.5 text-emerald-400" /> {patient.totalConsults}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/dashboard/patients/${patient.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs transition"
                      >
                        View <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="px-6 py-4 border-t border-gray-800 flex items-center justify-between">
            <p className="text-gray-400 text-sm">
              Showing {((pagination.page - 1) * pagination.limit) + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-white text-sm px-2">{page} / {pagination.pages}</span>
              <button
                onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                disabled={page === pagination.pages}
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
