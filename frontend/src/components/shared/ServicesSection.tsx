'use client';

import { motion } from 'framer-motion';

const services = [
  {
    icon: '🎥',
    title: 'Online Consultation',
    description: 'Consult Dr. Bharatiben from the comfort of your home via Google Meet. Get personalised Ayurvedic treatment plans delivered digitally.',
    features: ['Video call via Google Meet', 'Digital prescription PDF', 'Follow-up included'],
    href: '/book?type=online',
    accent: '#2D5A27',
    badge: 'Most Popular',
  },
  {
    icon: '🏥',
    title: 'Clinic Visit',
    description: 'Visit our clinic in Nikol, Ahmedabad for in-person Panchkarma therapies and detailed pulse diagnosis (Nadi Pariksha).',
    features: ['Nadi Pariksha diagnosis', 'Panchkarma therapies', 'Token-based queuing'],
    href: '/book?type=offline',
    accent: '#C9A84C',
    badge: null,
  },
  {
    icon: '🌿',
    title: 'Ayurvedic Products',
    description: 'Shop authentic, doctor-curated Ayurvedic products for your specific Dosha type — Vata, Pitta, or Kapha.',
    features: ['Dosha-specific products', 'UPI / Cash on Delivery', 'Shipped pan-India'],
    href: '/products',
    accent: '#C4643A',
    badge: 'New Arrivals',
  },
];

export default function ServicesSection() {
  return (
    <section className="section bg-ivory" id="services">
      <div className="container-brand">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block text-secondary font-semibold text-sm tracking-widest uppercase mb-3">How We Help</span>
          <h2 className="font-heading text-primary mb-4">Our Services</h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Three ways to experience authentic Ayurvedic healing — choose what works best for you.
          </p>
        </motion.div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((service, i) => (
            <motion.a
              key={service.title}
              href={service.href}
              id={`service-card-${i}`}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              whileHover={{ y: -6 }}
              className="group relative bg-white rounded-2xl p-7 shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden cursor-pointer block"
            >
              {/* Background accent on hover */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity duration-300 rounded-2xl"
                style={{ backgroundColor: service.accent }}
              />

              {/* Top accent bar */}
              <div
                className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl transition-all duration-300 group-hover:h-1.5"
                style={{ backgroundColor: service.accent }}
              />

              {/* Badge */}
              {service.badge && (
                <span
                  className="absolute top-4 right-4 text-xs font-bold px-2.5 py-1 rounded-full text-white"
                  style={{ backgroundColor: service.accent }}
                >
                  {service.badge}
                </span>
              )}

              {/* Icon */}
              <div className="text-4xl mb-5 mt-2">{service.icon}</div>

              {/* Title */}
              <h3 className="font-heading text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                {service.title}
              </h3>

              {/* Description */}
              <p className="text-muted-foreground text-sm leading-relaxed mb-5">
                {service.description}
              </p>

              {/* Features */}
              <ul className="space-y-2 mb-6">
                {service.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-foreground/80">
                    <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ color: service.accent }}>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <div
                className="inline-flex items-center gap-1.5 text-sm font-semibold transition-all group-hover:gap-3"
                style={{ color: service.accent }}
              >
                Learn More
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
