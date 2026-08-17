'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag, CheckCircle2, XCircle, Package, Truck, Eye,
  Clock, User, Phone, MapPin, RefreshCw, X,
} from 'lucide-react';
import api from '@/lib/axios';

// ─── Types ────────────────────────────────────────────────────────────────────
interface OrderItem { quantity: number; priceAtTime: number; product: { name: string; imageUrls: string[] } }
interface Order {
  id:                  string;
  status:              string;
  totalAmount:         number;
  utrNumber:           string;
  paymentScreenshotUrl:string;
  paymentSubmittedAt:  string;
  verifiedAt:          string | null;
  trackingId:          string | null;
  cancellationReason:  string | null;
  createdAt:           string;
  user:   { id: string; name: string | null; phone: string | null; email: string | null };
  address:{ line1: string; city: string; state: string; pincode: string } | null;
  items:  OrderItem[];
}

// ─── Tabs config ──────────────────────────────────────────────────────────────
const TABS = [
  { key: 'PENDING_VERIFICATION', label: 'Pending Verification', icon: Clock,         color: 'text-amber-400' },
  { key: 'active',               label: 'Active',               icon: Package,        color: 'text-blue-400' },
  { key: 'DELIVERED',            label: 'Completed',            icon: CheckCircle2,   color: 'text-emerald-400' },
  { key: 'CANCELLED',            label: 'Cancelled',            icon: XCircle,        color: 'text-red-400' },
];

const statusColor: Record<string, string> = {
  PENDING_VERIFICATION: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  PAID:     'bg-blue-500/20 text-blue-300 border-blue-500/30',
  PACKED:   'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  SHIPPED:  'bg-purple-500/20 text-purple-300 border-purple-500/30',
  DELIVERED:'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  CANCELLED:'bg-red-500/20 text-red-300 border-red-500/30',
};

// ─── Screenshot Modal ─────────────────────────────────────────────────────────
function ScreenshotModal({ url, onClose }: { url: string; onClose: () => void }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          className="relative max-w-lg w-full bg-gray-900 rounded-2xl overflow-hidden shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
            <h3 className="text-white font-semibold">Payment Screenshot</h3>
            <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition">
              <X className="w-4 h-4" />
            </button>
          </div>
          <img src={url} alt="Payment screenshot" className="w-full max-h-[70vh] object-contain bg-black" />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Cancel Modal ─────────────────────────────────────────────────────────────
function CancelModal({ onClose, onConfirm }: { onClose: () => void; onConfirm: (reason: string) => void }) {
  const [reason, setReason] = useState('');
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          className="bg-gray-900 border border-gray-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <h3 className="text-white font-semibold mb-3">Cancel Order</h3>
          <p className="text-gray-400 text-sm mb-4">Please provide a cancellation reason (patient will be notified via WhatsApp)</p>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Payment could not be verified, product out of stock…"
            rows={3}
            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 focus:border-red-500 rounded-xl text-white text-sm placeholder-gray-600 outline-none resize-none mb-4"
          />
          <div className="flex gap-2">
            <button onClick={onClose} className="flex-1 py-2 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 transition text-sm">
              Keep Order
            </button>
            <button
              onClick={() => { if (reason.trim()) onConfirm(reason); }}
              disabled={!reason.trim()}
              className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white transition text-sm disabled:opacity-50"
            >
              Cancel Order
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Order Card ───────────────────────────────────────────────────────────────
function OrderCard({
  order, activeTab,
  onVerify, onUpdateStatus, onCancel,
  actionId,
}: {
  order:          Order;
  activeTab:      string;
  onVerify:       (id: string) => void;
  onUpdateStatus: (id: string, status: string, trackingId?: string) => void;
  onCancel:       (id: string, reason: string) => void;
  actionId:       string | null;
}) {
  const [screenshotOpen,  setScreenshotOpen]  = useState(false);
  const [cancelOpen,      setCancelOpen]      = useState(false);
  const [newStatus,       setNewStatus]       = useState('');
  const [trackingId,      setTrackingId]      = useState('');
  const isBusy = actionId === order.id;

  return (
    <>
      {screenshotOpen && <ScreenshotModal url={order.paymentScreenshotUrl} onClose={() => setScreenshotOpen(false)} />}
      {cancelOpen    && <CancelModal onClose={() => setCancelOpen(false)} onConfirm={(r) => { onCancel(order.id, r); setCancelOpen(false); }} />}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-800/50 border border-gray-700 rounded-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-start justify-between p-4 flex-wrap gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-white font-semibold text-sm">#{order.id.slice(-8).toUpperCase()}</p>
              <span className={`px-2 py-0.5 text-xs rounded-full border ${statusColor[order.status] ?? 'bg-gray-700 text-gray-300 border-gray-600'}`}>
                {order.status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-gray-500 text-xs mt-0.5">
              {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <p className="text-white font-bold text-lg">₹{Number(order.totalAmount).toLocaleString('en-IN')}</p>
        </div>

        {/* Patient + Address */}
        <div className="px-4 pb-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-gray-800 rounded-xl p-3">
            <p className="text-gray-500 text-xs mb-1">Patient</p>
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-emerald-600/30 flex items-center justify-center text-emerald-400 text-xs font-bold">
                {order.user.name?.charAt(0) ?? <User className="w-3 h-3" />}
              </div>
              <div>
                <p className="text-white text-sm">{order.user.name ?? 'Unknown'}</p>
                {order.user.phone && (
                  <p className="text-gray-400 text-xs flex items-center gap-1"><Phone className="w-3 h-3" />{order.user.phone}</p>
                )}
              </div>
            </div>
          </div>
          {order.address && (
            <div className="bg-gray-800 rounded-xl p-3">
              <p className="text-gray-500 text-xs mb-1">Delivery Address</p>
              <p className="text-gray-300 text-xs flex items-start gap-1">
                <MapPin className="w-3 h-3 text-gray-500 mt-0.5 flex-shrink-0" />
                {order.address.line1}, {order.address.city}, {order.address.state} — {order.address.pincode}
              </p>
            </div>
          )}
        </div>

        {/* Items */}
        <div className="px-4 pb-3">
          <p className="text-gray-500 text-xs mb-1">Items</p>
          <div className="space-y-1">
            {order.items.map((item, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-gray-300">{item.product.name} × {item.quantity}</span>
                <span className="text-gray-400">₹{(Number(item.priceAtTime) * item.quantity).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Pending verification actions */}
        {activeTab === 'PENDING_VERIFICATION' && (
          <div className="px-4 pb-4 space-y-3">
            <div className="flex items-center gap-2 flex-wrap text-xs text-gray-400">
              <span>UTR: <span className="text-white font-mono">{order.utrNumber}</span></span>
              <span>•</span>
              <span>Submitted: {new Date(order.paymentSubmittedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setScreenshotOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white rounded-xl text-xs transition"
              >
                <Eye className="w-3.5 h-3.5" /> View Screenshot
              </button>
              <button
                onClick={() => onVerify(order.id)}
                disabled={isBusy}
                className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs transition disabled:opacity-50"
              >
                {isBusy ? <div className="w-3.5 h-3.5 border border-white/30 border-t-white rounded-full animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                Verify Payment
              </button>
              <button
                onClick={() => setCancelOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 rounded-xl text-xs transition"
              >
                <XCircle className="w-3.5 h-3.5" /> Cancel
              </button>
            </div>
          </div>
        )}

        {/* Active tab actions */}
        {activeTab === 'active' && (
          <div className="px-4 pb-4 space-y-3">
            {order.trackingId && (
              <p className="text-gray-400 text-xs">Tracking ID: <span className="text-white font-mono">{order.trackingId}</span></p>
            )}
            <div className="flex gap-2 flex-wrap">
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 focus:border-emerald-500 rounded-xl text-white text-xs outline-none"
              >
                <option value="">Update status…</option>
                {order.status === 'PAID'    && <option value="PACKED">Mark Packed</option>}
                {order.status === 'PACKED'  && <option value="SHIPPED">Mark Shipped</option>}
                {order.status === 'SHIPPED' && <option value="DELIVERED">Mark Delivered</option>}
                <option value="CANCEL">Cancel Order</option>
              </select>
              {newStatus === 'SHIPPED' && (
                <input
                  value={trackingId}
                  onChange={(e) => setTrackingId(e.target.value)}
                  placeholder="Tracking ID"
                  className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 focus:border-emerald-500 rounded-xl text-white text-xs placeholder-gray-600 outline-none"
                />
              )}
              {newStatus && newStatus !== 'CANCEL' && (
                <button
                  onClick={() => { onUpdateStatus(order.id, newStatus, trackingId); setNewStatus(''); setTrackingId(''); }}
                  disabled={isBusy}
                  className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs transition disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isBusy ? <div className="w-3.5 h-3.5 border border-white/30 border-t-white rounded-full animate-spin" /> : <Truck className="w-3.5 h-3.5" />}
                  Update
                </button>
              )}
              {newStatus === 'CANCEL' && (
                <button
                  onClick={() => { setCancelOpen(true); setNewStatus(''); }}
                  className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs transition flex items-center gap-1.5"
                >
                  <XCircle className="w-3.5 h-3.5" /> Confirm Cancel
                </button>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function DashboardOrdersPage() {
  const [activeTab,  setActiveTab]  = useState('PENDING_VERIFICATION');
  const [orders,     setOrders]     = useState<Order[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId,   setActionId]   = useState<string | null>(null);

  const fetchOrders = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      // Fetch all orders; filter client-side for 'active' tab
      const statusParam = activeTab === 'active' ? '' : `status=${activeTab}`;
      const res = await api.get(`/orders?${statusParam}&limit=100`);
      let data: Order[] = res.data.data;
      if (activeTab === 'active') {
        data = data.filter((o) => ['PAID', 'PACKED', 'SHIPPED'].includes(o.status));
      }
      setOrders(data);
    } catch (err) {
      console.error('fetchOrders error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeTab]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleVerify = async (orderId: string) => {
    setActionId(orderId);
    try {
      await api.put(`/orders/${orderId}/verify`);
      fetchOrders();
    } catch (err) { console.error('verifyOrder error:', err); }
    finally { setActionId(null); }
  };

  const handleUpdateStatus = async (orderId: string, status: string, trackingId?: string) => {
    setActionId(orderId);
    try {
      await api.put(`/orders/${orderId}/status`, { status, trackingId });
      fetchOrders();
    } catch (err) { console.error('updateStatus error:', err); }
    finally { setActionId(null); }
  };

  const handleCancel = async (orderId: string, reason: string) => {
    setActionId(orderId);
    try {
      await api.put(`/orders/${orderId}/cancel`, { reason });
      fetchOrders();
    } catch (err) { console.error('cancelOrder error:', err); }
    finally { setActionId(null); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <ShoppingBag className="w-6 h-6 text-amber-400" /> Order Management
        </h1>
        <button
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white transition text-sm"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-900 border border-gray-800 rounded-xl p-1 overflow-x-auto">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); setLoading(true); }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition flex-shrink-0 ${
                isActive ? 'bg-gray-800 text-white' : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800/50'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? tab.color : ''}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Orders */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-40 bg-gray-900 border border-gray-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20">
          <ShoppingBag className="w-12 h-12 text-gray-700 mx-auto mb-3" />
          <p className="text-gray-400">No orders in this category</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              activeTab={activeTab}
              onVerify={handleVerify}
              onUpdateStatus={handleUpdateStatus}
              onCancel={handleCancel}
              actionId={actionId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
