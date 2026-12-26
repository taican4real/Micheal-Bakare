import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { ArrowLeft, ArrowRight, Check, Minus, Plus, ShieldCheck } from 'lucide-react';
import { db } from '../lib/firebase';
import { Product } from '../types';
import { DEFAULT_SHOP_MAP } from '../data/shopCatalog';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/currency';
import SEO from '../components/SEO';
import ProductArtwork from '../components/ProductArtwork';
import { motion } from 'motion/react';
import { EDITORIAL_EASE } from '../components/ScrollReveal';

export default function ShopProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!id) {
      setIsLoading(false);
      return;
    }

    const fetchProduct = async () => {
      try {
        const snap = await getDoc(doc(db, 'products', id));
        if (snap.exists()) {
          const d = snap.data();
          setProduct({
            id: snap.id,
            title: d.title || 'Untitled Item',
            description: d.description || '',
            price: Number(d.price ?? 0),
            currency: d.currency || 'NGN',
            category: d.category || 'Digital Resources',
            coverImageUrl: d.coverImageUrl || '',
            features: Array.isArray(d.features) ? d.features : [],
            fulfillmentType: d.fulfillmentType || 'digital',
            sku: d.sku || '',
            stock: typeof d.stock === 'number' ? d.stock : undefined,
            previewUrl: d.previewUrl || '',
            downloadUrl: d.downloadUrl || '',
            storagePath: d.storagePath || '',
            status: String(d.status || 'active').toLowerCase() === 'draft' ? 'draft' : 'active',
          });
        } else if (DEFAULT_SHOP_MAP[id]) {
          setProduct(DEFAULT_SHOP_MAP[id]);
        } else {
          setProduct(null);
        }
      } catch {
        setProduct(DEFAULT_SHOP_MAP[id] || null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 animate-pulse">
          <div className="lg:col-span-6 aspect-[4/3] bg-zinc-200 rounded-3xl" />
          <div className="lg:col-span-6 space-y-5">
            <div className="h-4 w-32 bg-zinc-200 rounded" />
            <div className="h-12 w-3/4 bg-zinc-200 rounded" />
            <div className="h-8 w-28 bg-zinc-200 rounded" />
            <div className="h-24 w-full bg-zinc-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-6 sm:px-12 py-32 text-center">
        <h1 className="font-serif text-4xl text-ink mb-4">Item not found</h1>
        <p className="text-ink-muted mb-8">
          This edition may have been moved or is no longer available in the catalog.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 bg-ink text-canvas px-6 py-3 rounded-full text-sm font-medium hover:bg-zinc-800 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Shop
        </Link>
      </div>
    );
  }

  const isOutOfStock =
    product.fulfillmentType === 'physical' &&
    typeof product.stock === 'number' &&
    product.stock <= 0;

  const handleBuyNow = () => {
    addItem(product, quantity);
    navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-6 sm:pt-8 pb-20 sm:pb-28">
      <SEO
        title={`${product.title} | Shop`}
        description={product.description.slice(0, 155)}
        url={`/shop/${product.id}`}
      />

      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink transition-colors mb-7 sm:mb-10"
      >
        <ArrowLeft size={16} /> Back to Shop
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left: Sticky Media */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
          className="lg:col-span-6 lg:sticky lg:top-28"
        >
          <div className="rounded-2xl overflow-hidden border border-border-subtle bg-surface">
            <ProductArtwork
              src={product.coverImageUrl}
              alt={product.title}
              title={product.title}
              category={product.category}
              sku={product.sku}
              className="aspect-[4/3] w-full"
            />
          </div>
        </motion.div>

        {/* Right: Contiguous Purchase Module */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.08, ease: EDITORIAL_EASE }}
          className="lg:col-span-6 space-y-8"
        >
          <div>
            <div className="font-mono text-[11px] uppercase tracking-widest text-accent mb-3 flex flex-wrap items-center gap-2">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="text-ink-muted">
                {product.fulfillmentType === 'physical' ? 'Physical edition' : 'Digital download'}
              </span>
              {product.sku && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-ink-muted tabular-nums">{product.sku}</span>
                </>
              )}
            </div>

            <h1 className="font-serif text-[1.95rem] sm:text-4xl lg:text-5xl text-ink leading-[1.08] mb-5 [text-wrap:balance]">
              {product.title}
            </h1>

            <div className="flex items-baseline gap-4">
              <span className="font-serif text-3xl text-ink tabular-nums">
                {formatPrice(product.price, product.currency)}
              </span>
              <span className="text-xs text-ink-muted">
                {isOutOfStock
                  ? 'Currently out of stock'
                  : product.fulfillmentType === 'physical' && typeof product.stock === 'number'
                    ? `${product.stock} in stock`
                    : 'Available immediately'}
              </span>
            </div>
          </div>

          <p className="text-base text-ink-muted leading-relaxed font-light border-t border-border-subtle pt-6">
            {product.description}
          </p>

          {/* Quantity & Actions */}
          <div className="space-y-4 border-t border-border-subtle pt-6">
            <div className="flex items-center gap-4">
              <span className="text-sm text-ink-muted">Quantity</span>
              <div className="inline-flex items-center border border-border-subtle rounded-full bg-surface">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-11 flex items-center justify-center text-ink-muted hover:text-ink transition-colors"
                >
                  <Minus size={15} />
                </button>
                <span className="w-10 text-center text-sm font-medium text-ink tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  aria-label="Increase quantity"
                  className="w-11 h-11 flex items-center justify-center text-ink-muted hover:text-ink transition-colors"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => addItem(product, quantity)}
                className="flex-1 bg-ink text-canvas py-4 px-8 rounded-full text-sm font-medium hover:bg-zinc-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Add to Bag · {formatPrice(product.price * quantity, product.currency)}
              </button>
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleBuyNow}
                className="inline-flex items-center justify-center gap-2 border border-ink text-ink py-4 px-8 rounded-full text-sm font-medium hover:bg-ink hover:text-canvas transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
              >
                Pay with Paystack <ArrowRight size={15} />
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-ink-muted pt-2">
              <ShieldCheck size={15} className="text-ink flex-shrink-0" />
              <span>Secured by Paystack. Accepts Visa, Mastercard, Verve, Bank Transfer &amp; USSD.</span>
            </div>
          </div>

          {/* Features */}
          {product.features && product.features.length > 0 && (
            <div className="border-t border-border-subtle pt-6">
              <h2 className="text-xs uppercase tracking-widest font-semibold text-ink mb-4">
                What’s Included
              </h2>
              <ul className="space-y-3">
                {product.features.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-ink-muted">
                    <Check size={16} className="text-ink mt-0.5 flex-shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {product.previewUrl && /^https?:\/\//i.test(product.previewUrl) && (
            <div className="border-t border-border-subtle pt-6">
              <a
                href={product.previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-ink underline underline-offset-4 hover:text-ink-muted transition-colors"
              >
                Preview Sample Excerpt <ArrowRight size={14} />
              </a>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
