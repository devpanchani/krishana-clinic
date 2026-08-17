'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import BackButton from '@/components/shared/BackButton';

// ─── Data ─────────────────────────────────────────────────────────────────────
const POSTS = [
  {
    id: 1,
    title: "Understanding Your Dosha: A Beginner's Guide to Vata, Pitta & Kapha",
    excerpt: 'Discover the three fundamental energies of Ayurveda and how knowing your Dosha can transform your health, diet, and daily routine.',
    category: 'Ayurveda Basics',
    readTime: '5 min',
    color: 'from-emerald-500/20 to-teal-500/20',
    accentColor: 'bg-emerald-100 text-emerald-700',
    pattern: '🌿',
    featured: true,
  },
  {
    id: 2,
    title: 'Monsoon Wellness: Ayurvedic Tips to Stay Healthy This Season',
    excerpt: 'The monsoon season brings unique health challenges. Learn how Ayurveda can help you boost immunity and stay balanced during the rains.',
    category: 'Seasonal Health',
    readTime: '4 min',
    color: 'from-blue-500/20 to-cyan-500/20',
    accentColor: 'bg-blue-100 text-blue-700',
    pattern: '🌧️',
  },
  {
    id: 3,
    title: 'The Power of Panchkarma: A Deep Detox for Mind & Body',
    excerpt: "Panchkarma is one of Ayurveda's most powerful healing therapies. Find out what it involves and who can benefit from it.",
    category: 'Treatments',
    readTime: '6 min',
    color: 'from-violet-500/20 to-purple-500/20',
    accentColor: 'bg-violet-100 text-violet-700',
    pattern: '✨',
  },
  {
    id: 4,
    title: 'Ashwagandha: The Ancient Adaptogen for Modern Stress',
    excerpt: "One of Ayurveda's most celebrated herbs, Ashwagandha helps fight stress and fatigue. Here's everything you need to know.",
    category: 'Herbal Remedies',
    readTime: '4 min',
    color: 'from-amber-500/20 to-orange-500/20',
    accentColor: 'bg-amber-100 text-amber-700',
    pattern: '🌱',
  },
  {
    id: 5,
    title: 'Dinacharya: The Ayurvedic Morning Routine for a Vibrant Life',
    excerpt: 'A consistent daily routine (Dinacharya) is the cornerstone of good health in Ayurveda. Start with these simple practices.',
    category: 'Lifestyle',
    readTime: '5 min',
    color: 'from-rose-500/20 to-pink-500/20',
    accentColor: 'bg-rose-100 text-rose-700',
    pattern: '☀️',
  },
  {
    id: 6,
    title: 'Triphala: The Three-Fruit Formula That Does It All',
    excerpt: "Triphala is one of Ayurveda's most versatile formulations — supporting digestion, immunity, and detox all at once.",
    category: 'Herbal Remedies',
    readTime: '3 min',
    color: 'from-green-500/20 to-lime-500/20',
    accentColor: 'bg-green-100 text-green-700',
    pattern: '🍃',
  },
];

const CATEGORIES = ['All', 'Ayurveda Basics', 'Seasonal Health', 'Treatments', 'Herbal Remedies', 'Lifestyle'];

// ─── Components ───────────────────────────────────────────────────────────────
function FadeIn({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}>
      {children}
    </motion.div>
  );
}

// ─── Featured Post Card ────────────────────────────────────────────────────────
function FeaturedCard({ post }: { post: typeof POSTS[0] }) {
  return (
    <div className="relative bg-white rounded-3xl overflow-hidden shadow-card border border-border group hover:shadow-card-hover transition-all duration-500">
      {/* Thumbnail */}
      <div className={`h-56 md:h-72 bg-gradient-to-br ${post.color} flex items-center justify-center relative overflow-hidden`}>
        <motion.span
          animate={{ scale: [1, 1.08, 1], rotate: [-3, 3, -3] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="text-[120px] select-none pointer-events-none"
        >
          {post.pattern}
        </motion.span>
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <span className={`absolute top-4 left-4 text-xs font-bold px-3 py-1 rounded-full ${post.accentColor}`}>
          ⭐ Featured
        </span>
        <span className={`absolute top-4 right-4 text-xs font-semibold px-3 py-1 rounded-full bg-white/90 text-gray-700`}>
          {post.category}
        </span>
      </div>

      <div className="p-7">
        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
          <span className="flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            {post.readTime} read
          </span>
          <span className="w-1 h-1 rounded-full bg-border" />
          <span className="text-secondary font-semibold">Coming Soon</span>
        </div>
        <h2 className="font-heading font-bold text-foreground text-2xl leading-snug mb-3 group-hover:text-primary transition-colors">
          {post.title}
        </h2>
        <p className="text-muted-foreground leading-relaxed">{post.excerpt}</p>
        <div className="mt-5 inline-flex items-center gap-2 text-primary font-semibold text-sm opacity-60 cursor-default">
          Read Article
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
        </div>
      </div>
    </div>
  );
}

// ─── Regular Post Card ─────────────────────────────────────────────────────────
function PostCard({ post, index }: { post: typeof POSTS[0]; index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-30px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="bg-white rounded-2xl overflow-hidden shadow-card border border-border group hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
    >
      {/* Thumbnail */}
      <div className={`h-44 bg-gradient-to-br ${post.color} flex items-center justify-center relative overflow-hidden`}>
        <motion.span
          whileHover={{ scale: 1.15, rotate: 5 }}
          transition={{ type: 'spring', stiffness: 300 }}
          className="text-7xl select-none"
        >
          {post.pattern}
        </motion.span>
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        <span className={`absolute top-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-full ${post.accentColor}`}>
          {post.category}
        </span>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2.5">
          <span>{post.readTime} read</span>
          <span className="text-secondary font-semibold ml-auto">Coming Soon</span>
        </div>
        <h2 className="font-heading font-bold text-foreground text-base leading-snug mb-2 group-hover:text-primary transition-colors line-clamp-2 flex-1">
          {post.title}
        </h2>
        <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2">{post.excerpt}</p>
      </div>
    </motion.div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = activeCategory === 'All'
    ? POSTS
    : POSTS.filter((p) => p.category === activeCategory);

  const featured = filtered.find((p) => p.featured);
  const rest = filtered.filter((p) => !p.featured || activeCategory !== 'All');

  return (
    <main className="min-h-screen bg-ivory">

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative bg-primary pt-32 pb-20 overflow-hidden">
        {/* Floating patterns */}
        {['🌿', '🌱', '🍃', '✨', '☀️', '🌿'].map((icon, i) => (
          <motion.div
            key={i}
            className="absolute text-white/8 text-5xl pointer-events-none select-none"
            style={{ top: `${8 + i * 14}%`, left: `${3 + i * 17}%` }}
            animate={{ y: [-8, 8, -8], rotate: [-4, 4, -4] }}
            transition={{ duration: 3.5 + i * 0.5, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }}
          >
            {icon}
          </motion.div>
        ))}

        <div className="container-brand relative z-10 text-center">
          <div className="absolute top-0 left-0">
            <BackButton />
          </div>
          <motion.span
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="inline-block text-secondary font-semibold text-sm tracking-widest uppercase mb-5"
          >
            Knowledge Hub
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="font-heading text-white text-5xl md:text-6xl font-bold mb-5"
          >
            Ayurveda Blog
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="text-white/70 text-lg max-w-xl mx-auto"
          >
            Expert articles, seasonal health guides, and Ayurvedic wisdom — from Dr. Bharatiben Patel.
          </motion.p>
        </div>

        {/* Wave */}
        <div className="absolute bottom-0 left-0 right-0 leading-[0]">
          <svg viewBox="0 0 1440 50" fill="none" className="w-full">
            <path d="M0,30 C360,60 1080,0 1440,30 L1440,50 L0,50 Z" fill="#F5F0E8" />
          </svg>
        </div>
      </section>

      <div className="container-brand py-14">

        {/* ── Subscribe banner ──────────────────────────────────────────── */}
        <FadeIn>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-white border border-secondary/30 rounded-2xl px-6 py-5 mb-12 shadow-card">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white flex-shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
            </div>
            <div className="flex-1">
              <p className="font-semibold text-foreground text-sm">Blog launching soon!</p>
              <p className="text-muted-foreground text-xs mt-0.5">Articles are being prepared by Dr. Patel. Subscribe via WhatsApp to be notified first.</p>
            </div>
            <a href="https://wa.me/919898344040?text=I'd like to subscribe to the Krishna Ayurved blog updates"
              target="_blank" rel="noopener noreferrer"
              className="flex-shrink-0 flex items-center gap-2 text-xs font-bold text-white bg-[#25D366] px-4 py-2.5 rounded-xl hover:bg-[#22c35e] transition-colors">
              <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
              Subscribe
            </a>
          </div>
        </FadeIn>

        {/* ── Category filter ────────────────────────────────────────────── */}
        <FadeIn delay={0.1}>
          <div className="flex gap-2 flex-wrap mb-10">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-200 ${
                  cat === activeCategory
                    ? 'bg-primary text-white border-primary shadow-sm scale-105'
                    : 'bg-white border-border text-gray-600 hover:border-primary/40 hover:text-primary hover:scale-105'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </FadeIn>

        {/* ── Featured Post ──────────────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          {activeCategory === 'All' && featured && (
            <motion.div
              key="featured"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
              className="mb-10"
            >
              <FeaturedCard post={featured} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Post Grid ─────────────────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="grid md:grid-cols-2 xl:grid-cols-3 gap-6"
          >
            {rest.map((post, i) => (
              <PostCard key={post.id} post={post} index={i} />
            ))}
          </motion.div>
        </AnimatePresence>

        {filtered.length === 0 && (
          <div className="text-center py-20 text-muted-foreground">
            <div className="text-5xl mb-4">🌿</div>
            <p className="font-medium">No articles in this category yet.</p>
          </div>
        )}

        {/* ── Bottom CTA ─────────────────────────────────────────────────── */}
        <FadeIn>
          <div className="mt-16 relative bg-primary rounded-3xl p-10 md:p-14 text-center overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <svg viewBox="0 0 600 200" className="w-full h-full"><circle cx="550" cy="0" r="180" fill="none" stroke="#C9A84C" strokeWidth="1.5" /><circle cx="50" cy="200" r="120" fill="none" stroke="#C9A84C" strokeWidth="1" /></svg>
            </div>
            <div className="relative z-10">
              <div className="text-4xl mb-4">🌿</div>
              <h2 className="font-heading text-3xl text-white font-bold mb-3">Have a Health Question?</h2>
              <p className="text-white/70 mb-7 max-w-md mx-auto text-sm">
                Don&apos;t wait for the blog — book a personal consultation with Dr. Bharatiben Patel today.
              </p>
              <Link href="/book"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-secondary hover:bg-secondary/90 text-white font-bold rounded-xl shadow-lg hover:-translate-y-0.5 transition-all">
                Book Consultation
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </Link>
            </div>
          </div>
        </FadeIn>
      </div>
    </main>
  );
}
