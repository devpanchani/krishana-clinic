'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, useInView, useMotionValue, useSpring, animate } from 'framer-motion';
import type { Metadata } from 'next';
import BackButton from '@/components/shared/BackButton';

// ─── Animated Counter ─────────────────────────────────────────────────────────
function AnimatedNumber({ target, suffix = '' }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, { stiffness: 60, damping: 18 });

  useEffect(() => {
    if (inView) animate(motionVal, target, { duration: 1.5 });
  }, [inView, motionVal, target]);

  useEffect(() => {
    return spring.on('change', (v) => {
      if (ref.current) ref.current.textContent = Math.round(v).toLocaleString() + suffix;
    });
  }, [spring, suffix]);

  return <span ref={ref}>0{suffix}</span>;
}

// ─── Fade-in wrapper ──────────────────────────────────────────────────────────
function FadeIn({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const stats = [
  { value: 1000, suffix: '+', label: 'Happy Patients', icon: '🌿' },
  { value: 10,   suffix: '+', label: 'Years Experience', icon: '⭐' },
  { value: 100,  suffix: '%', label: 'Natural Remedies', icon: '🌱' },
  { value: 5000, suffix: '+', label: 'Treatments Done', icon: '✨' },
];

const services = [
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
    title: 'Panchkarma Therapy',
    desc: 'Deep cleansing and rejuvenation through ancient five-action detox protocols tailored to your body type.',
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
    ),
    title: 'Herbal Formulations',
    desc: 'Personalised herbal medicines and supplements prepared according to classical Ayurvedic texts.',
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
    ),
    title: 'Dosha Analysis',
    desc: 'Comprehensive Prakriti assessment to understand your unique constitutional type and health blueprint.',
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.069A1 1 0 0121 8.82V15a1 1 0 01-1.447.894L15 14M3 8a2 2 0 012-2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
      </svg>
    ),
    title: 'Online Consultations',
    desc: 'Convenient video consultations with Dr. Patel from the comfort of your home, anywhere in the world.',
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
    title: 'Seasonal Wellness',
    desc: 'Ritucharya — seasonal health routines and diet plans aligned with nature\'s rhythms for year-round wellbeing.',
  },
  {
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
      </svg>
    ),
    title: 'Diet & Lifestyle',
    desc: 'Personalised Ahara (diet) and Vihara (lifestyle) guidance rooted in your Dosha and health goals.',
  },
];

const timeline = [
  { year: '2010', title: 'BAMS Graduation', desc: 'Completed Bachelor of Ayurvedic Medicine & Surgery with distinction.' },
  { year: '2013', title: 'Clinic Founded', desc: 'Established Krishna Ayurved & Panchkarma Centre in Nikol, Ahmedabad.' },
  { year: '2016', title: '500 Patients Milestone', desc: 'Reached 500 successfully treated patients across Gujarat.' },
  { year: '2020', title: 'Online Consultations', desc: 'Launched digital consultations to serve patients across India.' },
  { year: '2024', title: '1000+ Lives Transformed', desc: 'Over a thousand patients healed through authentic Ayurvedic care.' },
];

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function AboutPage() {
  return (
    <main className="min-h-screen bg-ivory overflow-hidden">

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative bg-primary pt-32 pb-24 overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full border border-white/10 -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full border border-white/10 translate-y-1/3 -translate-x-1/3 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 w-[200px] h-[200px] rounded-full border border-secondary/20 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />

        {/* Floating leaves */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-white/10 text-6xl pointer-events-none select-none"
            style={{
              top: `${10 + i * 15}%`,
              left: `${5 + i * 16}%`,
            }}
            animate={{ y: [-10, 10, -10], rotate: [-5, 5, -5] }}
            transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 }}
          >
            🌿
          </motion.div>
        ))}

        <div className="container-brand relative z-10 text-center">
          <div className="absolute top-0 left-0">
            <BackButton />
          </div>

          {/* Breadcrumb */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="flex items-center justify-center gap-2 text-sm text-white/50 mb-8"
          >
            <Link href="/" className="hover:text-white/80 transition-colors">Home</Link>
            <span>/</span>
            <span className="text-white/70">About</span>
          </motion.div>

          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="inline-block text-secondary font-semibold text-sm tracking-widest uppercase mb-5"
          >
            Our Story
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="font-heading text-white text-5xl md:text-6xl font-bold mb-6 leading-tight"
          >
            Dr. Bharatiben Patel
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="text-white/70 text-lg max-w-2xl mx-auto leading-relaxed"
          >
            Bringing the wisdom of ancient Ayurveda to modern lives — rooted in tradition, guided by science, dedicated to your wellbeing.
          </motion.p>

          {/* Doctor info pills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex flex-wrap items-center justify-center gap-3 mt-10"
          >
            {['BAMS Certified', 'AYUSH Registered', 'Panchkarma Specialist', '10+ Years Practice'].map((tag) => (
              <span key={tag} className="px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-white/80 text-sm font-medium backdrop-blur-sm">
                {tag}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0 overflow-hidden leading-[0]">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0,40 C360,80 1080,0 1440,40 L1440,60 L0,60 Z" fill="#F5F0E8" />
          </svg>
        </div>
      </section>

      {/* ── Stats ─────────────────────────────────────────────────────────── */}
      <section className="py-16 bg-ivory">
        <div className="container-brand">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {stats.map((s, i) => (
              <FadeIn key={s.label} delay={i * 0.1}>
                <div className="bg-white rounded-2xl p-6 text-center shadow-card border border-border hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 group">
                  <div className="text-3xl mb-3">{s.icon}</div>
                  <div className="font-heading text-3xl font-bold text-primary mb-1">
                    <AnimatedNumber target={s.value} suffix={s.suffix} />
                  </div>
                  <p className="text-sm text-muted-foreground font-medium">{s.label}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── About the Doctor ──────────────────────────────────────────────── */}
      <section className="py-16 bg-white">
        <div className="container-brand">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Doctor portrait — styled illustration */}
            <FadeIn className="order-2 md:order-1">
              <div className="relative">
                <div className="aspect-[4/5] max-w-sm mx-auto rounded-3xl bg-gradient-to-br from-primary/15 via-secondary/10 to-primary/5 border border-primary/20 flex items-center justify-center overflow-hidden relative">
                  {/* Decorative pattern */}
                  <div className="absolute inset-0 opacity-20">
                    <svg viewBox="0 0 300 400" className="w-full h-full">
                      {[...Array(8)].map((_, i) => (
                        <circle key={i} cx={150 + (i % 3 - 1) * 80} cy={80 + i * 40} r={30 + i * 5} fill="none" stroke="#2D5A27" strokeWidth="0.5" />
                      ))}
                    </svg>
                  </div>
                  <div className="relative z-10 text-center p-8">
                    <div className="w-28 h-28 rounded-full gradient-primary flex items-center justify-center mx-auto mb-5 shadow-lg">
                      <span className="text-white font-heading font-bold text-4xl">BP</span>
                    </div>
                    <h3 className="font-heading text-primary text-xl font-bold">Dr. Bharatiben Patel</h3>
                    <p className="text-secondary text-sm font-medium mt-1">BAMS, Ayurvedic Physician</p>
                    <div className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground">
                      <p>Krishna Ayurved & Panchkarma Centre</p>
                      <p>Nikol, Ahmedabad, Gujarat</p>
                    </div>
                  </div>
                </div>
                {/* Floating badge */}
                <motion.div
                  animate={{ y: [-4, 4, -4] }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -bottom-4 -right-4 bg-secondary text-white px-4 py-2 rounded-xl shadow-lg text-sm font-bold"
                >
                  ⭐ AYUSH Certified
                </motion.div>
              </div>
            </FadeIn>

            {/* Bio text */}
            <FadeIn delay={0.15} className="order-1 md:order-2">
              <span className="inline-block text-secondary font-semibold text-sm tracking-widest uppercase mb-4">About the Doctor</span>
              <h2 className="font-heading text-4xl text-primary font-bold mb-5 leading-tight">
                Healing Through the Science of Life
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  Dr. Bharatiben Patel is a highly experienced Ayurvedic physician with a BAMS degree and over <strong className="text-foreground">10 years of clinical practice</strong> at Krishna Ayurved & Panchkarma Centre in Ahmedabad, Gujarat.
                </p>
                <p>
                  Specialising in Panchkarma therapies, herbal formulations, and holistic wellness, she has helped over <strong className="text-foreground">1,000 patients</strong> rediscover lasting health through the timeless science of Ayurveda.
                </p>
                <p>
                  Her approach combines classical Ayurvedic diagnosis (Nadi Pariksha, Prakriti analysis) with modern clinical understanding — creating personalised healing protocols for each patient.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 mt-7">
                <Link
                  href="/book"
                  className="inline-flex items-center gap-2 px-6 py-3 gradient-primary text-white font-semibold rounded-xl hover:opacity-90 hover:shadow-md transition-all"
                >
                  Book Consultation
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </Link>
                <a
                  href="https://wa.me/919898344040"
                  target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 border-2 border-primary text-primary font-semibold rounded-xl hover:bg-primary/5 transition-all"
                >
                  WhatsApp Us
                </a>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ── Services ──────────────────────────────────────────────────────── */}
      <section className="py-20 bg-ivory">
        <div className="container-brand">
          <FadeIn className="text-center mb-14">
            <span className="inline-block text-secondary font-semibold text-sm tracking-widest uppercase mb-4">What We Offer</span>
            <h2 className="font-heading text-4xl text-primary font-bold mb-4">Our Specialisations</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Authentic Ayurvedic treatments grounded in classical texts, delivered with modern clinical precision.
            </p>
          </FadeIn>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((s, i) => (
              <FadeIn key={s.title} delay={i * 0.08}>
                <div className="bg-white rounded-2xl p-6 border border-border shadow-card hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300 group h-full">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-5 text-primary group-hover:bg-primary group-hover:text-white transition-all duration-300">
                    {s.icon}
                  </div>
                  <h3 className="font-heading font-bold text-foreground text-lg mb-2 group-hover:text-primary transition-colors">{s.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{s.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Timeline ──────────────────────────────────────────────────────── */}
      <section className="py-20 bg-primary overflow-hidden relative">
        <div className="absolute inset-0 opacity-5">
          <svg viewBox="0 0 800 400" className="w-full h-full"><circle cx="700" cy="50" r="250" fill="none" stroke="white" strokeWidth="1" /><circle cx="100" cy="350" r="180" fill="none" stroke="white" strokeWidth="1" /></svg>
        </div>
        <div className="container-brand relative z-10">
          <FadeIn className="text-center mb-14">
            <span className="inline-block text-secondary font-semibold text-sm tracking-widest uppercase mb-4">Our Journey</span>
            <h2 className="font-heading text-4xl text-white font-bold">A Decade of Healing</h2>
          </FadeIn>

          <div className="relative max-w-3xl mx-auto">
            {/* Centre line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/20 -translate-x-1/2 hidden md:block" />

            {timeline.map((item, i) => (
              <FadeIn key={item.year} delay={i * 0.1}>
                <div className={`flex gap-6 mb-10 items-start ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                  <div className="flex-1 hidden md:block" />
                  {/* Dot */}
                  <div className="hidden md:flex w-14 h-14 rounded-full bg-secondary flex-shrink-0 items-center justify-center z-10 font-bold text-white text-sm shadow-lg border-4 border-primary">
                    {item.year.slice(2)}
                  </div>
                  {/* Card */}
                  <div className={`flex-1 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-5 hover:bg-white/15 transition-all ${i % 2 !== 0 ? 'md:text-right' : ''}`}>
                    <span className="text-secondary font-bold text-sm">{item.year}</span>
                    <h3 className="text-white font-heading font-bold text-lg mt-1">{item.title}</h3>
                    <p className="text-white/70 text-sm mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Clinic Info ───────────────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="container-brand">
          <FadeIn className="text-center mb-12">
            <span className="inline-block text-secondary font-semibold text-sm tracking-widest uppercase mb-4">Find Us</span>
            <h2 className="font-heading text-4xl text-primary font-bold">Visit the Clinic</h2>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                ),
                title: 'Address',
                content: 'Shop No 14, Suketu Chambers\nNikol, Ahmedabad, Gujarat 380049',
                link: 'https://maps.google.com/?q=Suketu+Chambers+Nikol+Ahmedabad',
                linkLabel: 'View on Maps →',
              },
              {
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                ),
                title: 'Working Hours',
                content: 'Mon – Sat: 10AM – 1PM\nMon – Sat: 4PM – 7PM\nSunday: Closed',
              },
              {
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                ),
                title: 'Contact',
                content: '+91 98983 44040\nkrishnaayurved@gmail.com',
                link: 'https://wa.me/919898344040',
                linkLabel: 'WhatsApp Now →',
              },
            ].map((item, i) => (
              <FadeIn key={item.title} delay={i * 0.1}>
                <div className="bg-ivory rounded-2xl p-7 border border-border hover:border-primary/30 hover:shadow-card transition-all duration-300 group h-full">
                  <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center text-white mb-5 group-hover:scale-110 transition-transform">
                    {item.icon}
                  </div>
                  <h3 className="font-heading font-bold text-foreground text-lg mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm whitespace-pre-line leading-relaxed">{item.content}</p>
                  {item.link && (
                    <a href={item.link} target="_blank" rel="noopener noreferrer"
                      className="inline-block mt-3 text-primary text-sm font-semibold hover:underline">
                      {item.linkLabel}
                    </a>
                  )}
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────────── */}
      <section className="py-20 bg-ivory">
        <div className="container-brand">
          <FadeIn>
            <div className="relative bg-primary rounded-3xl overflow-hidden p-12 md:p-16 text-center">
              <div className="absolute inset-0 opacity-10">
                <svg viewBox="0 0 600 300" className="w-full h-full"><circle cx="550" cy="50" r="200" fill="none" stroke="#C9A84C" strokeWidth="2" /><circle cx="50" cy="250" r="150" fill="none" stroke="#C9A84C" strokeWidth="1" /></svg>
              </div>
              <div className="relative z-10">
                <span className="inline-block text-secondary font-semibold text-sm tracking-widest uppercase mb-5">Ready to Begin?</span>
                <h2 className="font-heading text-white text-4xl md:text-5xl font-bold mb-5 leading-tight">
                  Begin Your Healing Journey
                </h2>
                <p className="text-white/70 max-w-lg mx-auto mb-8 text-lg">
                  Book an online or in-clinic consultation with Dr. Bharatiben Patel today.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link href="/book"
                    className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-secondary hover:bg-secondary/90 text-white font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all">
                    Book Consultation
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                  </Link>
                  <Link href="/products"
                    className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-white/30 text-white font-bold rounded-xl hover:bg-white/10 hover:-translate-y-0.5 transition-all">
                    Browse Products
                  </Link>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>
    </main>
  );
}
