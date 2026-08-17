'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import CartDrawer from '@/components/shared/CartDrawer';
import { useCartStore } from '@/store/useCartStore';
import api from '@/lib/axios';

const doshaEmoji: Record<string, string> = {
  VATA: '💨', PITTA: '🔥', KAPHA: '🌊', TRIDOSHIC: '✨', UNKNOWN: '🌿',
};

export default function ProductDetailPage() {
  const params = useParams();
  const slug = params?.slug as string;
  const { addItem, toggleCart } = useCartStore();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string | null>('ingredients');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!slug) return;
    api.get(`/products/${slug}`)
      .then(({ data }) => { setProduct(data.data); })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleAddToCart = () => {
    if (!product) return;
    for (let i = 0; i < quantity; i++) {
      addItem({
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: Number(product.price),
        discountPrice: product.discountPrice ? Number(product.discountPrice) : null,
        imageUrl: product.imageUrls[0] ?? '',
        doshaType: product.doshaType,
      });
    }
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
    toggleCart();
  };

  const accordionItems = product ? [
    { key: 'ingredients', label: '🌿 Ingredients', content: product.ingredients },
    { key: 'benefits',    label: '✅ Benefits',     content: product.benefits },
    { key: 'dosage',      label: '💊 Dosage',       content: product.dosageInstructions },
  ].filter((a) => a.content) : [];

  if (loading) return (
    <>
      <Navbar />
      <main className="min-h-screen bg-ivory pt-24">
        <div className="container-brand max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="aspect-square skeleton rounded-2xl" />
            <div className="space-y-4">
              <div className="h-6 skeleton rounded w-3/4" />
              <div className="h-4 skeleton rounded w-1/2" />
              <div className="h-10 skeleton rounded w-1/3 mt-4" />
            </div>
          </div>
        </div>
      </main>
    </>
  );

  if (!product) return (
    <>
      <Navbar />
      <main className="min-h-screen bg-ivory pt-24 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🌿</div>
          <h1 className="font-heading text-2xl text-primary mb-2">Product not found</h1>
          <a href="/products" className="text-primary hover:underline">← Back to Products</a>
        </div>
      </main>
    </>
  );

  const price = Number(product.price);
  const discountPrice = product.discountPrice ? Number(product.discountPrice) : null;
  const discount = discountPrice ? Math.round(((price - discountPrice) / price) * 100) : null;

  return (
    <>
      <Navbar />
      <CartDrawer />
      <main className="min-h-screen bg-ivory pt-24 pb-16">
        <div className="container-brand max-w-5xl">
          {/* Breadcrumb */}
          <nav className="mb-8 text-sm text-muted-foreground flex items-center gap-2">
            <a href="/" className="hover:text-primary transition-colors">Home</a>
            <span>/</span>
            <a href="/products" className="hover:text-primary transition-colors">Products</a>
            <span>/</span>
            <span className="text-foreground font-medium">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

            {/* ── Image Gallery ─────────────────────────────────── */}
            <div className="space-y-4">
              {/* Main image */}
              <div className="aspect-square rounded-2xl overflow-hidden bg-white shadow-card">
                {product.imageUrls[activeImage] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.imageUrls[activeImage]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-8xl bg-ivory">🌿</div>
                )}
              </div>
              {/* Thumbnails */}
              {product.imageUrls.length > 1 && (
                <div className="flex gap-3">
                  {product.imageUrls.map((url: string, i: number) => (
                    <button
                      key={i}
                      onClick={() => setActiveImage(i)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                        i === activeImage ? 'border-primary' : 'border-transparent hover:border-border'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={url} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* ── Product Info ──────────────────────────────────── */}
            <div>
              {/* Category & Dosha */}
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className="text-sm text-muted-foreground">{product.category}</span>
                <span className="text-sm font-medium text-secondary">
                  {doshaEmoji[product.doshaType]} {product.doshaType}
                </span>
              </div>

              {/* Name */}
              <h1 className="font-heading text-3xl text-primary font-bold mb-4 leading-tight">
                {product.name}
              </h1>

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-3xl font-bold text-primary">
                  ₹{discountPrice ?? price}
                </span>
                {discountPrice && (
                  <>
                    <span className="text-lg text-muted-foreground line-through">₹{price}</span>
                    <span className="bg-green-100 text-green-700 text-sm font-bold px-2.5 py-0.5 rounded-full">
                      {discount}% OFF
                    </span>
                  </>
                )}
              </div>

              {/* Description */}
              <p className="text-muted-foreground leading-relaxed mb-6">{product.description}</p>

              {/* Stock */}
              <div className="flex items-center gap-2 mb-6">
                {product.inventoryCount > 0 ? (
                  <>
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-sm text-green-700 font-medium">
                      In Stock ({product.inventoryCount} units)
                    </span>
                  </>
                ) : (
                  <>
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <span className="text-sm text-red-600 font-medium">Out of Stock</span>
                  </>
                )}
              </div>

              {/* Qty + Add to Cart */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center border border-border rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-4 py-3 hover:bg-ivory transition-colors font-bold"
                  >−</button>
                  <span className="w-12 text-center font-semibold">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.inventoryCount, q + 1))}
                    className="px-4 py-3 hover:bg-ivory transition-colors font-bold"
                  >+</button>
                </div>

                <button
                  id="product-add-to-cart"
                  onClick={handleAddToCart}
                  disabled={product.inventoryCount === 0}
                  className="flex-1 py-3.5 gradient-primary text-white font-bold rounded-xl hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-40"
                >
                  {addedFeedback ? '✓ Added to Cart!' : 'Add to Cart'}
                </button>
              </div>

              {/* USPs */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                {['100% Natural', 'Doctor Curated', 'Pan-India Shipping', 'Secure UPI Payment'].map((usp) => (
                  <div key={usp} className="flex items-center gap-2 text-sm text-foreground/80">
                    <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {usp}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Accordion ───────────────────────────────────────── */}
          {accordionItems.length > 0 && (
            <div className="mt-12 bg-white rounded-2xl shadow-card overflow-hidden">
              {accordionItems.map((item, i) => (
                <div key={item.key} className={i > 0 ? 'border-t border-border' : ''}>
                  <button
                    onClick={() => setOpenAccordion(openAccordion === item.key ? null : item.key)}
                    className="w-full flex items-center justify-between px-6 py-5 text-left hover:bg-ivory transition-colors"
                  >
                    <span className="font-semibold text-foreground">{item.label}</span>
                    <svg
                      className={`w-5 h-5 text-muted-foreground transition-transform ${openAccordion === item.key ? 'rotate-180' : ''}`}
                      fill="none" stroke="currentColor" viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {openAccordion === item.key && (
                    <div className="px-6 pb-5 text-muted-foreground leading-relaxed whitespace-pre-line">
                      {item.content}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* ── Reviews ─────────────────────────────────────────── */}
          {product.reviews?.length > 0 && (
            <div className="mt-10">
              <h2 className="font-heading text-2xl text-primary mb-6">Customer Reviews</h2>
              <div className="space-y-4">
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {product.reviews.map((review: any) => (
                  <div key={review.id} className="bg-white rounded-2xl p-5 shadow-card">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex">
                        {Array(5).fill(0).map((_, i) => (
                          <svg key={i} className={`w-4 h-4 ${i < review.rating ? 'text-secondary fill-current' : 'text-border fill-current'}`} viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      <span className="font-medium text-sm text-foreground">{review.user?.name ?? 'Patient'}</span>
                    </div>
                    {review.comment && <p className="text-muted-foreground text-sm">{review.comment}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
