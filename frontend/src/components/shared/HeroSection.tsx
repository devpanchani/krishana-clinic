'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';

export default function HeroSection() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '40%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '20%']);

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.15, delayChildren: 0.3 } },
  };
  const item = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' as const } },
  };

  return (
    <section ref={ref} className="relative min-h-screen flex items-center overflow-hidden">
      {/* Parallax Background */}
      <motion.div
        style={{ y: bgY }}
        className="absolute inset-0 z-0"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-primary/70" />
        {/* Botanical SVG overlay */}
        <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
          <circle cx="900" cy="200" r="300" fill="none" stroke="#C9A84C" strokeWidth="1.5" />
          <circle cx="900" cy="200" r="220" fill="none" stroke="#C9A84C" strokeWidth="0.8" />
          <circle cx="200" cy="600" r="200" fill="none" stroke="#C9A84C" strokeWidth="1" />
          <path d="M1100 0 Q 1000 400 900 800" stroke="#C9A84C" strokeWidth="1" fill="none" />
          <path d="M0 200 Q 300 300 600 200 T 1200 200" stroke="#FAF6F0" strokeWidth="0.5" fill="none" opacity="0.4" />
        </svg>
        {/* Floating orbs */}
        <motion.div
          animate={{ y: [0, -20, 0], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-1/4 right-1/4 w-64 h-64 rounded-full bg-secondary/20 blur-3xl"
        />
        <motion.div
          animate={{ y: [0, 20, 0], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          className="absolute bottom-1/3 left-1/5 w-96 h-96 rounded-full bg-primary-300/10 blur-3xl"
        />
      </motion.div>

      {/* Content */}
      <motion.div style={{ y: textY }} className="relative z-10 container-brand w-full pt-24 pb-16">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="max-w-3xl"
        >
          {/* Badge */}
          <motion.div variants={item} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm mb-8">
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
            <span className="text-white/90 text-sm font-medium tracking-wide">Rooted in Tradition, Guided by Science</span>
          </motion.div>

          {/* Headline */}
          <motion.h1 variants={item} className="font-heading text-5xl md:text-6xl lg:text-7xl text-white leading-[1.1] mb-6">
            Heal Naturally,{' '}
            <span className="relative">
              <span className="text-secondary">Live Vibrantly</span>
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 1, duration: 0.6 }}
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-secondary origin-left"
              />
            </span>
          </motion.h1>

          {/* Sub */}
          <motion.p variants={item} className="text-white/80 text-xl md:text-2xl leading-relaxed mb-10 max-w-2xl">
            Experience authentic Ayurvedic healing with <strong className="text-white font-semibold">Dr. Bharatiben Patel</strong> at Krishna Ayurved & Panchkarma Centre, Ahmedabad.
          </motion.p>

          {/* CTAs */}
          <motion.div variants={item} className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/book"
              id="hero-book-btn"
              className="group inline-flex items-center justify-center gap-2 px-8 py-4 gradient-gold text-primary font-bold rounded-xl text-base transition-all hover:shadow-gold hover:scale-[1.03] active:scale-[0.98]"
            >
              Book Consultation
              <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
            <Link
              href="/dosha-quiz"
              id="hero-quiz-btn"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 border border-white/30 text-white font-semibold rounded-xl text-base backdrop-blur-sm hover:bg-white/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              Take Dosha Quiz
              <span className="text-secondary">✦</span>
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div variants={item} className="flex flex-wrap gap-8 mt-14">
            {[
              { value: '1000+', label: 'Happy Patients' },
              { value: '10+', label: 'Years Experience' },
              { value: '100%', label: 'Natural Remedies' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-heading font-bold text-secondary">{stat.value}</p>
                <p className="text-white/70 text-sm mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
      >
        <span className="text-white/50 text-xs tracking-widest uppercase">Scroll</span>
        <div className="w-px h-10 bg-gradient-to-b from-white/50 to-transparent" />
      </motion.div>
    </section>
  );
}
