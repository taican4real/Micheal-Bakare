import { useEffect, useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ArrowLeft, CheckCircle2, ExternalLink, Lock, ShieldCheck, AlertCircle } from 'lucide-react';
import { db } from '../lib/firebase';
import { useCart } from '../context/CartContext';
import { formatPrice, generateAccessKey, generatePaystackReference } from '../lib/currency';
import SEO from '../components/SEO';
import ProductArtwork from '../components/ProductArtwork';

declare global {
  interface Window {
    PaystackPop?: any;
  }
}

function loadPaystackInlineScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.PaystackPop) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[data-paystack-inline="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v2/inline.js';
    script.async = true;
    script.dataset.paystackInline = 'true';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function Checkout() {
  const navigate = useNavigate();
  const { items, subtotal, currency, clearCart, hasPhysicalItems } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');

  const [gatewayState, setGatewayState] = useState<{
    checked: boolean;
    configured: boolean;
    mode: string;
  }>({ checked: false, configured: false, mode: 'unconfigured' });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingOrder, setPendingOrder] = useState<{
    orderId: string;
    reference: string;
    authorizationUrl?: string;
    needsSetup?: boolean;
  } | null>(null);

  useEffect(() => {
    fetch('/api/paystack/config')
      .then((res) => res.json())
      .then((data) => {
        setGatewayState({
          checked: true,
          configured: Boolean(data?.configured),
          mode: data?.mode || 'unconfigured',
        });
      })
      .catch(() => {
        setGatewayState({ checked: true, configured: false, mode: 'unconfigured' });
      });
  }, []);

  if (items.length === 0 && !pendingOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-8 lg:px-12 py-20 sm:py-32 text-center">
        <SEO title="Checkout | Dr. Micheal Adeleke Bakare" description="Complete your Paystack payment." url="/checkout" />
        <h1 className="font-serif text-4xl text-ink mb-4">Your bag is empty</h1>
        <p className="text-ink-muted mb-8">
          Select one or more editions from the shop before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 bg-ink text-canvas px-8 py-3.5 rounded-full text-sm font-medium hover:bg-zinc-800 transition-colors"
        >
          <ArrowLeft size={16} /> Browse Shop
        </Link>
      </div>
    );
  }

  const verifyAndRedirect = async (orderId: string, reference: string, accessKey: string) => {
    try {
      const verifyRes = await fetch('/api/paystack/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference,
          orderId,
          expectedAmount: subtotal,
          currency,
        }),
      });
      const verifyData = await verifyRes.json();
      if (verifyData?.verified) {
        clearCart();
        navigate(`/shop/order/${orderId}?reference=${encodeURIComponent(reference)}&key=${encodeURIComponent(accessKey)}&status=verified`);
        return;
      }
      navigate(`/shop/order/${orderId}?reference=${encodeURIComponent(reference)}&key=${encodeURIComponent(accessKey)}&status=pending`);
    } catch {
      navigate(`/shop/order/${orderId}?reference=${encodeURIComponent(reference)}&key=${encodeURIComponent(accessKey)}&status=pending`);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = customerName.trim();
    const trimmedEmail = customerEmail.trim();
    const trimmedPhone = customerPhone.trim();
    const trimmedAddress = shippingAddress.trim();

    if (!trimmedName || !trimmedEmail) {
      setError('Please enter your full name and email address.');
      return;
    }
    if (hasPhysicalItems && (!trimmedPhone || !trimmedAddress)) {
      setError('Please enter your phone number and delivery address for physical items.');
      return;
    }

    setIsSubmitting(true);

    const reference = generatePaystackReference();
    const accessKey = generateAccessKey();
    const orderId = `ord_${Date.now()}_${accessKey.slice(0, 8)}`;

    const sanitizedItems = items.map((entry) => ({
      quantity: entry.quantity,
      product: {
        id: entry.product.id || '',
        title: (entry.product.title || '').slice(0, 300),
        price: Number(entry.product.price || 0),
        currency: entry.product.currency || currency,
        category: (entry.product.category || '').slice(0, 120),
        fulfillmentType: entry.product.fulfillmentType || 'digital',
        sku: (entry.product.sku || '').slice(0, 64),
        coverImageUrl: (entry.product.coverImageUrl || '').slice(0, 1000),
      },
    }));

    const orderPayload: Record<string, any> = {
      customerName: trimmedName.slice(0, 150),
      customerEmail: trimmedEmail.slice(0, 150),
      items: sanitizedItems,
      totalAmount: Number(subtotal),
      currency: (currency || 'NGN').toUpperCase(),
      status: 'PENDING',
      paymentProvider: 'paystack',
      paymentReference: reference,
      paymentStatus: 'UNPAID',
      accessKey,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (trimmedPhone) orderPayload.customerPhone = trimmedPhone.slice(0, 40);
    if (trimmedAddress) orderPayload.shippingAddress = trimmedAddress.slice(0, 500);

    try {
      await setDoc(doc(db, 'orders', orderId), orderPayload);
    } catch (err: any) {
      console.error('Failed to record order:', err);
      setError('Could not save your order. Please verify your details and try again.');
      setIsSubmitting(false);
      return;
    }

    // Initialize Paystack transaction on the server
    try {
      const callbackUrl = `${window.location.origin}/shop/order/${orderId}?key=${encodeURIComponent(accessKey)}`;
      const initRes = await fetch('/api/paystack/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          email: trimmedEmail,
          amount: Number(subtotal),
          currency: (currency || 'NGN').toUpperCase(),
          reference,
          callbackUrl,
          metadata: {
            orderId,
            customerName: trimmedName,
            customerPhone: trimmedPhone,
            itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
          },
        }),
      });

      const initData = await initRes.json();

      if (!initRes.ok || !initData?.configured) {
        setPendingOrder({
          orderId,
          reference,
          needsSetup: true,
        });
        setIsSubmitting(false);
        return;
      }

      const accessCode = initData.accessCode;
      const authorizationUrl =
        typeof initData.authorizationUrl === 'string' && /^https:\/\//i.test(initData.authorizationUrl)
          ? initData.authorizationUrl
          : undefined;

      setPendingOrder({
        orderId,
        reference: initData.reference || reference,
        authorizationUrl,
      });

      const loaded = await loadPaystackInlineScript();
      if (loaded && window.PaystackPop && accessCode) {
        const popup = new window.PaystackPop();
        popup.resumeTransaction(accessCode, {
          onSuccess: (transaction: { reference?: string }) => {
            verifyAndRedirect(orderId, transaction?.reference || reference, accessKey);
          },
          onCancel: () => {
            setIsSubmitting(false);
            setError('Payment window closed before completion. You can resume payment below.');
          },
          onError: () => {
            setIsSubmitting(false);
            setError('Paystack popup could not complete. Use the direct Paystack checkout link below.');
          },
        });
        return;
      }

      setIsSubmitting(false);
    } catch (err) {
      console.error('Paystack initialization error:', err);
      setPendingOrder({ orderId, reference, needsSetup: true });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 pt-6 sm:pt-8 pb-20 sm:pb-28">
      <SEO title="Checkout | Dr. Micheal Adeleke Bakare" description="Complete your order with Paystack." url="/checkout" />

      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink transition-colors mb-6 sm:mb-8"
      >
        <ArrowLeft size={16} /> Return to Shop
      </Link>

      <div className="mb-8 sm:mb-10 border-b border-border-subtle pb-5 sm:pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent mb-2">
          Paystack Gateway
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl text-ink mb-2">Checkout</h1>
        <p className="text-ink-muted text-sm font-light">
          Enter your details below to complete payment securely through Paystack.
        </p>
      </div>

      {gatewayState.checked && !gatewayState.configured && !pendingOrder && (
        <div className="mb-8 p-5 rounded-2xl bg-surface border border-border-subtle flex items-start gap-3">
          <AlertCircle size={18} className="text-ink mt-0.5 flex-shrink-0" />
          <div className="text-sm text-ink-muted leading-relaxed">
            <span className="text-ink font-medium">Paystack live key pending configuration.</span>{' '}
            Your order will still be recorded in the Admin Orders console with a unique Paystack
            reference so it can be completed once <code className="font-mono text-xs text-ink">PAYSTACK_SECRET_KEY</code> is added in Settings → Secrets.
          </div>
        </div>
      )}

      {pendingOrder?.needsSetup ? (
        <div className="max-w-2xl bg-surface border border-border-subtle rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-10 space-y-6">
          <div className="flex items-center gap-3 text-ink">
            <CheckCircle2 size={24} className="shrink-0" />
            <h2 className="font-serif text-xl sm:text-2xl">Order saved — awaiting Paystack setup</h2>
          </div>
          <p className="text-sm text-ink-muted leading-relaxed">
            Your order has been securely recorded as <span className="font-medium text-ink">Pending Payment</span>{' '}
            with reference <span className="font-mono text-ink tabular-nums break-all">{pendingOrder.reference}</span>.
            To collect instant card, bank transfer, or USSD payments, add your{' '}
            <code className="font-mono text-xs text-ink">PAYSTACK_SECRET_KEY</code> in AI Studio{' '}
            <span className="font-medium text-ink">Settings → Secrets</span> and restart the server.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to={`/shop/order/${pendingOrder.orderId}?reference=${encodeURIComponent(pendingOrder.reference)}`}
              onClick={() => clearCart()}
              className="inline-flex items-center gap-2 bg-ink text-canvas px-7 py-3.5 rounded-full text-sm font-medium hover:bg-zinc-800 transition-colors"
            >
              View Order Receipt
            </Link>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 border border-border-subtle text-ink px-7 py-3.5 rounded-full text-sm font-medium hover:border-ink transition-colors"
            >
              Continue Browsing
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Customer & Shipping Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 bg-surface border border-border-subtle rounded-2xl sm:rounded-3xl p-5 sm:p-8 md:p-10 space-y-6">
            <h2 className="font-serif text-2xl text-ink border-b border-border-subtle pb-4">
              Buyer Details
            </h2>

            {error && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="sm:col-span-2">
                <label htmlFor="checkout-name" className="block text-sm font-medium text-ink mb-2">
                  Full Name *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  maxLength={150}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Adaeze Okafor"
                  className="w-full px-4 py-3 bg-canvas border border-border-subtle rounded-xl text-sm text-ink focus:outline-none focus:ring-2 focus:ring-ink"
                />
              </div>

              <div>
                <label htmlFor="checkout-email" className="block text-sm font-medium text-ink mb-2">
                  Email Address *
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  maxLength={150}
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 bg-canvas border border-border-subtle rounded-xl text-sm text-ink focus:outline-none focus:ring-2 focus:ring-ink"
                />
                <p className="text-xs text-ink-muted mt-1.5">
                  Paystack receipt and order confirmation will be sent here.
                </p>
              </div>

              <div>
                <label htmlFor="checkout-phone" className="block text-sm font-medium text-ink mb-2">
                  Phone Number {hasPhysicalItems ? '*' : '(optional)'}
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required={hasPhysicalItems}
                  maxLength={40}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+234 800 000 0000"
                  className="w-full px-4 py-3 bg-canvas border border-border-subtle rounded-xl text-sm text-ink focus:outline-none focus:ring-2 focus:ring-ink"
                />
              </div>

              {hasPhysicalItems && (
                <div className="sm:col-span-2">
                  <label htmlFor="checkout-address" className="block text-sm font-medium text-ink mb-2">
                    Delivery Address *
                  </label>
                  <textarea
                    id="checkout-address"
                    required
                    maxLength={500}
                    rows={3}
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Street address, city, state"
                    className="w-full px-4 py-3 bg-canvas border border-border-subtle rounded-xl text-sm text-ink focus:outline-none focus:ring-2 focus:ring-ink"
                  />
                </div>
              )}
            </div>

            <div className="border-t border-border-subtle pt-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-ink flex items-center gap-2">
                  <Lock size={15} /> Payment Method
                </span>
                <span className="text-ink-muted">Paystack Gateway</span>
              </div>
              <p className="text-xs text-ink-muted leading-relaxed">
                Supports Debit/Credit Cards (Visa, Mastercard, Verve), Nigerian Bank Transfers,
                USSD, and Mobile Money processed securely on Paystack.
              </p>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-ink text-canvas py-4 px-8 rounded-full text-sm font-medium hover:bg-zinc-800 transition-colors disabled:opacity-50"
              >
                {isSubmitting
                  ? 'Connecting to Paystack...'
                  : `Pay ${formatPrice(subtotal, currency)} with Paystack`}
              </button>

              {pendingOrder?.authorizationUrl && (
                <div className="p-4 rounded-xl bg-canvas border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-xs text-ink-muted">
                    Prefer the hosted Paystack checkout page?
                  </span>
                  <a
                    href={pendingOrder.authorizationUrl}
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-ink underline underline-offset-4 whitespace-nowrap"
                  >
                    Open Paystack Checkout <ExternalLink size={13} />
                  </a>
                </div>
              )}
            </div>
          </form>

          {/* Order Summary */}
          <aside className="lg:col-span-5 bg-surface border border-border-subtle rounded-2xl sm:rounded-3xl p-5 sm:p-8 space-y-6 lg:sticky lg:top-28">
            <h2 className="font-serif text-2xl text-ink border-b border-border-subtle pb-4">
              Order Summary
            </h2>

            <ul className="divide-y divide-border-subtle">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="py-4 first:pt-0 flex items-center gap-4">
                  <div className="w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden border border-border-subtle">
                    <ProductArtwork
                      src={product.coverImageUrl}
                      alt={product.title}
                      title={product.title}
                      category={product.category}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-sm text-ink leading-snug line-clamp-2">
                      {product.title}
                    </p>
                    <p className="text-xs text-ink-muted mt-1 tabular-nums">
                      Qty {quantity} · {formatPrice(product.price, product.currency)}
                    </p>
                  </div>
                  <span className="text-sm font-medium text-ink tabular-nums whitespace-nowrap">
                    {formatPrice(product.price * quantity, product.currency)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="border-t border-border-subtle pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-ink-muted">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatPrice(subtotal, currency)}</span>
              </div>
              <div className="flex justify-between text-ink-muted">
                <span>Delivery</span>
                <span>{hasPhysicalItems ? 'Confirmed upon dispatch' : 'Digital (Free)'}</span>
              </div>
              <div className="flex justify-between items-baseline pt-4 border-t border-border-subtle">
                <span className="font-medium text-ink">Total</span>
                <span className="font-serif text-3xl text-ink tabular-nums">
                  {formatPrice(subtotal, currency)}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-xs text-ink-muted pt-2">
              <ShieldCheck size={15} className="text-ink mt-0.5 flex-shrink-0" />
              <span>
                Your card details never touch this website. All transactions are verified directly
                with Paystack.
              </span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
