'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import { useAuthStore } from '@/store/useAuthStore';
import api from '@/lib/axios';

// ─── Types ────────────────────────────────────────────────────────────────────
interface OrderItem {
  id: string;
  quantity: number;
  priceAtTime: number;
  product: { name: string; imageUrls: string[]; slug: string };
}

interface Order {
  id: string;
  status: string;
  totalAmount: number;
  utrNumber: string;
  paymentScreenshotUrl: string;
  createdAt: string;
  items: OrderItem[];
  address: {
    line1: string; line2: string | null;
    city: string; state: string; pincode: string;
  };
}

// ─── Status timeline config ───────────────────────────────────────────────────
const STATUS_STEPS = [
  { key: 'PENDING_VERIFICATION', label: 'Placed',   icon: '📦', desc: 'Order received' },
  { key: 'PAID',                 label: 'Verified', icon: '✅', desc: 'Payment confirmed' },
  { key: 'PACKED',               label: 'Packed',   icon: '🎁', desc: 'Ready to ship' },
  { key: 'SHIPPED',              label: 'Shipped',  icon: '🚚', desc: 'On the way' },
  { key: 'DELIVERED',            label: 'Delivered',icon: '🏠', desc: 'Delivered!' },
];

const STATUS_ORDER = STATUS_STEPS.map((s) => s.key);

function StatusTimeline({ status }: { status: string }) {
  const currentIdx = STATUS_ORDER.indexOf(status);
  return (
    <div className="flex items-start justify-between w-full mt-4 overflow-x-auto pb-1">
      {STATUS_STEPS.map((step, i) => {
        const done = i <= currentIdx;
        const active = i === currentIdx;
        return (
          <div key={step.key} className="flex flex-col items-center flex-1 relative">
            {/* Connector line */}
            {i < STATUS_STEPS.length - 1 && (
              <div className={`absolute top-4 left-1/2 w-full h-0.5 transition-colors ${done && i < currentIdx ? 'bg-primary' : 'bg-border'}`} />
            )}
            {/* Circle */}
            <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-sm border-2 transition-all ${
              done ? 'border-primary bg-primary text-white' : 'border-border bg-white text-muted-foreground'
            } ${active ? 'ring-4 ring-primary/20' : ''}`}>
              {done ? (i < currentIdx ? '✓' : step.icon) : i + 1}
            </div>
            {/* Label */}
            <p className={`text-xs mt-2 font-medium text-center ${done ? 'text-primary' : 'text-muted-foreground'}`}>
              {step.label}
            </p>
            <p className="text-[10px] text-muted-foreground text-center hidden sm:block">{step.desc}</p>
          </div>
        );
      })}
    </div>
  );
}

const statusBadgeClass: Record<string, string> = {
  PENDING_VERIFICATION: 'bg-yellow-100 text-yellow-700',
  PAID:                 'bg-blue-100 text-blue-700',
  PACKED:               'bg-purple-100 text-purple-700',
  SHIPPED:              'bg-orange-100 text-orange-700',
  DELIVERED:            'bg-green-100 text-green-700',
  CANCELLED:            'bg-red-100 text-red-700',
};

export default function OrdersPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) { router.push('/'); return; }
    api.get('/orders/my')
      .then(({ data }) => setOrders(data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [isAuthenticated, router]);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-ivory pt-24 pb-16">
        <div className="container-brand max-w-3xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="font-heading text-3xl text-primary font-bold">My Orders</h1>
            <p className="text-muted-foreground mt-1">Track your Ayurvedic product orders</p>
          </div>

          {/* Loading skeleton */}
          {loading && (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-2xl p-6 shadow-card">
                  <div className="h-4 skeleton rounded w-1/3 mb-3" />
                  <div className="h-3 skeleton rounded w-1/2 mb-2" />
                  <div className="h-16 skeleton rounded-xl mt-4" />
                </div>
              ))}
            </div>
          )}

          {/* Empty state */}
          {!loading && orders.length === 0 && (
            <div className="bg-white rounded-2xl p-16 text-center shadow-card">
              <div className="text-6xl mb-4">📦</div>
              <h2 className="font-heading text-xl text-foreground font-semibold mb-2">No orders yet</h2>
              <p className="text-muted-foreground mb-6">Start shopping for authentic Ayurvedic products</p>
              <a href="/products" className="btn-primary inline-flex">Browse Products</a>
            </div>
          )}

          {/* Orders list */}
          {!loading && orders.map((order, idx) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className="bg-white rounded-2xl shadow-card mb-4 overflow-hidden"
            >
              {/* Order header */}
              <button
                className="w-full text-left p-6 hover:bg-ivory/50 transition-colors"
                onClick={() => setExpanded(expanded === order.id ? null : order.id)}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    {/* Order ID */}
                    <p className="text-xs text-muted-foreground font-mono mb-1">
                      #{order.id.slice(-8).toUpperCase()}
                    </p>
                    {/* Date */}
                    <p className="text-sm text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'long', year: 'numeric',
                      })}
                    </p>
                    {/* Items summary */}
                    <p className="text-sm text-foreground font-medium mt-1">
                      {order.items.length} item{order.items.length > 1 ? 's' : ''}
                      {' · '}
                      {order.items.slice(0, 2).map(i => i.product.name).join(', ')}
                      {order.items.length > 2 && ` +${order.items.length - 2} more`}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${statusBadgeClass[order.status] ?? 'bg-gray-100 text-gray-700'}`}>
                      {order.status.replace(/_/g, ' ')}
                    </span>
                    <span className="font-heading font-bold text-primary text-lg">
                      ₹{Number(order.totalAmount).toFixed(2)}
                    </span>
                    <svg
                      className={`w-5 h-5 text-muted-foreground transition-transform ${expanded === order.id ? 'rotate-180' : ''}`}
                      fill="none" stroke="currentColor" viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>

                {/* Status Timeline — always visible */}
                {order.status !== 'CANCELLED' && (
                  <StatusTimeline status={order.status} />
                )}
                {order.status === 'CANCELLED' && (
                  <p className="mt-3 text-sm text-red-600 font-medium">⚠️ This order was cancelled.</p>
                )}
              </button>

              {/* Expanded details */}
              {expanded === order.id && (
                <div className="border-t border-border px-6 pb-6 pt-5 space-y-5 bg-ivory/30">
                  {/* Items */}
                  <div>
                    <h4 className="text-sm font-bold text-foreground mb-3 uppercase tracking-wide">Order Items</h4>
                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center gap-4 bg-white rounded-xl p-3 border border-border">
                          <div className="w-12 h-12 rounded-lg bg-ivory overflow-hidden flex-shrink-0">
                            {item.product.imageUrls[0] ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={item.product.imageUrls[0]} alt={item.product.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-xl">🌿</div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground line-clamp-1">{item.product.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {item.quantity} × ₹{Number(item.priceAtTime).toFixed(2)}
                            </p>
                          </div>
                          <p className="font-bold text-primary text-sm flex-shrink-0">
                            ₹{(Number(item.priceAtTime) * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Delivery address */}
                  <div>
                    <h4 className="text-sm font-bold text-foreground mb-2 uppercase tracking-wide">Delivery Address</h4>
                    <div className="bg-white rounded-xl p-4 border border-border text-sm text-muted-foreground">
                      <p className="text-foreground font-medium">{order.address.line1}</p>
                      {order.address.line2 && <p>{order.address.line2}</p>}
                      <p>{order.address.city}, {order.address.state} — {order.address.pincode}</p>
                    </div>
                  </div>

                  {/* Payment details */}
                  <div>
                    <h4 className="text-sm font-bold text-foreground mb-2 uppercase tracking-wide">Payment</h4>
                    <div className="bg-white rounded-xl p-4 border border-border text-sm flex flex-wrap gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground">UTR Number</p>
                        <p className="font-mono font-bold text-foreground">{order.utrNumber}</p>
                      </div>
                      {order.paymentScreenshotUrl && (
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">Screenshot</p>
                          <a
                            href={order.paymentScreenshotUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline text-xs font-medium"
                          >
                            View Payment Screenshot ↗
                          </a>
                        </div>
                      )}
                      <div className="ml-auto text-right">
                        <p className="text-xs text-muted-foreground">Total Paid</p>
                        <p className="font-heading font-bold text-primary">₹{Number(order.totalAmount).toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
