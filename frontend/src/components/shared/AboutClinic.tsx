'use client';

import { motion } from 'framer-motion';

const trustBadges = [
  { icon: '🌿', label: '100% Natural' },
  { icon: '🏆', label: '10+ Years Exp.' },
  { icon: '💚', label: '1000+ Patients' },
  { icon: '📜', label: 'BAMS Certified' },
];

export default function AboutClinic() {
  return (
    <section className="section bg-white" id="about">
      <div className="container-brand">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Left — Visual */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            {/* Main image frame */}
            <div className="relative rounded-2xl overflow-hidden aspect-[4/5] max-w-sm mx-auto lg:mx-0 shadow-card-hover">
              {/* Placeholder — replace with actual doctor photo */}
              <div className="w-full h-full bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                <div className="text-center p-8">
                  <div className="text-8xl mb-4">👩‍⚕️</div>
                  <p className="font-heading text-primary text-xl font-bold">Dr. Bharatiben Patel</p>
                  <p className="text-primary/70 text-sm mt-1">BAMS, Ayurvedic Physician</p>
                </div>
              </div>
              {/* Overlay gradient */}
              <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-primary/80 to-transparent flex items-end p-6">
                <div>
                  <p className="text-white font-heading font-bold text-lg">Dr. Bharatiben Patel</p>
                  <p className="text-white/80 text-sm">BAMS · Ayurvedic Physician</p>
                </div>
              </div>
            </div>

            {/* Floating badge — experience */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="absolute -bottom-6 -right-4 lg:right-8 bg-white rounded-2xl shadow-card-hover p-4 flex items-center gap-3 border border-border"
            >
              <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0">
                <span className="text-white font-heading font-bold text-lg">10+</span>
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm">Years of</p>
                <p className="text-secondary font-bold text-sm">Experience</p>
              </div>
            </motion.div>

            {/* Decorative circles */}
            <div className="absolute -top-6 -left-6 w-24 h-24 rounded-full border-2 border-secondary/30 -z-10" />
            <div className="absolute -top-3 -left-3 w-12 h-12 rounded-full bg-secondary/20 -z-10" />
          </motion.div>

          {/* Right — Content */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            <span className="inline-block text-secondary font-semibold text-sm tracking-widest uppercase mb-3">About Us</span>
            <h2 className="font-heading text-primary mb-6">
              Ancient Wisdom,<br />Modern Healing
            </h2>
            <p className="text-muted-foreground text-lg leading-relaxed mb-4">
              Krishna Ayurved & Panchkarma Centre has been a beacon of holistic healing in Ahmedabad for over a decade. Founded by <strong className="text-foreground">Dr. Bharatiben Patel</strong>, our practice is rooted in the authentic principles of Ayurveda while embracing modern diagnostic understanding.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-8">
              We specialise in Panchkarma therapies, Nadi Pariksha (pulse diagnosis), personalised dietary guidance, and herbal formulations — all tailored to your unique Dosha constitution.
            </p>

            {/* Trust badges */}
            <div className="grid grid-cols-2 gap-4 mb-10">
              {trustBadges.map((badge, i) => (
                <motion.div
                  key={badge.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + i * 0.1, duration: 0.4 }}
                  className="flex items-center gap-3 p-4 bg-ivory rounded-xl border border-border"
                >
                  <span className="text-2xl">{badge.icon}</span>
                  <span className="text-sm font-semibold text-foreground">{badge.label}</span>
                </motion.div>
              ))}
            </div>

            {/* CTA */}
            <div className="flex flex-wrap gap-4">
              <a
                href="/about"
                id="about-learn-more"
                className="inline-flex items-center gap-2 px-6 py-3 gradient-primary text-white font-semibold rounded-xl hover:opacity-90 transition-all hover:shadow-card"
              >
                Our Story
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </a>
              <a
                href="https://wa.me/919898344040"
                target="_blank"
                rel="noopener noreferrer"
                id="about-whatsapp"
                className="inline-flex items-center gap-2 px-6 py-3 bg-green-50 text-green-700 border border-green-200 font-semibold rounded-xl hover:bg-green-100 transition-all"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                Chat on WhatsApp
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
