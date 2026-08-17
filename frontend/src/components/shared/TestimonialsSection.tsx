'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const testimonials = [
  {
    name: 'Priya Sharma',
    location: 'Ahmedabad',
    rating: 5,
    text: 'Dr. Bharatiben\'s treatment completely transformed my health. I had chronic digestive issues for years and within 3 months of Ayurvedic treatment, I feel like a new person. Highly recommend!',
    initials: 'PS',
    condition: 'Digestive Issues',
  },
  {
    name: 'Rajesh Patel',
    location: 'Gandhinagar',
    rating: 5,
    text: 'The online consultation was so convenient. The doctor took time to understand my Dosha type and prescribed a personalised routine. My stress levels have reduced significantly.',
    initials: 'RP',
    condition: 'Stress & Anxiety',
  },
  {
    name: 'Meena Desai',
    location: 'Surat',
    rating: 5,
    text: 'Exceptional knowledge and a very caring approach. The Panchkarma therapy at the clinic was deeply relaxing and therapeutic. I drive all the way from Surat — totally worth it!',
    initials: 'MD',
    condition: 'Panchkarma',
  },
  {
    name: 'Amit Joshi',
    location: 'Vadodara',
    rating: 5,
    text: 'Ordered the Ashwagandha and Brahmi combination Dr. recommended. Energy levels have improved tremendously. Products are authentic and well-packaged. Will order again!',
    initials: 'AJ',
    condition: 'Energy & Vitality',
  },
];

export default function TestimonialsSection() {
  const [current, setCurrent] = useState(0);
  const [autoplay, setAutoplay] = useState(true);

  const next = useCallback(() => setCurrent((c) => (c + 1) % testimonials.length), []);
  const prev = () => setCurrent((c) => (c - 1 + testimonials.length) % testimonials.length);

  useEffect(() => {
    if (!autoplay) return;
    const id = setInterval(next, 5000);
    return () => clearInterval(id);
  }, [autoplay, next]);

  return (
    <section className="section bg-primary relative overflow-hidden" id="testimonials">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-5">
        <svg viewBox="0 0 800 600" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <circle cx="700" cy="100" r="300" fill="#C9A84C" />
          <circle cx="100" cy="500" r="200" fill="#FAF6F0" />
        </svg>
      </div>

      <div className="container-brand relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-block text-secondary font-semibold text-sm tracking-widest uppercase mb-3">Patient Stories</span>
          <h2 className="font-heading text-white mb-4">What Our Patients Say</h2>
          <p className="text-white/70 text-lg max-w-xl mx-auto">
            Real experiences from patients who&apos;ve transformed their health with Ayurveda.
          </p>
        </motion.div>

        {/* Carousel */}
        <div
          className="max-w-3xl mx-auto"
          onMouseEnter={() => setAutoplay(false)}
          onMouseLeave={() => setAutoplay(true)}
        >
          <div className="relative overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={current}
                initial={{ opacity: 0, x: 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -60 }}
                transition={{ duration: 0.4, ease: 'easeInOut' }}
                className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8 md:p-10"
              >
                {/* Quote mark */}
                <div className="text-6xl text-secondary/40 font-heading leading-none mb-4">&quot;</div>

                {/* Text */}
                <p className="text-white text-lg md:text-xl leading-relaxed mb-8 font-medium">
                  {testimonials[current].text}
                </p>

                {/* Footer */}
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full gradient-gold flex items-center justify-center flex-shrink-0">
                      <span className="font-heading font-bold text-primary text-sm">
                        {testimonials[current].initials}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-white">{testimonials[current].name}</p>
                      <p className="text-white/60 text-sm">{testimonials[current].location}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className="flex gap-1">
                      {Array(testimonials[current].rating).fill(0).map((_, i) => (
                        <svg key={i} className="w-4 h-4 text-secondary fill-current" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                    <span className="text-xs text-secondary font-medium">{testimonials[current].condition}</span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-6 mt-8">
            <button
              onClick={prev}
              id="testimonial-prev"
              className="w-10 h-10 rounded-full border border-white/30 text-white flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>

            {/* Dots */}
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`rounded-full transition-all duration-300 ${
                    i === current ? 'w-6 h-2 bg-secondary' : 'w-2 h-2 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={next}
              id="testimonial-next"
              className="w-10 h-10 rounded-full border border-white/30 text-white flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
