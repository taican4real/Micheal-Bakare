import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, onSnapshot, query, limit } from 'firebase/firestore';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Plus, Search, ShoppingBag, X } from 'lucide-react';
import { db } from '../lib/firebase';
import { Product } from '../types';
import { DEFAULT_SHOP_ITEMS, SHOP_HERO_IMAGE } from '../data/shopCatalog';
import { useCart } from '../context/CartContext';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { formatPrice } from '../lib/currency';
import SEO from '../components/SEO';
import ProductArtwork from '../components/ProductArtwork';
import ResponsiveImage from '../components/ResponsiveImage';
import { RuleDraw, EDITORIAL_EASE } from '../components/ScrollReveal';

export default function Shop() {
  const { addItem, itemCount, subtotal, currency, openDrawer } = useCart();
  const { currentTrack } = useAudioPlayer();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'products'), limit(100));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const liveItems = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: data.title || 'Untitled Item',
              description: data.description || '',
              price: Number(data.price ?? 0),
              currency: data.currency || 'NGN',
              category: data.category || 'Digital Resources',
              coverImageUrl: data.coverImageUrl || '',
              features: Array.isArray(data.features) ? data.features : [],
              fulfillmentType: data.fulfillmentType || 'digital',
              sku: data.sku || '',
              stock: typeof data.stock === 'number' ? data.stock : undefined,
              previewUrl: data.previewUrl || '',
              downloadUrl: data.downloadUrl || '',
              storagePath: data.storagePath || '',
              status: String(data.status || 'active').toLowerCase() === 'draft' ? 'draft' : 'active',
            } as Product;
          })
          .filter((item) => item.status === 'active');

        setProducts(liveItems.length > 0 ? liveItems : DEFAULT_SHOP_ITEMS);
        setIsLoading(false);
      },
      (error) => {
        console.error('Error fetching shop catalog:', error);
        setProducts(DEFAULT_SHOP_ITEMS);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: products.length };
    products.forEach((p) => {
      const cat = p.category || 'Digital Resources';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [products]);

  const categories = useMemo(() => {
    const unique = new Set<string>(products.map((p) => p.category).filter(Boolean));
    return ['All', ...Array.from(unique)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const hasActiveFilters = selectedCategory !== 'All' || searchQuery.trim().length > 0;

  const handleAddToBag = (product: Product) => {
    addItem(product, 1);
    if (product.id) {
      setJustAddedId(product.id);
      window.setTimeout(() => {
        setJustAddedId((current) => (current === product.id ? null : current));
      }, 1400);
    }
  };

  const resetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
  };

  return (
    <div className="w-full pb-28 sm:pb-28">
      <SEO
        title="Shop & Editions | Dr. Micheal Adeleke Bakare"
        description="Browse engraved choral scores, Yorùbá liturgical folios, music education workbooks, and collector audio recordings by Dr. Micheal Adeleke Bakare. Secure checkout via Paystack."
        url="/shop"
      />

      {/* Editorial Storefront Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-6 pb-6 sm:pt-12 sm:pb-14 md:pt-16 md:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-14 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
            className="lg:col-span-6 flex flex-col justify-between py-1 sm:py-2"
          >
            <div>
              <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-accent mb-3 sm:mb-5">
                Editions &amp; Resources
              </p>
              <h1 className="font-serif text-[2.1rem] sm:text-5xl lg:text-6xl leading-[1.06] tracking-tight text-ink mb-4 sm:mb-6 [text-wrap:balance]">
                Scores, monographs &amp; choral editions.
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-ink-muted font-light leading-relaxed max-w-xl">
                Curated sheet music, classroom pedagogy workbooks, and collector audio releases from
                the desk of Dr. Micheal Adeleke Bakare. Instant Paystack checkout for digital and
                print editions.
              </p>
            </div>

            <div className="mt-6 sm:mt-10 pt-5 sm:pt-6 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3 sm:gap-4">
              <div className="text-[11px] sm:text-xs font-mono text-ink-muted leading-snug">
                <span>Paystack Verified</span>
                <span aria-hidden="true"> · </span>
                <span>Cards, Transfer &amp; USSD</span>
              </div>
              <button
                type="button"
                onClick={openDrawer}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-ink bg-surface border border-border-subtle hover:border-ink px-4 py-2.5 sm:py-2 rounded-full transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
              >
                <ShoppingBag size={15} />
                <span>
                  View Bag (<span className="tabular-nums">{itemCount}</span>)
                </span>
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.12, ease: EDITORIAL_EASE }}
            className="lg:col-span-6"
          >
            <div className="aspect-[16/9] sm:aspect-[16/10] lg:aspect-auto lg:h-full min-h-[185px] sm:min-h-[260px] lg:min-h-[280px] rounded-2xl overflow-hidden bg-zinc-100 border border-border-subtle">
              <ResponsiveImage
                src={SHOP_HERO_IMAGE}
                alt="Curated choral manuscript folio tied in linen ribbon"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
                forceEager={true}
              />
            </div>
          </motion.div>
        </div>
        <RuleDraw className="mt-8 sm:mt-14" />
      </section>

      {/* Search Bar (Mobile-first 16px input avoids iOS auto-zoom) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pb-2 md:hidden">
        <div className="relative w-full">
          <Search
            size={16}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search scores, guides..."
            aria-label="Search shop catalog"
            className="w-full pl-11 pr-10 py-3 bg-surface border border-border-subtle rounded-full text-base text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-ink"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full text-ink-muted hover:text-ink hover:bg-canvas transition-colors"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Sticky Category Strip (Mobile) + Combined Desktop Toolbar */}
      <section className="sticky top-20 z-20 bg-canvas/95 backdrop-blur-md md:static md:bg-transparent md:backdrop-blur-none mb-6 sm:mb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6 border-b border-border-subtle">
            <div className="relative flex-1 min-w-0">
              <div
                role="tablist"
                aria-label="Filter catalog by category"
                className="flex items-center gap-5 sm:gap-6 overflow-x-auto scrollbar-none snap-x -mx-4 px-4 sm:mx-0 sm:px-0 pr-10 sm:pr-0"
              >
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  const count = categoryCounts[cat] ?? 0;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat)}
                      className={`relative snap-start min-h-[46px] py-3 text-xs uppercase tracking-widest transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                        active
                          ? 'text-ink font-semibold'
                          : 'text-ink-muted hover:text-ink font-medium'
                      }`}
                    >
                      <span>{cat}</span>
                      <span className="font-mono text-[10px] opacity-60 tabular-nums">{count}</span>
                      {active && (
                        <motion.div
                          layoutId="shop-tab-underline"
                          className="absolute bottom-0 left-0 right-0 h-[2px] bg-ink"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              {/* Subtle scroll affordance on mobile right edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 bottom-px w-8 bg-gradient-to-l from-canvas to-transparent sm:hidden"
              />
            </div>

            <div className="hidden md:block relative w-72 flex-shrink-0 py-2.5">
              <Search
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search scores, guides..."
                aria-label="Search shop catalog"
                className="w-full pl-11 pr-10 py-2.5 bg-surface border border-border-subtle rounded-full text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-ink"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full text-ink-muted hover:text-ink hover:bg-canvas transition-colors"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Active Result Summary */}
      {!isLoading && (
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 mb-5 sm:mb-7 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          <p className="font-mono uppercase tracking-wider tabular-nums">
            Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'edition' : 'editions'}
            {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="font-medium text-ink underline underline-offset-4 hover:text-ink-muted transition-colors py-1"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Product Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-8 sm:gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="space-y-3.5 animate-pulse">
                <div className="aspect-[16/10] sm:aspect-[4/3] bg-zinc-200 rounded-2xl" />
                <div className="h-3 w-24 bg-zinc-200 rounded" />
                <div className="h-6 w-3/4 bg-zinc-200 rounded" />
                <div className="h-4 w-20 bg-zinc-200 rounded" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 sm:py-24 px-4 text-center border border-dashed border-border-subtle rounded-2xl sm:rounded-3xl">
            <p className="font-serif text-xl sm:text-2xl text-ink mb-2">No matching editions found</p>
            <p className="text-sm text-ink-muted mb-6">
              Try a different category or clear your search term.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center justify-center min-h-[42px] px-6 py-2.5 rounded-full bg-ink text-canvas text-xs font-medium hover:bg-zinc-800 transition-colors"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-8 sm:gap-x-6 lg:gap-x-8 sm:gap-y-12">
            {filteredProducts.map((product, index) => {
              const isOutOfStock =
                product.fulfillmentType === 'physical' &&
                typeof product.stock === 'number' &&
                product.stock <= 0;
              const isJustAdded = Boolean(product.id && justAddedId === product.id);

              return (
                <motion.article
                  key={product.id || index}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.25) }}
                  className="group flex flex-col h-full pb-8 border-b border-border-subtle/70 last:border-b-0 sm:pb-0 sm:border-b-0"
                >
                  <Link
                    to={`/shop/${product.id}`}
                    className="block rounded-2xl overflow-hidden border border-border-subtle mb-3.5 sm:mb-5 bg-surface transition-transform duration-300 group-hover:-translate-y-0.5"
                  >
                    <ProductArtwork
                      src={product.coverImageUrl}
                      alt={product.title}
                      title={product.title}
                      category={product.category}
                      sku={product.sku}
                      className="aspect-[16/10] sm:aspect-[4/3] w-full"
                      imageClassName="group-hover:scale-105"
                    />
                  </Link>

                  <div className="flex flex-col flex-1">
                    <div className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-ink-muted mb-1.5 sm:mb-2 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span>{product.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {product.fulfillmentType === 'physical' ? 'Print' : 'Digital'}
                      </span>
                      {isOutOfStock && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-red-700 font-medium">Out of stock</span>
                        </>
                      )}
                    </div>

                    <Link to={`/shop/${product.id}`} className="block mb-2 sm:mb-3">
                      <h2 className="font-serif text-xl text-ink leading-snug group-hover:text-ink-muted transition-colors">
                        {product.title}
                      </h2>
                    </Link>

                    <p className="text-sm text-ink-muted font-light line-clamp-2 mb-4 sm:mb-6">
                      {product.description}
                    </p>

                    <div className="mt-auto pt-3.5 sm:pt-4 border-t border-border-subtle/80 sm:border-border-subtle flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
                      <span className="font-serif sm:font-sans text-lg sm:text-base font-medium text-ink tabular-nums">
                        {formatPrice(product.price, product.currency)}
                      </span>

                      <div className="flex items-center gap-3 ml-auto">
                        <Link
                          to={`/shop/${product.id}`}
                          className="text-xs font-medium text-ink-muted hover:text-ink transition-colors inline-flex items-center gap-1 whitespace-nowrap min-h-[40px] px-1"
                        >
                          Details <ArrowRight size={13} />
                        </Link>
                        <button
                          type="button"
                          disabled={isOutOfStock}
                          onClick={() => handleAddToBag(product)}
                          className="inline-flex items-center justify-center gap-1.5 bg-ink text-canvas px-4.5 py-2.5 sm:px-4 sm:py-2 min-h-[42px] sm:min-h-0 rounded-full text-xs font-medium hover:bg-zinc-800 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                        >
                          {isJustAdded ? (
                            <>
                              <Check size={14} /> Added
                            </>
                          ) : (
                            <>
                              <Plus size={14} /> Add to Bag
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* Mobile Floating Bag Bar (sits cleanly left of Inquiry widget; hides if audio player is open) */}
      <AnimatePresence>
        {itemCount > 0 && !currentTrack && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className="fixed bottom-4 left-4 right-[72px] z-30 sm:hidden"
          >
            <button
              type="button"
              onClick={openDrawer}
              className="w-full flex items-center justify-between gap-3 bg-ink text-canvas px-4 py-3 rounded-full shadow-xl active:scale-[0.99] transition-transform"
            >
              <span className="inline-flex items-center gap-2 text-xs font-medium whitespace-nowrap">
                <ShoppingBag size={15} />
                <span>
                  {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums whitespace-nowrap">
                <span>{formatPrice(subtotal, currency)}</span>
                <ArrowRight size={14} />
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
