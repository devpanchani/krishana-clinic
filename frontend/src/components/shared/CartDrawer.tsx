'use client';

import { useCartStore } from '@/store/useCartStore';
import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, totalItems, totalPrice } = useCartStore();

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-sm bg-white shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <h2 className="font-heading font-bold text-foreground text-lg">Cart</h2>
                {totalItems() > 0 && (
                  <span className="w-5 h-5 rounded-full gradient-primary text-white text-xs flex items-center justify-center font-bold">
                    {totalItems()}
                  </span>
                )}
              </div>
              <button
                id="close-cart-btn"
                onClick={closeCart}
                className="p-2 rounded-lg hover:bg-ivory transition-colors text-muted-foreground hover:text-foreground"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <div className="text-6xl mb-4">🛒</div>
                  <h3 className="font-heading text-lg text-foreground font-semibold mb-2">Your cart is empty</h3>
                  <p className="text-muted-foreground text-sm mb-6">Browse our Ayurvedic products</p>
                  <Link
                    href="/products"
                    onClick={closeCart}
                    className="px-6 py-2.5 gradient-primary text-white font-semibold rounded-xl text-sm hover:opacity-90 transition-all"
                  >
                    Shop Now
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex gap-4 py-3 border-b border-border last:border-0">
                    {/* Image */}
                    <div className="w-16 h-16 rounded-xl bg-ivory overflow-hidden flex-shrink-0">
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">🌿</div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground text-sm line-clamp-2 mb-1">{item.name}</p>
                      <p className="text-primary font-bold text-sm">
                        ₹{item.discountPrice ?? item.price}
                        {item.discountPrice && (
                          <span className="text-muted-foreground font-normal line-through ml-2 text-xs">₹{item.price}</span>
                        )}
                      </p>

                      {/* Qty controls */}
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:bg-ivory text-sm font-bold transition-colors"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-sm font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-7 h-7 rounded-full border border-border flex items-center justify-center hover:bg-ivory text-sm font-bold transition-colors"
                        >
                          +
                        </button>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="ml-2 text-destructive hover:bg-destructive/10 p-1 rounded transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    {/* Line total */}
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-foreground text-sm">
                        ₹{((item.discountPrice ?? item.price) * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-border space-y-4 bg-ivory">
                {/* Total */}
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground">Total</span>
                  <span className="font-heading font-bold text-primary text-xl">
                    ₹{totalPrice().toFixed(2)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">Shipping calculated at checkout</p>

                {/* CTA */}
                <Link
                  href="/checkout"
                  id="go-to-checkout-btn"
                  onClick={closeCart}
                  className="block w-full py-3.5 gradient-primary text-white text-center font-bold rounded-xl hover:opacity-90 active:scale-[0.98] transition-all"
                >
                  Proceed to Checkout
                </Link>
                <button
                  onClick={closeCart}
                  className="block w-full py-2.5 text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Continue Shopping
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
