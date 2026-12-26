import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { ArrowLeft, CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import { db } from '../lib/firebase';
import { Order } from '../types';
import { formatPrice } from '../lib/currency';
import SEO from '../components/SEO';

export default function OrderConfirmation() {
  const { orderId } = useParams<{ orderId: string }>();
  const [searchParams] = useSearchParams();
  const referenceParam = searchParams.get('reference') || searchParams.get('trxref') || '';
  const statusParam = searchParams.get('status') || '';

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<{
    verified: boolean;
    message?: string;
    channel?: string;
    paidAt?: string;
  } | null>(
    statusParam === 'verified' ? { verified: true, message: 'Payment verified by Paystack.' } : null
  );

  useEffect(() => {
    if (!orderId) {
      setIsLoading(false);
      return;
    }

    getDoc(doc(db, 'orders', orderId))
      .then((snap) => {
        if (snap.exists()) {
          setOrder({ id: snap.id, ...(snap.data() as Omit<Order, 'id'>) });
        }
      })
      .catch((err) => {
        console.error('Error loading order:', err);
      })
      .finally(() => setIsLoading(false));
  }, [orderId]);

  const handleVerifyPayment = async () => {
    const refToVerify = referenceParam || order?.paymentReference;
    if (!refToVerify) return;

    setIsVerifying(true);
    try {
      const res = await fetch('/api/paystack/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: refToVerify,
          orderId,
          expectedAmount: order?.totalAmount,
          currency: order?.currency,
        }),
      });
      const data = await res.json();
      if (data?.verified) {
        setVerifyResult({
          verified: true,
          message: 'Payment confirmed by Paystack.',
          channel: data.channel,
          paidAt: data.paidAt,
        });
      } else {
        setVerifyResult({
          verified: false,
          message: data?.error || data?.message || 'Payment is still awaiting confirmation from Paystack.',
        });
      }
    } catch {
      setVerifyResult({
        verified: false,
        message: 'Unable to verify right now. Please try again shortly.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    if (referenceParam && order && order.status === 'PENDING' && !verifyResult?.verified) {
      handleVerifyPayment();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [referenceParam, order?.id]);

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-8 lg:px-12 py-20 sm:py-32 text-center text-ink-muted">
        Loading order receipt...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-8 lg:px-12 py-20 sm:py-32 text-center">
        <SEO title="Order Receipt | Shop" description="View your order confirmation." />
        <h1 className="font-serif text-4xl text-ink mb-4">Order not found</h1>
        <p className="text-ink-muted mb-8">
          Please check your confirmation link or return to the shop.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 bg-ink text-canvas px-8 py-3.5 rounded-full text-sm font-medium hover:bg-zinc-800 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Shop
        </Link>
      </div>
    );
  }

  const isPaid =
    order.status === 'PAID' ||
    order.status === 'COMPLETED' ||
    order.paymentStatus === 'PAID' ||
    Boolean(verifyResult?.verified);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-8 lg:px-12 pt-6 sm:pt-10 pb-20 sm:pb-28">
      <SEO
        title={`Order Receipt ${order.paymentReference || order.id} | Shop`}
        description="Order confirmation and payment receipt."
      />

      <Link
        to="/shop"
        className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink transition-colors mb-6 sm:mb-8"
      >
        <ArrowLeft size={16} /> Back to Shop
      </Link>

      <div className="bg-surface border border-border-subtle rounded-2xl p-5 sm:p-8 md:p-12 space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-border-subtle pb-6">
          <div className="space-y-2 min-w-0">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-accent">
              {isPaid ? <CheckCircle2 size={16} /> : <Clock size={16} />}
              <span>{isPaid ? 'Payment Confirmed' : 'Pending Payment'}</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-4xl text-ink break-words">
              Thank you, {order.customerName}.
            </h1>
            <p className="text-xs text-ink-muted font-mono tabular-nums break-all">
              Ref: {order.paymentReference || order.id}
            </p>
          </div>

          {!isPaid && (referenceParam || order.paymentReference) && (
            <button
              type="button"
              disabled={isVerifying}
              onClick={handleVerifyPayment}
              className="inline-flex items-center gap-2 border border-ink text-ink px-5 py-2.5 rounded-full text-xs font-medium hover:bg-ink hover:text-canvas transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw size={14} className={isVerifying ? 'animate-spin' : ''} />
              {isVerifying ? 'Verifying...' : 'Verify Payment'}
            </button>
          )}
        </div>

        {verifyResult?.message && (
          <p className={`text-sm ${verifyResult.verified ? 'text-ink' : 'text-ink-muted'}`}>
            {verifyResult.message}
            {verifyResult.channel ? ` (Channel: ${verifyResult.channel})` : ''}
          </p>
        )}

        <div>
          <h2 className="text-xs uppercase tracking-widest font-semibold text-ink-muted mb-4">
            Order Items
          </h2>
          <ul className="divide-y divide-border-subtle">
            {order.items?.map((item, idx) => (
              <li key={idx} className="py-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-serif text-base text-ink">{item.product?.title || 'Item'}</p>
                  <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
                    Qty {item.quantity} · {formatPrice(Number(item.product?.price || 0), order.currency)}
                  </p>
                </div>
                <span className="text-sm font-medium text-ink tabular-nums whitespace-nowrap">
                  {formatPrice(Number(item.product?.price || 0) * item.quantity, order.currency)}
                </span>
              </li>
            ))}
          </ul>

          <div className="border-t border-border-subtle pt-4 mt-2 flex items-baseline justify-between">
            <span className="text-sm font-medium text-ink">Total Amount</span>
            <span className="font-serif text-3xl text-ink tabular-nums">
              {formatPrice(order.totalAmount, order.currency)}
            </span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 border-t border-border-subtle pt-6 text-sm">
          <div>
            <h3 className="text-xs uppercase tracking-widest font-semibold text-ink-muted mb-2">
              Customer
            </h3>
            <p className="text-ink font-medium">{order.customerName}</p>
            <p className="text-ink-muted break-all">{order.customerEmail}</p>
            {order.customerPhone && <p className="text-ink-muted">{order.customerPhone}</p>}
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-widest font-semibold text-ink-muted mb-2">
              Fulfillment
            </h3>
            {order.shippingAddress ? (
              <p className="text-ink-muted">{order.shippingAddress}</p>
            ) : (
              <p className="text-ink-muted">
                Digital delivery details will be sent to {order.customerEmail} once payment is
                confirmed.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
