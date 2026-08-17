'use client';

import { Settings } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

export default function SettingsPage() {
  const { user } = useAuthStore();
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white flex items-center gap-2">
        <Settings className="w-6 h-6 text-gray-400" /> Settings
      </h1>
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4 max-w-lg">
        <h2 className="text-white font-semibold">Account Information</h2>
        <div className="space-y-3">
          <div>
            <label className="text-gray-400 text-xs block mb-1">Name</label>
            <p className="text-white">{user?.name ?? '—'}</p>
          </div>
          <div>
            <label className="text-gray-400 text-xs block mb-1">Email</label>
            <p className="text-white">{user?.email ?? '—'}</p>
          </div>
          <div>
            <label className="text-gray-400 text-xs block mb-1">Role</label>
            <p className="text-white capitalize">{user?.role?.toLowerCase() ?? '—'}</p>
          </div>
          <div>
            <label className="text-gray-400 text-xs block mb-1">Phone</label>
            <p className="text-white">{user?.phone ?? '—'}</p>
          </div>
        </div>
        <p className="text-gray-600 text-xs">
          To update account details, please contact the clinic administrator.
        </p>
      </div>
    </div>
  );
}
