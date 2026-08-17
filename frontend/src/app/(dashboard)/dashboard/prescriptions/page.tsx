'use client';

import { FileText } from 'lucide-react';
import Link from 'next/link';

export default function PrescriptionsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white flex items-center gap-2">
        <FileText className="w-6 h-6 text-emerald-400" /> Prescriptions
      </h1>
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-12 text-center">
        <FileText className="w-16 h-16 text-gray-700 mx-auto mb-4" />
        <h2 className="text-white font-semibold text-lg mb-2">Prescriptions are generated automatically</h2>
        <p className="text-gray-400 text-sm max-w-sm mx-auto mb-6">
          When you save a consultation for a patient, a branded PDF prescription is automatically generated 
          and sent to the patient via WhatsApp. View individual prescriptions from the patient&apos;s EMR page.
        </p>
        <Link
          href="/dashboard/patients"
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm transition"
        >
          Go to Patients
        </Link>
      </div>
    </div>
  );
}
