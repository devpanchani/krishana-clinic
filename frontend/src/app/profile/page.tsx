'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import api from '@/lib/axios';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';

// ─── Types ────────────────────────────────────────────────────────────────────
interface HealthProfile {
  age: number | null;
  gender: string | null;
  bodyType: string | null;
  existingConditions: string | null;
  allergies: string | null;
  currentMedications: string | null;
  dominantDosha: string;
}

interface Address {
  id: string;
  label: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

const DOSHA_OPTIONS = ['UNKNOWN', 'VATA', 'PITTA', 'KAPHA', 'TRIDOSHIC'];
const GENDER_OPTIONS = ['Male', 'Female', 'Other'];
const BODY_OPTIONS = ['Lean', 'Medium', 'Heavy'];

// ─── Address Form (shared for add/edit) ───────────────────────────────────────
const emptyAddress = { label: 'Home', line1: '', line2: '', city: '', state: 'Gujarat', pincode: '' };

function AddressForm({ initial, onSave, onCancel, loading }: {
  initial: typeof emptyAddress;
  onSave: (data: typeof emptyAddress) => void;
  onCancel: () => void;
  loading: boolean;
}) {
  const [form, setForm] = useState(initial);
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="bg-ivory rounded-xl p-5 border border-border space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">Label</label>
          <select className="input" value={form.label} onChange={(e) => set('label', e.target.value)}>
            {['Home', 'Work', 'Other'].map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label">Address Line 1 *</label>
        <input className="input" placeholder="Flat/House No, Street, Area" value={form.line1}
          onChange={(e) => set('line1', e.target.value)} />
      </div>
      <div>
        <label className="label">Address Line 2</label>
        <input className="input" placeholder="Landmark (optional)" value={form.line2 ?? ''}
          onChange={(e) => set('line2', e.target.value)} />
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="label">City *</label>
          <input className="input" placeholder="Ahmedabad" value={form.city}
            onChange={(e) => set('city', e.target.value)} />
        </div>
        <div>
          <label className="label">State *</label>
          <input className="input" placeholder="Gujarat" value={form.state}
            onChange={(e) => set('state', e.target.value)} />
        </div>
        <div>
          <label className="label">Pincode *</label>
          <input className="input" placeholder="380049" maxLength={6} value={form.pincode}
            onChange={(e) => set('pincode', e.target.value.replace(/\D/g, ''))} />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button
          onClick={() => onSave(form)}
          disabled={loading || !form.line1 || !form.city || !form.state || form.pincode.length !== 6}
          className="btn-primary"
        >
          {loading ? 'Saving...' : 'Save Address'}
        </button>
        <button onClick={onCancel} className="btn-ghost">Cancel</button>
      </div>
    </div>
  );
}

// ─── Main Profile Page ────────────────────────────────────────────────────────
export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, updateUser } = useAuthStore();
  const addItem = useCartStore((s) => s.addItem);

  const [tab, setTab] = useState<'health' | 'addresses' | 'recommendations'>('health');
  const [profile, setProfile] = useState<{ healthProfile: HealthProfile | null; addresses: Address[] } | null>(null);
  const [recommendations, setRecommendations] = useState<Array<{
    id: string;
    note: string | null;
    product: { id: string; name: string; imageUrls: string[]; price: number; discountPrice?: number; slug: string; doshaType?: string };
  }>>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrLoading, setAddrLoading] = useState(false);

  // Health form state
  const [healthForm, setHealthForm] = useState({
    name: user?.name ?? '',
    age: '' as string | number,
    gender: '',
    bodyType: '',
    existingConditions: '',
    allergies: '',
    currentMedications: '',
    dominantDosha: 'UNKNOWN',
  });

  // Redirect if not logged in
  useEffect(() => {
    if (!isAuthenticated) { router.push('/'); }
  }, [isAuthenticated, router]);

  // Fetch profile
  useEffect(() => {
    if (!isAuthenticated) return;
    Promise.all([
      api.get('/patients/profile'),
      api.get('/recommendations/my'),
    ])
      .then(([profileRes, recRes]) => {
        const data = profileRes.data;
        setProfile(data.data);
        setRecommendations(recRes.data.data ?? []);
        const hp = data.data.healthProfile;
        if (hp) {
          setHealthForm({
            name: data.data.name ?? '',
            age: hp.age ?? '',
            gender: hp.gender ?? '',
            bodyType: hp.bodyType ?? '',
            existingConditions: hp.existingConditions ?? '',
            allergies: hp.allergies ?? '',
            currentMedications: hp.currentMedications ?? '',
            dominantDosha: hp.dominantDosha ?? 'UNKNOWN',
          });
        }
      })
      .catch(() => setError('Failed to load profile'))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  const hf = (k: string, v: string) => setHealthForm((f) => ({ ...f, [k]: v }));

  // Save health profile
  const handleSaveHealth = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(''); setSuccess('');
    try {
      await api.put('/patients/profile', {
        ...healthForm,
        age: healthForm.age ? Number(healthForm.age) : null,
      });
      updateUser({ name: healthForm.name });
      setSuccess('Health profile saved successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch {
      setError('Failed to save health profile');
    } finally {
      setSaving(false);
    }
  };

  // Add address
  const handleAddAddress = async (formData: typeof emptyAddress) => {
    setAddrLoading(true);
    try {
      const { data } = await api.post('/patients/address', formData);
      setProfile((p) => p ? { ...p, addresses: [...p.addresses, data.data] } : p);
      setShowAddressForm(false);
    } catch {
      setError('Failed to add address');
    } finally {
      setAddrLoading(false);
    }
  };

  // Set default
  const handleSetDefault = async (id: string) => {
    try {
      await api.put(`/patients/address/${id}/default`);
      setProfile((p) => p ? {
        ...p,
        addresses: p.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
      } : p);
    } catch {
      setError('Failed to update default');
    }
  };

  // Delete address
  const handleDeleteAddress = async (id: string) => {
    if (!confirm('Delete this address?')) return;
    try {
      await api.delete(`/patients/address/${id}`);
      setProfile((p) => p ? { ...p, addresses: p.addresses.filter((a) => a.id !== id) } : p);
    } catch {
      setError('Failed to delete address');
    }
  };

  if (!isAuthenticated) return null;

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-ivory pt-24 pb-16">
        <div className="container-brand max-w-4xl">

          {/* Header */}
          <div className="mb-8">
            <h1 className="font-heading text-3xl text-primary font-bold">My Profile</h1>
            <p className="text-muted-foreground mt-1">Manage your health information and saved addresses</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-8 bg-white p-1 rounded-xl border border-border w-fit flex-wrap">
            {[{key:'health',label:'🏥 Health Info'},{key:'addresses',label:'📍 Address Book'},{key:'recommendations',label:`⭐ Doctor Recommended${recommendations.length>0?' ('+recommendations.length+')':''}`}].map((t) => (
              <button
                key={t.key}
                id={`tab-${t.key}`}
                onClick={() => setTab(t.key as 'health' | 'addresses' | 'recommendations')}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                  tab === t.key
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Loading */}
          {loading && (
            <div className="bg-white rounded-2xl p-12 text-center shadow-card">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-muted-foreground">Loading profile...</p>
            </div>
          )}

          {/* Alerts */}
          {error && <p className="mb-4 px-4 py-3 bg-destructive/10 text-destructive rounded-xl text-sm">{error}</p>}
          {success && <p className="mb-4 px-4 py-3 bg-green-50 text-green-700 rounded-xl text-sm font-medium">{success}</p>}

          {/* ── Tab 1: Health Info ─────────────────────────────────────────── */}
          {!loading && tab === 'health' && (
            <form onSubmit={handleSaveHealth} className="bg-white rounded-2xl shadow-card p-8 space-y-6">
              <h2 className="font-heading text-lg text-foreground font-semibold border-b border-border pb-4">
                Personal & Health Information
              </h2>

              {/* Name */}
              <div>
                <label className="label">Full Name</label>
                <input className="input" placeholder="Dr. Priya Sharma" value={healthForm.name}
                  onChange={(e) => hf('name', e.target.value)} />
              </div>

              {/* Age + Gender + Body */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="label">Age</label>
                  <input type="number" className="input" placeholder="30" min={1} max={120}
                    value={healthForm.age} onChange={(e) => hf('age', e.target.value)} />
                </div>
                <div>
                  <label className="label">Gender</label>
                  <select className="input" value={healthForm.gender} onChange={(e) => hf('gender', e.target.value)}>
                    <option value="">Select</option>
                    {GENDER_OPTIONS.map((g) => <option key={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Body Type</label>
                  <select className="input" value={healthForm.bodyType} onChange={(e) => hf('bodyType', e.target.value)}>
                    <option value="">Select</option>
                    {BODY_OPTIONS.map((b) => <option key={b}>{b}</option>)}
                  </select>
                </div>
              </div>

              {/* Dosha */}
              <div>
                <label className="label">Dominant Dosha</label>
                <div className="flex flex-wrap gap-3 mt-1">
                  {DOSHA_OPTIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => hf('dominantDosha', d)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                        healthForm.dominantDosha === d
                          ? 'bg-primary text-white border-primary'
                          : 'bg-ivory text-foreground border-border hover:border-primary/50'
                      }`}
                    >
                      {d === 'UNKNOWN' ? '❓ Unknown' :
                       d === 'VATA' ? '💨 Vata' :
                       d === 'PITTA' ? '🔥 Pitta' :
                       d === 'KAPHA' ? '🌊 Kapha' : '✨ Tridoshic'}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Take our <a href="/dosha-quiz" className="text-primary hover:underline">Dosha Quiz</a> to find out your body type.
                </p>
              </div>

              {/* Medical info */}
              <div>
                <label className="label">Existing Conditions</label>
                <textarea className="input resize-none" rows={2}
                  placeholder="e.g. Diabetes, Hypertension, Thyroid (or 'None')"
                  value={healthForm.existingConditions}
                  onChange={(e) => hf('existingConditions', e.target.value)} />
              </div>
              <div>
                <label className="label">Known Allergies</label>
                <textarea className="input resize-none" rows={2}
                  placeholder="e.g. Nuts, Latex, Pollen (or 'None')"
                  value={healthForm.allergies}
                  onChange={(e) => hf('allergies', e.target.value)} />
              </div>
              <div>
                <label className="label">Current Medications</label>
                <textarea className="input resize-none" rows={2}
                  placeholder="List any medications you are currently taking"
                  value={healthForm.currentMedications}
                  onChange={(e) => hf('currentMedications', e.target.value)} />
              </div>

              <div className="pt-2 border-t border-border">
                <button id="save-health-btn" type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : 'Save Health Profile'}
                </button>
              </div>
            </form>
          )}

          {/* ── Tab 2: Address Book ─────────────────────────────────────────── */}
          {!loading && tab === 'addresses' && (
            <div className="space-y-4">
              {profile?.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className={`bg-white rounded-2xl p-6 shadow-card border transition-all ${
                    addr.isDefault ? 'border-primary/40 ring-1 ring-primary/20' : 'border-border'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-2.5 py-0.5 bg-primary/10 text-primary text-xs font-bold rounded-full">
                          {addr.label}
                        </span>
                        {addr.isDefault && (
                          <span className="px-2.5 py-0.5 bg-secondary/15 text-secondary text-xs font-bold rounded-full">
                            ✓ Default
                          </span>
                        )}
                      </div>
                      <p className="text-foreground font-medium">{addr.line1}</p>
                      {addr.line2 && <p className="text-muted-foreground text-sm">{addr.line2}</p>}
                      <p className="text-muted-foreground text-sm">
                        {addr.city}, {addr.state} — {addr.pincode}
                      </p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      {!addr.isDefault && (
                        <button
                          onClick={() => handleSetDefault(addr.id)}
                          className="text-xs text-primary border border-primary/30 px-3 py-1.5 rounded-lg hover:bg-primary/5 transition-colors"
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="text-xs text-destructive border border-destructive/30 px-3 py-1.5 rounded-lg hover:bg-destructive/5 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {profile?.addresses.length === 0 && (
                <div className="bg-white rounded-2xl p-12 text-center shadow-card border border-border">
                  <div className="text-5xl mb-4">📍</div>
                  <h3 className="font-heading text-lg text-foreground font-semibold mb-2">No addresses saved</h3>
                  <p className="text-muted-foreground text-sm mb-6">Add a delivery address for your orders.</p>
                </div>
              )}

              {/* Add address button / form */}
              {showAddressForm ? (
                <AddressForm
                  initial={emptyAddress}
                  onSave={handleAddAddress}
                  onCancel={() => setShowAddressForm(false)}
                  loading={addrLoading}
                />
              ) : (
                <button
                  id="add-address-btn"
                  onClick={() => setShowAddressForm(true)}
                  className="w-full py-3 border-2 border-dashed border-border text-muted-foreground rounded-2xl hover:border-primary/50 hover:text-primary transition-colors text-sm font-medium"
                >
                  + Add New Address
                </button>
              )}
            </div>
          )}

          {/* ── Tab 3: Doctor Recommended ───────────────────────────────── */}
          {!loading && tab === 'recommendations' && (
            <div>
              {recommendations.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center shadow-card border border-border">
                  <div className="text-5xl mb-4">⭐</div>
                  <h3 className="font-heading text-lg text-foreground font-semibold mb-2">No recommendations yet</h3>
                  <p className="text-muted-foreground text-sm">Your doctor will recommend products for you after your consultation.</p>
                </div>
              ) : (
                <div>
                  <p className="text-muted-foreground text-sm mb-4">Products recommended by Dr. Bharatiben Patel specifically for you:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                    {recommendations.map((rec) => (
                      <div key={rec.id} className="bg-white rounded-2xl shadow-card border border-border overflow-hidden group hover:shadow-card-hover transition-all">
                        {rec.product.imageUrls?.[0] && (
                          <div className="relative h-44 bg-ivory overflow-hidden">
                            <img
                              src={rec.product.imageUrls[0]}
                              alt={rec.product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute top-2 left-2 bg-secondary text-white text-xs px-2 py-0.5 rounded-full font-medium">⭐ Recommended</div>
                          </div>
                        )}
                        <div className="p-4">
                          <h3 className="font-semibold text-foreground mb-1 text-sm leading-tight">{rec.product.name}</h3>
                          {rec.note && <p className="text-muted-foreground text-xs mb-2 italic">&quot;{rec.note}&quot;</p>}
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              {rec.product.discountPrice ? (
                                <>
                                  <span className="text-primary font-bold">₹{Number(rec.product.discountPrice).toLocaleString('en-IN')}</span>
                                  <span className="text-muted-foreground text-xs line-through ml-1">₹{Number(rec.product.price).toLocaleString('en-IN')}</span>
                                </>
                              ) : (
                                <span className="text-primary font-bold">₹{Number(rec.product.price).toLocaleString('en-IN')}</span>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => addItem({
                              id: rec.product.id,
                              name: rec.product.name,
                              price: Number(rec.product.price),
                              discountPrice: rec.product.discountPrice ? Number(rec.product.discountPrice) : null,
                              imageUrl: rec.product.imageUrls?.[0] ?? '',
                              slug: rec.product.slug,
                              doshaType: rec.product.doshaType ?? 'TRIDOSHIC',
                            })}
                            className="w-full py-2 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-medium transition"
                          >
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
