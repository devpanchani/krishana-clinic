'use client';

import { motion } from 'framer-motion';
import { useCartStore } from '@/store/useCartStore';

const doshaColors: Record<string, string> = {
  VATA: 'bg-blue-100 text-blue-700',
  PITTA: 'bg-orange-100 text-orange-700',
  KAPHA: 'bg-green-100 text-green-700',
  TRIDOSHIC: 'bg-purple-100 text-purple-700',
  UNKNOWN: 'bg-gray-100 text-gray-600',
};

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number | string;
  discountPrice?: number | string | null;
  imageUrls: string[];
  category: string;
  doshaType: string;
  inventoryCount: number;
}

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { addItem } = useCartStore();

  const price = Number(product.price);
  const discountPrice = product.discountPrice ? Number(product.discountPrice) : null;
  const discount = discountPrice ? Math.round(((price - discountPrice) / price) * 100) : null;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      id: product.id,
      name: product.name,
      slug: product.slug,
      price,
      discountPrice,
      imageUrl: product.imageUrls[0] ?? '',
      doshaType: product.doshaType,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      className="group bg-white rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1 flex flex-col"
    >
      {/* Image */}
      <a href={`/products/${product.slug}`} className="block relative overflow-hidden aspect-square bg-ivory">
        {product.imageUrls[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrls[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl">🌿</div>
        )}
        {/* Discount badge */}
        {discount && (
          <span className="absolute top-3 left-3 bg-terracotta text-white text-xs font-bold px-2.5 py-1 rounded-full">
            {discount}% OFF
          </span>
        )}
        {/* Out of stock overlay */}
        {product.inventoryCount === 0 && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="bg-white text-foreground text-xs font-bold px-3 py-1 rounded-full">Out of Stock</span>
          </div>
        )}
      </a>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        {/* Category & Dosha */}
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className="text-xs text-muted-foreground">{product.category}</span>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${doshaColors[product.doshaType] ?? doshaColors.UNKNOWN}`}>
            {product.doshaType}
          </span>
        </div>

        {/* Name */}
        <a href={`/products/${product.slug}`} className="block mb-2 flex-1">
          <h3 className="font-semibold text-foreground text-sm leading-snug line-clamp-2 hover:text-primary transition-colors">
            {product.name}
          </h3>
        </a>

        {/* Price row */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-primary font-bold text-base">
            ₹{discountPrice ?? price}
          </span>
          {discountPrice && (
            <span className="text-muted-foreground text-sm line-through">₹{price}</span>
          )}
        </div>

        {/* Add to cart */}
        <button
          id={`add-to-cart-${product.id}`}
          onClick={handleAddToCart}
          disabled={product.inventoryCount === 0}
          className="w-full py-2.5 gradient-primary text-white text-sm font-semibold rounded-xl hover:opacity-90 active:scale-[0.97] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {product.inventoryCount === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </motion.div>
  );
}
