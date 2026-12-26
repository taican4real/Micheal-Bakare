import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/currency';
import ProductArtwork from './ProductArtwork';

export default function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    currency,
    isDrawerOpen,
    lastAddedTitle,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-0 right-0 z-50 h-[100dvh] w-full max-w-md bg-canvas border-l border-border-subtle flex flex-col shadow-2xl"
          >
            <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-border-subtle flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShoppingBag size={18} className="text-ink" />
                <h2 className="font-serif text-xl text-ink">
                  Your Bag <span className="text-ink-muted font-sans text-sm tabular-nums">({itemCount})</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close bag"
                className="p-2 -mr-2 text-ink-muted hover:text-ink transition-colors rounded-full hover:bg-zinc-100"
              >
                <X size={20} />
              </button>
            </div>

            {lastAddedTitle && (
              <div className="px-4 sm:px-6 py-3 bg-ink text-canvas text-xs flex items-center justify-between">
                <span className="truncate pr-3">Added: {lastAddedTitle}</span>
                <span className="text-zinc-400 whitespace-nowrap">In bag</span>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 sm:py-6">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag size={36} strokeWidth={1.25} className="text-ink-muted mb-4" />
                  <p className="font-serif text-2xl text-ink mb-2">Your bag is empty</p>
                  <p className="text-sm text-ink-muted mb-8 max-w-xs">
                    Browse choral scores, monographs, pedagogy workbooks, and collector recordings.
                  </p>
                  <Link
                    to="/shop"
                    onClick={closeDrawer}
                    className="inline-flex items-center gap-2 bg-ink text-canvas px-6 py-3 rounded-full text-sm font-medium hover:bg-zinc-800 transition-colors"
                  >
                    Explore Shop <ArrowRight size={15} />
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-border-subtle">
                  {items.map(({ product, quantity }) => (
                    <li key={product.id} className="py-5 first:pt-0 flex gap-4">
                      <Link
                        to={`/shop/${product.id}`}
                        onClick={closeDrawer}
                        className="w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden border border-border-subtle"
                      >
                        <ProductArtwork
                          src={product.coverImageUrl}
                          alt={product.title}
                          title={product.title}
                          category={product.category}
                          className="w-full h-full"
                        />
                      </Link>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/shop/${product.id}`}
                              onClick={closeDrawer}
                              className="font-serif text-base text-ink leading-snug hover:underline line-clamp-2"
                            >
                              {product.title}
                            </Link>
                            <button
                              type="button"
                              onClick={() => product.id && removeItem(product.id)}
                              aria-label={`Remove ${product.title}`}
                              className="p-1 text-ink-muted hover:text-red-600 transition-colors flex-shrink-0"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                          <p className="text-xs text-ink-muted mt-1">
                            {product.category}
                            <span aria-hidden="true"> · </span>
                            {product.fulfillmentType === 'physical' ? 'Physical edition' : 'Digital download'}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-border-subtle rounded-full bg-surface">
                            <button
                              type="button"
                              onClick={() => product.id && updateQuantity(product.id, quantity - 1)}
                              aria-label="Decrease quantity"
                              className="w-9 h-9 flex items-center justify-center text-ink-muted hover:text-ink transition-colors"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-8 text-center text-xs font-medium text-ink tabular-nums">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => product.id && updateQuantity(product.id, quantity + 1)}
                              aria-label="Increase quantity"
                              className="w-9 h-9 flex items-center justify-center text-ink-muted hover:text-ink transition-colors"
                            >
                              <Plus size={14} />
                            </button>
                          </div>

                          <span className="text-sm font-medium text-ink tabular-nums">
                            {formatPrice(Number(product.price) * quantity, product.currency)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-border-subtle px-4 sm:px-6 py-5 sm:py-6 bg-surface space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-ink-muted">Subtotal</span>
                  <span className="font-serif text-2xl text-ink tabular-nums">
                    {formatPrice(subtotal, currency)}
                  </span>
                </div>
                <p className="text-xs text-ink-muted">
                  Payments are processed securely via Paystack (Card, Bank Transfer, USSD).
                </p>
                <div className="flex flex-col gap-2">
                  <Link
                    to="/checkout"
                    onClick={closeDrawer}
                    className="w-full inline-flex items-center justify-center gap-2 bg-ink text-canvas py-3.5 rounded-full text-sm font-medium hover:bg-zinc-800 transition-colors"
                  >
                    Proceed to Checkout <ArrowRight size={16} />
                  </Link>
                  <button
                    type="button"
                    onClick={closeDrawer}
                    className="w-full py-2.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors"
                  >
                    Continue Browsing
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
