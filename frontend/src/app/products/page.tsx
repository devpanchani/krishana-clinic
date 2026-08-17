'use client';

import { useState, useEffect, useCallback } from 'react';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import CartDrawer from '@/components/shared/CartDrawer';
import ProductCard from '@/components/shared/ProductCard';
import { useCartStore } from '@/store/useCartStore';
import api from '@/lib/axios';

const DOSHA_TYPES = ['VATA', 'PITTA', 'KAPHA', 'TRIDOSHIC'];
const SORT_OPTIONS = [
  { label: 'Newest First', value: 'createdAt:desc' },
  { label: 'Price: Low → High', value: 'price:asc' },
  { label: 'Price: High → Low', value: 'price:desc' },
  { label: 'Name A–Z', value: 'name:asc' },
];

export default function ProductsPage() {
  const { toggleCart, totalItems } = useCartStore();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [doshaType, setDoshaType] = useState('');
  const [sort, setSort] = useState('createdAt:desc');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const [sortField, sortOrder] = sort.split(':');
      const params = new URLSearchParams({
        page: String(page),
        limit: '12',
        sort: sortField,
        order: sortOrder,
        ...(search && { search }),
        ...(category && { category }),
        ...(doshaType && { doshaType }),
      });

      const { data } = await api.get(`/products?${params}`);
      setProducts(data.data);
      setMeta({ total: data.meta.total, pages: data.meta.pages });
      if (data.meta.categories?.length) setCategories(data.meta.categories);
    } catch (err) {
      console.error('Failed to fetch products', err);
    } finally {
      setLoading(false);
    }
  }, [search, category, doshaType, sort, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // Reset to page 1 on filter change
  useEffect(() => { setPage(1); }, [search, category, doshaType, sort]);

  return (
    <>
      <Navbar />
      <CartDrawer />

      <main className="min-h-screen bg-ivory pt-20">
        {/* Header banner */}
        <div className="bg-primary py-12">
          <div className="container-brand">
            <h1 className="font-heading text-white text-4xl font-bold mb-2">Ayurvedic Products</h1>
            <p className="text-white/70">Doctor-curated products for your Dosha type</p>
          </div>
        </div>

        <div className="container-brand py-10">
          <div className="flex flex-col lg:flex-row gap-8">

            {/* ── Sidebar Filters ──────────────────────────────────── */}
            <aside className="lg:w-56 flex-shrink-0 space-y-6">
              {/* Search */}
              <div>
                <label className="label">Search</label>
                <input
                  className="input"
                  placeholder="Ashwagandha..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {/* Category */}
              <div>
                <label className="label">Category</label>
                <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="">All Categories</option>
                  {categories.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>

              {/* Dosha */}
              <div>
                <label className="label">Dosha Type</label>
                <div className="space-y-2">
                  <button
                    onClick={() => setDoshaType('')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${!doshaType ? 'bg-primary text-white' : 'hover:bg-white text-foreground'}`}
                  >
                    All Types
                  </button>
                  {DOSHA_TYPES.map((d) => (
                    <button
                      key={d}
                      onClick={() => setDoshaType(d === doshaType ? '' : d)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${doshaType === d ? 'bg-primary text-white' : 'hover:bg-white text-foreground'}`}
                    >
                      {d === 'VATA' ? '💨 Vata' : d === 'PITTA' ? '🔥 Pitta' : d === 'KAPHA' ? '🌊 Kapha' : '✨ Tridoshic'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div>
                <label className="label">Sort By</label>
                <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
                  {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>

              {/* Reset */}
              {(search || category || doshaType) && (
                <button
                  onClick={() => { setSearch(''); setCategory(''); setDoshaType(''); }}
                  className="w-full py-2 text-sm text-destructive border border-destructive/30 rounded-xl hover:bg-destructive/5 transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </aside>

            {/* ── Product Grid ─────────────────────────────────────── */}
            <div className="flex-1">
              {/* Top bar */}
              <div className="flex items-center justify-between mb-6">
                <p className="text-muted-foreground text-sm">
                  {loading ? 'Loading...' : `${meta.total} products found`}
                </p>
                {/* Cart button */}
                <button
                  id="open-cart-btn"
                  onClick={toggleCart}
                  className="relative flex items-center gap-2 px-4 py-2 border border-border rounded-xl hover:border-primary/40 transition-colors text-sm font-medium"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  Cart
                  {totalItems() > 0 && (
                    <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full gradient-primary text-white text-xs flex items-center justify-center font-bold">
                      {totalItems()}
                    </span>
                  )}
                </button>
              </div>

              {/* Loading skeleton */}
              {loading && (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                  {Array(8).fill(0).map((_, i) => (
                    <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-card">
                      <div className="aspect-square skeleton" />
                      <div className="p-4 space-y-2">
                        <div className="h-3 skeleton rounded w-3/4" />
                        <div className="h-3 skeleton rounded w-1/2" />
                        <div className="h-8 skeleton rounded-xl mt-3" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Products */}
              {!loading && products.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                  {products.map((product, i) => (
                    <ProductCard key={product.id} product={product} index={i} />
                  ))}
                </div>
              )}

              {/* Empty state */}
              {!loading && products.length === 0 && (
                <div className="text-center py-20">
                  <div className="text-6xl mb-4">🌿</div>
                  <h3 className="font-heading text-xl text-foreground font-semibold mb-2">No products found</h3>
                  <p className="text-muted-foreground">Try adjusting your filters</p>
                </div>
              )}

              {/* Pagination */}
              {!loading && meta.pages > 1 && (
                <div className="flex justify-center gap-2 mt-10">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 border border-border rounded-xl text-sm hover:bg-white disabled:opacity-40 transition-colors"
                  >
                    ← Prev
                  </button>
                  {Array.from({ length: meta.pages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      className={`w-10 h-10 rounded-xl text-sm font-medium transition-colors ${p === page ? 'gradient-primary text-white' : 'border border-border hover:bg-white'}`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    onClick={() => setPage((p) => Math.min(meta.pages, p + 1))}
                    disabled={page === meta.pages}
                    className="px-4 py-2 border border-border rounded-xl text-sm hover:bg-white disabled:opacity-40 transition-colors"
                  >
                    Next →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
