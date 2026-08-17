'use client';

import { useRef } from 'react';
import { motion } from 'framer-motion';

const products = [
  { name: 'Ashwagandha Root Powder', dosha: 'Vata', price: 299, discountPrice: 249, emoji: '🌱', badge: 'Best Seller' },
  { name: 'Triphala Churna', dosha: 'Tridoshic', price: 199, discountPrice: 169, emoji: '🍃', badge: 'Doctor\'s Pick' },
  { name: 'Kumkumadi Tailam', dosha: 'Pitta', price: 599, discountPrice: 499, emoji: '🌸', badge: 'Premium' },
  { name: 'Brahmi Capsules', dosha: 'Vata', price: 349, discountPrice: null, emoji: '🧠', badge: null },
  { name: 'Neem Tablets', dosha: 'Pitta', price: 249, discountPrice: 199, emoji: '🌿', badge: 'Organic' },
  { name: 'Trikatu Powder', dosha: 'Kapha', price: 179, discountPrice: null, emoji: '🌶️', badge: null },
  { name: 'Shatavari Granules', dosha: 'Vata', price: 399, discountPrice: 329, emoji: '✨', badge: 'For Women' },
  { name: 'Haritaki Churna', dosha: 'Tridoshic', price: 149, discountPrice: null, emoji: '🌰', badge: null },
];

const doshaColors: Record<string, string> = {
  Vata: 'bg-blue-100 text-blue-700',
  Pitta: 'bg-orange-100 text-orange-700',
  Kapha: 'bg-green-100 text-green-700',
  Tridoshic: 'bg-purple-100 text-purple-700',
};

export default function FeaturedProducts() {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <section className="section-sm bg-ivory overflow-hidden" id="products">
      <div className="container-brand mb-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <span className="inline-block text-secondary font-semibold text-sm tracking-widest uppercase mb-3">Our Products</span>
            <h2 className="font-heading text-primary">Featured Products</h2>
          </div>
          <a href="/products" className="text-primary font-semibold text-sm hover:underline flex items-center gap-1 whitespace-nowrap">
            View All Products
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </a>
        </motion.div>
      </div>

      {/* Drag-scroll container */}
      <motion.div
        ref={scrollRef}
        className="flex gap-5 px-4 md:px-8 lg:px-16 overflow-x-auto cursor-grab active:cursor-grabbing select-none pb-4"
        style={{ scrollbarWidth: 'none' }}
        drag="x"
        dragConstraints={scrollRef}
        dragElastic={0.1}
      >
        {products.map((product, i) => (
          <motion.a
            key={product.name}
            href="/products"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.5 }}
            whileHover={{ y: -4 }}
            className="flex-shrink-0 w-56 bg-white rounded-2xl p-5 shadow-card hover:shadow-card-hover transition-all duration-300 group cursor-pointer"
            onClick={(e) => e.preventDefault()}
          >
            {/* Emoji icon */}
            <div className="w-full h-32 rounded-xl bg-ivory flex items-center justify-center mb-4 text-5xl group-hover:scale-110 transition-transform duration-300">
              {product.emoji}
            </div>

            {/* Badge */}
            {product.badge && (
              <span className="inline-block text-xs font-bold text-secondary bg-secondary/10 px-2 py-0.5 rounded-full mb-2">
                {product.badge}
              </span>
            )}

            {/* Name */}
            <h4 className="font-semibold text-foreground text-sm leading-snug mb-2 line-clamp-2 group-hover:text-primary transition-colors">
              {product.name}
            </h4>

            {/* Dosha */}
            <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full mb-3 ${doshaColors[product.dosha]}`}>
              {product.dosha}
            </span>

            {/* Price */}
            <div className="flex items-center gap-2">
              <span className="font-bold text-primary text-base">
                ₹{product.discountPrice ?? product.price}
              </span>
              {product.discountPrice && (
                <span className="text-muted-foreground text-sm line-through">₹{product.price}</span>
              )}
            </div>

            {/* Add to cart */}
            <button
              className="mt-3 w-full py-2 gradient-primary text-white text-xs font-semibold rounded-lg opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300"
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
            >
              Add to Cart
            </button>
          </motion.a>
        ))}
      </motion.div>
    </section>
  );
}
