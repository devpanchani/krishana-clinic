'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import { useCartStore } from '@/store/useCartStore';
import { useAuthStore } from '@/store/useAuthStore';
import api from '@/lib/axios';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Address {
  id: string; label: string; line1: string; line2: string | null;
  city: string; state: string; pincode: string; isDefault: boolean;
}

const STEPS = ['Address', 'Summary', 'Payment', 'Confirm', 'Done'];
const UPI_ID = 'dev.panchani01@okicici';
const TIMER_SECONDS = 300; // 5 minutes

// ─── Countdown Timer Component ────────────────────────────────────────────────
function CountdownTimer({ onExpire }: { onExpire: () => void }) {
  const [seconds, setSeconds] = useState(TIMER_SECONDS);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(intervalRef.current!);
          onExpire();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current!);
  }, [onExpire]);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const progress = (seconds / TIMER_SECONDS) * 100;
  const isUrgent = seconds <= 60;

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Circular progress */}
      <div className="relative w-20 h-20">
        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="34" fill="none" stroke="#e8dfd4" strokeWidth="6" />
          <circle
            cx="40" cy="40" r="34" fill="none"
            stroke={isUrgent ? '#d63a3a' : '#2D5A27'}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 34}`}
            strokeDashoffset={`${2 * Math.PI * 34 * (1 - progress / 100)}`}
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-mono font-bold text-sm leading-none ${isUrgent ? 'text-destructive' : 'text-primary'}`}>
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </span>
          <span className="text-[9px] text-muted-foreground mt-0.5">left</span>
        </div>
      </div>
      <p className={`text-xs font-medium ${isUrgent ? 'text-destructive animate-pulse' : 'text-muted-foreground'}`}>
        {isUrgent ? '⚠️ Hurry! QR expires soon' : 'Complete payment within 5 minutes'}
      </p>
    </div>
  );
}

// ─── Payment Method Card ──────────────────────────────────────────────────────
interface PaymentMethodCardProps {
  icon: string;
  title: string;
  description: string;
  selected: boolean;
  disabled?: boolean;
  badge?: string;
  onClick: () => void;
}
function PaymentMethodCard({ icon, title, description, selected, disabled, badge, onClick }: PaymentMethodCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 text-left transition-all ${
        disabled
          ? 'border-border bg-gray-50 opacity-50 cursor-not-allowed'
          : selected
          ? 'border-primary bg-primary/5 shadow-sm'
          : 'border-border bg-white hover:border-primary/40 hover:bg-primary/2'
      }`}
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-2xl ${
        selected ? 'bg-primary/10' : 'bg-ivory'
      }`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className="font-semibold text-foreground text-sm">{title}</p>
          {badge && (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
              badge === 'Available' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
            }`}>{badge}</span>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      {/* Radio */}
      <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
        selected ? 'border-primary' : 'border-border'
      }`}>
        {selected && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
      </div>
    </button>
  );
}

// ─── Main Checkout Page ───────────────────────────────────────────────────────
export default function CheckoutPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { items, totalPrice, clearCart } = useCartStore();

  const [step, setStep] = useState(0);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi_qr');
  const [utrNumber, setUtrNumber] = useState('');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingProfile, setFetchingProfile] = useState(true);
  const [error, setError] = useState('');
  const [orderId, setOrderId] = useState('');
  const [qrExpired, setQrExpired] = useState(false);

  const handleQrExpire = useCallback(() => setQrExpired(true), []);

  useEffect(() => {
    if (!isAuthenticated) { router.push('/'); return; }
    if (items.length === 0 && step === 0) { router.push('/products'); return; }
  }, [isAuthenticated, items.length, step, router]);

  useEffect(() => {
    if (!isAuthenticated) return;
    api.get('/patients/profile')
      .then(({ data }) => {
        const addrs = data.data.addresses;
        setAddresses(addrs);
        const def = addrs.find((a: Address) => a.isDefault);
        if (def) setSelectedAddress(def.id);
      })
      .catch(console.error)
      .finally(() => setFetchingProfile(false));
  }, [isAuthenticated]);

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshot(file);
    setScreenshotPreview(URL.createObjectURL(file));
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress || !utrNumber || !screenshot) {
      setError('All fields are required'); return;
    }
    if (!/^\d{12}$/.test(utrNumber)) {
      setError('UTR must be exactly 12 digits'); return;
    }
    setError('');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('screenshot', screenshot);
      formData.append('addressId', selectedAddress);
      formData.append('utrNumber', utrNumber);
      formData.append('items', JSON.stringify(
        items.map((i) => ({ productId: i.id, quantity: i.quantity }))
      ));
      const { data } = await api.post('/orders/checkout', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setOrderId(data.data.orderId);
      clearCart();
      setStep(4);
    } catch (err: unknown) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const error = err as any;
      setError(error.response?.data?.error ?? 'Order failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectedAddr = addresses.find((a) => a.id === selectedAddress);

  // Static QR code (actual UPI QR saved in /public/upi-qr.png)
  const qrUrl = '/upi-qr.png';

  const stepVariants = {
    initial: { opacity: 0, x: 30 },
    animate: { opacity: 1, x: 0, transition: { duration: 0.3, ease: 'easeOut' as const } },
    exit:    { opacity: 0, x: -30, transition: { duration: 0.2 } },
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-ivory pt-24 pb-16">
        <div className="container-brand max-w-2xl">

          {/* ── Progress Stepper ─────────────────────────────────── */}
          <div className="mb-10">
            <div className="flex items-center">
              {STEPS.map((s, i) => (
                <div key={s} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                      i < step  ? 'gradient-primary text-white shadow-sm' :
                      i === step ? 'border-2 border-primary text-primary bg-white shadow-sm' :
                                  'border-2 border-border text-muted-foreground bg-white'
                    }`}>
                      {i < step ? '✓' : i + 1}
                    </div>
                    <span className={`text-[10px] font-medium hidden sm:block ${i <= step ? 'text-primary' : 'text-muted-foreground'}`}>{s}</span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-2 mb-5 transition-colors duration-300 ${i < step ? 'bg-primary' : 'bg-border'}`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 bg-destructive/10 text-destructive rounded-xl text-sm flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          <AnimatePresence mode="wait">

            {/* ── STEP 0: Address ──────────────────────────────────── */}
            {step === 0 && (
              <motion.div key="step0" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                <div className="bg-white rounded-2xl shadow-card p-7">
                  <h2 className="font-heading text-xl font-bold text-primary mb-1">Delivery Address</h2>
                  <p className="text-muted-foreground text-sm mb-6">Select where you want your order delivered</p>

                  {fetchingProfile ? (
                    <div className="space-y-3">
                      {[1,2].map(i => <div key={i} className="h-20 skeleton rounded-xl" />)}
                    </div>
                  ) : addresses.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="text-4xl mb-3">📍</div>
                      <p className="text-muted-foreground mb-4 text-sm">No saved addresses. Add one from your profile.</p>
                      <a href="/profile" className="btn-primary inline-flex">Add Address in Profile →</a>
                    </div>
                  ) : (
                    <div className="space-y-3 mb-6">
                      {addresses.map((addr) => (
                        <label
                          key={addr.id}
                          className={`flex gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                            selectedAddress === addr.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/30 bg-white'
                          }`}
                        >
                          <input
                            type="radio" name="address" value={addr.id}
                            checked={selectedAddress === addr.id}
                            onChange={() => setSelectedAddress(addr.id)}
                            className="mt-1 accent-primary"
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full">{addr.label}</span>
                              {addr.isDefault && <span className="text-xs text-secondary font-medium">⭐ Default</span>}
                            </div>
                            <p className="text-sm text-foreground font-medium">{addr.line1}</p>
                            {addr.line2 && <p className="text-xs text-muted-foreground">{addr.line2}</p>}
                            <p className="text-xs text-muted-foreground">{addr.city}, {addr.state} — {addr.pincode}</p>
                          </div>
                          {selectedAddress === addr.id && (
                            <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0 mt-1">
                              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </label>
                      ))}
                      <a href="/profile" className="inline-flex items-center gap-1 text-xs text-primary hover:underline mt-1">
                        + Add a new address
                      </a>
                    </div>
                  )}

                  <button
                    id="addr-continue-btn"
                    onClick={() => { setError(''); setStep(1); }}
                    disabled={!selectedAddress}
                    className="btn-primary w-full justify-center"
                  >
                    Continue to Order Summary →
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── STEP 1: Order Summary ─────────────────────────────── */}
            {step === 1 && (
              <motion.div key="step1" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                <div className="bg-white rounded-2xl shadow-card p-7">
                  <h2 className="font-heading text-xl font-bold text-primary mb-1">Order Summary</h2>
                  <p className="text-muted-foreground text-sm mb-6">Review your items before payment</p>

                  {/* Delivery address chip */}
                  {selectedAddr && (
                    <div className="mb-5 flex items-start gap-3 p-3 bg-ivory rounded-xl border border-border">
                      <span className="text-lg mt-0.5">📍</span>
                      <div>
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-0.5">Delivering to</p>
                        <p className="text-sm font-medium text-foreground">{selectedAddr.line1}</p>
                        <p className="text-xs text-muted-foreground">{selectedAddr.city}, {selectedAddr.state} — {selectedAddr.pincode}</p>
                      </div>
                      <button onClick={() => setStep(0)} className="ml-auto text-xs text-primary hover:underline flex-shrink-0">Change</button>
                    </div>
                  )}

                  {/* Items */}
                  <div className="space-y-3 mb-5">
                    {items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 py-3 border-b border-border last:border-0">
                        <div className="w-14 h-14 rounded-xl bg-ivory overflow-hidden flex-shrink-0">
                          {item.imageUrl
                            // eslint-disable-next-line @next/next/no-img-element
                            ? <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                            : <div className="w-full h-full flex items-center justify-center text-2xl">🌿</div>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground line-clamp-1">{item.name}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-bold text-primary text-sm whitespace-nowrap">
                          ₹{((item.discountPrice ?? item.price) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Pricing breakdown */}
                  <div className="bg-ivory rounded-xl p-4 space-y-2 mb-6">
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                      <span>₹{totalPrice().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Shipping</span>
                      <span className="text-green-600 font-medium">FREE</span>
                    </div>
                    <div className="flex justify-between font-heading font-bold text-foreground text-base pt-2 border-t border-border">
                      <span>Total Payable</span>
                      <span className="text-primary text-xl">₹{totalPrice().toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => setStep(0)} className="btn-ghost flex-1 justify-center">← Back</button>
                    <button id="go-to-payment-btn" onClick={() => { setError(''); setStep(2); }} className="btn-primary flex-1 justify-center">
                      Choose Payment →
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 2: Payment Method ────────────────────────────── */}
            {step === 2 && (
              <motion.div key="step2" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                <div className="bg-white rounded-2xl shadow-card p-7">
                  <h2 className="font-heading text-xl font-bold text-primary mb-1">Payment Method</h2>
                  <p className="text-muted-foreground text-sm mb-6">Choose how you want to pay</p>

                  <div className="space-y-3 mb-8">
                    <PaymentMethodCard
                      icon="📱"
                      title="UPI / QR Code"
                      description="Pay via PhonePe, Google Pay, Paytm or any UPI app"
                      selected={paymentMethod === 'upi_qr'}
                      badge="Available"
                      onClick={() => setPaymentMethod('upi_qr')}
                    />
                    <PaymentMethodCard
                      icon="💳"
                      title="Credit / Debit Card"
                      description="Visa, Mastercard, RuPay"
                      selected={false}
                      disabled
                      badge="Coming Soon"
                      onClick={() => {}}
                    />
                    <PaymentMethodCard
                      icon="🏦"
                      title="Net Banking"
                      description="All major banks supported"
                      selected={false}
                      disabled
                      badge="Coming Soon"
                      onClick={() => {}}
                    />
                    <PaymentMethodCard
                      icon="💵"
                      title="Cash on Delivery"
                      description="Pay when your order arrives"
                      selected={false}
                      disabled
                      badge="Coming Soon"
                      onClick={() => {}}
                    />
                  </div>

                  {/* Total reminder */}
                  <div className="flex items-center justify-between mb-6 px-1">
                    <span className="text-sm text-muted-foreground">Amount to pay</span>
                    <span className="font-heading font-bold text-primary text-2xl">₹{totalPrice().toFixed(2)}</span>
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => setStep(1)} className="btn-ghost flex-1 justify-center">← Back</button>
                    <button
                      id="proceed-to-qr-btn"
                      onClick={() => { setError(''); setQrExpired(false); setStep(3); }}
                      className="btn-primary flex-1 justify-center"
                    >
                      Scan & Pay QR →
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 3: QR Code + UTR + Screenshot ───────────────── */}
            {step === 3 && (
              <motion.div key="step3" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                <div className="bg-white rounded-2xl shadow-card p-7">
                  <h2 className="font-heading text-xl font-bold text-primary mb-1">Scan & Pay</h2>
                  <p className="text-muted-foreground text-sm mb-6">Scan the QR code and complete the payment</p>

                  {/* QR Section */}
                  <div className="flex flex-col items-center mb-7">
                    {/* Timer */}
                    {!qrExpired && <CountdownTimer onExpire={handleQrExpire} />}

                    {qrExpired ? (
                      <div className="my-4 text-center">
                        <div className="text-4xl mb-3">⏰</div>
                        <p className="text-destructive font-semibold mb-3">QR code expired</p>
                        <button
                          onClick={() => { setQrExpired(false); }}
                          className="btn-primary text-sm px-5"
                        >
                          Refresh QR Code
                        </button>
                      </div>
                    ) : (
                      <div className="mt-4 p-4 bg-ivory rounded-2xl border-2 border-primary/20 shadow-inner">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={qrUrl}
                          alt="UPI Payment QR Code"
                          width={220}
                          height={220}
                          className="rounded-xl"
                        />
                      </div>
                    )}

                    {/* UPI info */}
                    <div className="mt-4 text-center space-y-1">
                      <p className="text-xs text-muted-foreground">Pay to UPI ID</p>
                      <div className="flex items-center gap-2 justify-center">
                        <p className="font-mono font-bold text-primary text-base">{UPI_ID}</p>
                        <button
                          onClick={() => navigator.clipboard.writeText(UPI_ID)}
                          className="text-xs text-muted-foreground border border-border px-2 py-0.5 rounded-lg hover:bg-ivory transition-colors"
                        >
                          Copy
                        </button>
                      </div>
                      <p className="font-heading font-bold text-foreground text-2xl mt-2">₹{totalPrice().toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">Open PhonePe / Google Pay / Paytm → Scan QR</p>
                    </div>
                  </div>

                  <div className="h-px bg-border my-6" />

                  {/* After payment — UTR + Screenshot */}
                  <div className="space-y-5">
                    <p className="text-sm font-semibold text-foreground">After completing payment, fill in the details below:</p>

                    {/* UTR */}
                    <div>
                      <label className="label">
                        UTR / Transaction Reference Number
                        <span className="text-destructive ml-1">*</span>
                      </label>
                      <input
                        className="input font-mono tracking-widest"
                        placeholder="Enter 12-digit UTR number"
                        maxLength={12}
                        value={utrNumber}
                        onChange={(e) => setUtrNumber(e.target.value.replace(/\D/g, ''))}
                      />
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-xs text-muted-foreground">Found in UPI app → Transaction history → Details</p>
                        <p className={`text-xs font-mono ${utrNumber.length === 12 ? 'text-green-600' : 'text-muted-foreground'}`}>
                          {utrNumber.length}/12
                        </p>
                      </div>
                    </div>

                    {/* Screenshot upload */}
                    <div>
                      <label className="label">
                        Payment Screenshot
                        <span className="text-destructive ml-1">*</span>
                      </label>
                      <div
                        className="border-2 border-dashed border-border rounded-2xl p-5 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/2 transition-all group"
                        onClick={() => document.getElementById('screenshot-input')?.click()}
                      >
                        {screenshotPreview ? (
                          <div className="relative">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={screenshotPreview}
                              alt="Payment screenshot"
                              className="max-h-48 mx-auto rounded-xl object-contain shadow-sm"
                            />
                            <p className="text-xs text-primary mt-2 font-medium">Click to change screenshot</p>
                          </div>
                        ) : (
                          <>
                            <div className="w-12 h-12 rounded-xl bg-ivory flex items-center justify-center mx-auto mb-3 group-hover:bg-primary/10 transition-colors">
                              <span className="text-2xl">📸</span>
                            </div>
                            <p className="text-sm text-foreground font-medium mb-1">Upload payment screenshot</p>
                            <p className="text-xs text-muted-foreground">Click to browse · JPG, PNG up to 5MB</p>
                          </>
                        )}
                      </div>
                      <input
                        id="screenshot-input"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleScreenshotChange}
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="mt-4 px-4 py-3 bg-destructive/10 text-destructive rounded-xl text-sm">
                      ⚠️ {error}
                    </div>
                  )}

                  <div className="flex gap-3 mt-6">
                    <button onClick={() => setStep(2)} className="btn-ghost flex-1 justify-center">← Back</button>
                    <button
                      id="place-order-btn"
                      onClick={handlePlaceOrder}
                      disabled={loading || !utrNumber || utrNumber.length !== 12 || !screenshot || qrExpired}
                      className="btn-primary flex-1 justify-center"
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                          Placing Order...
                        </span>
                      ) : 'Confirm Order ✅'}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── STEP 4: Success ───────────────────────────────────── */}
            {step === 4 && (
              <motion.div key="step4" variants={stepVariants} initial="initial" animate="animate" exit="exit">
                <div className="bg-white rounded-2xl shadow-card p-10 text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                    className="w-24 h-24 rounded-full gradient-primary flex items-center justify-center mx-auto mb-6"
                  >
                    <span className="text-5xl">✅</span>
                  </motion.div>

                  <h2 className="font-heading text-2xl font-bold text-primary mb-2">Order Placed!</h2>
                  <p className="text-muted-foreground mb-1">Your order has been successfully received.</p>
                  <p className="text-sm text-muted-foreground mb-6">
                    We&apos;ll verify your UPI payment within <strong className="text-foreground">2–4 hours</strong> and update your order status.
                  </p>

                  {orderId && (
                    <div className="inline-flex flex-col items-center bg-ivory rounded-2xl px-6 py-4 mb-8 border border-border">
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide mb-1">Order Reference</p>
                      <p className="font-mono font-bold text-foreground text-sm">#{orderId.slice(-10).toUpperCase()}</p>
                    </div>
                  )}

                  {/* What's next */}
                  <div className="text-left bg-ivory rounded-2xl p-5 mb-8 space-y-3">
                    <p className="text-sm font-semibold text-foreground mb-3">What happens next?</p>
                    {[
                      { step: '1', text: 'Our team verifies your payment (2–4 hours)' },
                      { step: '2', text: 'Order gets packed and dispatched within 24 hours' },
                      { step: '3', text: 'Tracking updates shared on WhatsApp' },
                    ].map((item) => (
                      <div key={item.step} className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full gradient-primary text-white text-xs flex items-center justify-center flex-shrink-0 font-bold mt-0.5">
                          {item.step}
                        </div>
                        <p className="text-sm text-foreground/80">{item.text}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <a href="/orders" className="btn-primary justify-center">View My Orders</a>
                    <a
                      href={`https://wa.me/919898344040?text=Hi! I placed an order (Ref: ${orderId.slice(-10).toUpperCase()}). Please confirm receipt.`}
                      target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-green-500 text-white font-semibold rounded-xl hover:bg-green-600 transition-all text-sm"
                    >
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                      Confirm on WhatsApp
                    </a>
                    <a href="/products" className="btn-ghost justify-center">Shop More</a>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>
      <Footer />
    </>
  );
}
