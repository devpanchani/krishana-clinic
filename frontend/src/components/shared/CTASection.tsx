'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

const doshaTypes = [
  { name: 'Vata', emoji: '💨', colors: 'from-blue-400 to-indigo-500', desc: 'Air & Space' },
  { name: 'Pitta', emoji: '🔥', colors: 'from-orange-400 to-red-500', desc: 'Fire & Water' },
  { name: 'Kapha', emoji: '🌊', colors: 'from-green-400 to-teal-500', desc: 'Earth & Water' },
];

export default function CTASection() {
  return (
    <section className="section bg-ivory relative overflow-hidden" id="dosha-quiz">
      {/* Decorative blobs */}
      <div className="absolute top-0 left-0 w-64 h-64 rounded-full bg-secondary/10 blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-primary/8 blur-3xl translate-x-1/2 translate-y-1/2" />

      <div className="container-brand relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Top label */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-10"
          >
            <span className="inline-block text-secondary font-semibold text-sm tracking-widest uppercase mb-3">Free Assessment</span>
            <h2 className="font-heading text-primary mb-4">Discover Your Dosha Type</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Take our free 2-minute quiz to find out your Ayurvedic body type (Dosha) and get personalised health recommendations.
            </p>
          </motion.div>

          {/* Dosha cards */}
          <div className="flex justify-center gap-6 mb-12 flex-wrap">
            {doshaTypes.map((dosha, i) => (
              <motion.div
                key={dosha.name}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.5 }}
                whileHover={{ scale: 1.05 }}
                className={`flex flex-col items-center p-6 rounded-2xl bg-gradient-to-br ${dosha.colors} text-white w-32 cursor-default`}
              >
                <span className="text-4xl mb-2">{dosha.emoji}</span>
                <span className="font-heading font-bold text-lg">{dosha.name}</span>
                <span className="text-xs text-white/80 mt-0.5">{dosha.desc}</span>
              </motion.div>
            ))}
          </div>

          {/* Main CTA card */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="bg-white rounded-3xl p-8 md:p-12 shadow-card-hover border border-border text-center relative overflow-hidden"
          >
            {/* Top decorative line */}
            <div className="absolute top-0 left-0 right-0 h-1.5 gradient-primary rounded-t-3xl" />

            <div className="text-5xl mb-6">🌿</div>
            <h3 className="font-heading text-2xl md:text-3xl text-primary mb-4">
              Ready to Start Your Healing Journey?
            </h3>
            <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
              Your Dosha determines your body type, health tendencies, and the ideal lifestyle for you. Our quiz takes just 2 minutes.
            </p>

            {/* Benefits */}
            <div className="flex flex-wrap justify-center gap-4 mb-10">
              {['Free — no sign up needed', 'Results in 2 minutes', 'Personalised recommendations', 'Doctor-validated questions'].map((b) => (
                <div key={b} className="flex items-center gap-1.5 text-sm text-foreground/80">
                  <svg className="w-4 h-4 text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {b}
                </div>
              ))}
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/dosha-quiz"
                id="cta-dosha-quiz"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 gradient-primary text-white font-bold rounded-xl hover:opacity-90 hover:shadow-card transition-all active:scale-[0.98] text-base"
              >
                Take Free Dosha Quiz
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </Link>
              <Link
                href="/book"
                id="cta-book-consult"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 border-2 border-primary text-primary font-bold rounded-xl hover:bg-primary/5 transition-all active:scale-[0.98] text-base"
              >
                Book Consultation
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
