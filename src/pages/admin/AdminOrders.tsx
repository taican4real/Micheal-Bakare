import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { RefreshCw, Search, Trash2, X } from 'lucide-react';
import { deleteDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { Order, OrderStatus } from '../../types';
import { formatPrice } from '../../lib/currency';

const ORDER_STATUSES: OrderStatus[] = ['PENDING', 'PAID', 'COMPLETED', 'CANCELLED'];

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'orders'), limit(150));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Order, 'id'>),
        }));
        list.sort((a, b) => {
          const tA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
          const tB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
          return tB - tA;
        });
        setOrders(list);
        setSelectedOrder((prev) =>
          prev?.id ? list.find((item) => item.id === prev.id) || null : null
        );
        setIsLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const paidOrders = orders.filter((o) => o.status === 'PAID' || o.status === 'COMPLETED');
    const pendingOrders = orders.filter((o) => o.status === 'PENDING').length;
    const ngnRevenue = paidOrders
      .filter((o) => (o.currency || 'NGN').toUpperCase() === 'NGN')
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    return { totalOrders, paidCount: paidOrders.length, pendingOrders, ngnRevenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesStatus = statusFilter === 'ALL' || o.status === statusFilter;
      const matchesSearch =
        !q ||
        (o.customerName || '').toLowerCase().includes(q) ||
        (o.customerEmail || '').toLowerCase().includes(q) ||
        (o.paymentReference || '').toLowerCase().includes(q) ||
        (o.id || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, searchTerm]);

  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    if (!order.id) return;
    try {
      const paymentStatus =
        nextStatus === 'PAID' || nextStatus === 'COMPLETED'
          ? 'PAID'
          : nextStatus === 'CANCELLED'
            ? order.paymentStatus === 'PAID'
              ? 'REFUNDED'
              : 'FAILED'
            : 'UNPAID';

      await updateDoc(doc(db, 'orders', order.id), {
        status: nextStatus,
        paymentStatus,
        updatedAt: serverTimestamp(),
      });
      setFeedback(`Order ${order.paymentReference || order.id} updated to ${nextStatus}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const handleVerifyPaystack = async (order: Order) => {
    if (!order.id || !order.paymentReference) return;
    setVerifyingId(order.id);
    setFeedback(null);
    try {
      const res = await fetch('/api/paystack/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: order.paymentReference,
          orderId: order.id,
          expectedAmount: order.totalAmount,
          currency: order.currency,
        }),
      });
      const data = await res.json();
      if (data?.verified) {
        await updateDoc(doc(db, 'orders', order.id), {
          status: 'PAID',
          paymentStatus: 'PAID',
          paymentChannel: String(data.channel || 'paystack').slice(0, 64),
          paidAt: String(data.paidAt || new Date().toISOString()).slice(0, 64),
          updatedAt: serverTimestamp(),
        });
        setFeedback(`Verified payment via Paystack (${data.channel || 'card'}) and marked order PAID.`);
      } else {
        setFeedback(data?.error || 'Paystack reports this transaction is not yet successful.');
      }
    } catch {
      setFeedback('Could not contact Paystack verification endpoint.');
    } finally {
      setVerifyingId(null);
    }
  };

  const handleDeleteOrder = async (order: Order) => {
    if (!order.id) return;
    if (!window.confirm('Delete this order record permanently?')) return;
    try {
      await deleteDoc(doc(db, 'orders', order.id));
      setSelectedOrder(null);
      setFeedback('Order deleted.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `orders/${order.id}`);
    }
  };

  return (
    <div className="space-y-8 pb-20">
      <div>
        <h1 className="font-serif text-3xl text-ink">Orders &amp; Paystack</h1>
        <p className="text-ink-muted text-sm mt-1">
          Track customer purchases, verify Paystack payment references, and manage fulfillment.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', value: stats.totalOrders.toString() },
          { label: 'Paid & Completed', value: stats.paidCount.toString() },
          { label: 'Pending Payment', value: stats.pendingOrders.toString() },
          { label: 'Paid Revenue (NGN)', value: formatPrice(stats.ngnRevenue, 'NGN') },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-surface border border-border-subtle rounded-2xl p-5">
            <p className="text-xs text-ink-muted mb-1">{kpi.label}</p>
            <p className="font-serif text-2xl sm:text-3xl text-ink tabular-nums">{kpi.value}</p>
          </div>
        ))}
      </div>

      {feedback && (
        <div className="px-4 py-3 rounded-xl bg-surface border border-border-subtle text-sm text-ink">
          {feedback}
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {(['ALL', ...ORDER_STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-ink text-canvas'
                  : 'bg-surface border border-border-subtle text-ink-muted hover:text-ink'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search customer or reference..."
            className="w-full pl-10 pr-4 py-2 bg-surface border border-border-subtle rounded-full text-sm text-ink focus:outline-none focus:ring-2 focus:ring-ink"
          />
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-border-subtle overflow-hidden">
        {isLoading ? (
          <div className="p-10 text-center text-ink-muted text-sm">Loading orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center text-ink-muted text-sm">
            No orders match the current view.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-subtle bg-zinc-50">
                  <th className="px-6 py-4 text-xs uppercase tracking-widest font-semibold text-ink-muted">
                    Reference
                  </th>
                  <th className="px-6 py-4 text-xs uppercase tracking-widest font-semibold text-ink-muted">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-xs uppercase tracking-widest font-semibold text-ink-muted">
                    Total
                  </th>
                  <th className="px-6 py-4 text-xs uppercase tracking-widest font-semibold text-ink-muted">
                    Status
                  </th>
                  <th className="px-6 py-4 text-xs uppercase tracking-widest font-semibold text-ink-muted text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="font-mono text-xs text-ink underline underline-offset-4 hover:text-ink-muted tabular-nums"
                      >
                        {order.paymentReference || order.id}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-ink">{order.customerName}</p>
                      <p className="text-xs text-ink-muted">{order.customerEmail}</p>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-ink tabular-nums whitespace-nowrap">
                      {formatPrice(Number(order.totalAmount || 0), order.currency)}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order, e.target.value as OrderStatus)}
                        aria-label={`Update status for ${order.customerName}`}
                        className="px-3 py-1.5 rounded-lg border border-border-subtle bg-canvas text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-ink"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap space-x-2">
                      {order.paymentReference && (
                        <button
                          type="button"
                          disabled={verifyingId === order.id}
                          onClick={() => handleVerifyPaystack(order)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink border border-border-subtle px-3 py-1.5 rounded-full hover:border-ink transition-colors disabled:opacity-50"
                          title="Verify with Paystack API"
                        >
                          <RefreshCw
                            size={12}
                            className={verifyingId === order.id ? 'animate-spin' : ''}
                          />
                          Verify
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="text-xs font-medium text-ink-muted hover:text-ink underline underline-offset-4 px-1"
                      >
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-surface border border-border-subtle rounded-3xl max-w-xl w-full p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <p className="text-xs font-mono text-ink-muted tabular-nums">
                  {selectedOrder.paymentReference || selectedOrder.id}
                </p>
                <h2 className="font-serif text-2xl text-ink mt-1">{selectedOrder.customerName}</h2>
                <p className="text-sm text-ink-muted">{selectedOrder.customerEmail}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
                className="p-2 text-ink-muted hover:text-ink"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-ink-muted">Order Status</p>
                <p className="font-medium text-ink mt-0.5">{selectedOrder.status}</p>
              </div>
              <div>
                <p className="text-xs text-ink-muted">Payment Status</p>
                <p className="font-medium text-ink mt-0.5">
                  {selectedOrder.paymentStatus || 'UNPAID'}
                  {selectedOrder.paymentChannel ? ` · ${selectedOrder.paymentChannel}` : ''}
                </p>
              </div>
              {selectedOrder.customerPhone && (
                <div>
                  <p className="text-xs text-ink-muted">Phone</p>
                  <p className="text-ink mt-0.5">{selectedOrder.customerPhone}</p>
                </div>
              )}
              {selectedOrder.shippingAddress && (
                <div className="col-span-2">
                  <p className="text-xs text-ink-muted">Shipping Address</p>
                  <p className="text-ink mt-0.5">{selectedOrder.shippingAddress}</p>
                </div>
              )}
            </div>

            <div className="border-t border-border-subtle pt-4">
              <p className="text-xs uppercase tracking-widest font-semibold text-ink-muted mb-3">
                Items
              </p>
              <ul className="divide-y divide-border-subtle">
                {selectedOrder.items?.map((entry, idx) => (
                  <li key={idx} className="py-3 flex justify-between text-sm gap-4">
                    <span className="text-ink">
                      {entry.product?.title || 'Item'} × {entry.quantity}
                    </span>
                    <span className="text-ink tabular-nums whitespace-nowrap">
                      {formatPrice(
                        Number(entry.product?.price || 0) * entry.quantity,
                        selectedOrder.currency
                      )}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-border-subtle pt-3 mt-2 flex justify-between items-baseline">
                <span className="text-sm font-medium text-ink">Total</span>
                <span className="font-serif text-2xl text-ink tabular-nums">
                  {formatPrice(Number(selectedOrder.totalAmount || 0), selectedOrder.currency)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
              <button
                type="button"
                onClick={() => handleDeleteOrder(selectedOrder)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:underline"
              >
                <Trash2 size={14} /> Delete Order
              </button>

              {selectedOrder.paymentReference && (
                <button
                  type="button"
                  disabled={verifyingId === selectedOrder.id}
                  onClick={() => handleVerifyPaystack(selectedOrder)}
                  className="inline-flex items-center gap-2 bg-ink text-canvas px-5 py-2.5 rounded-full text-xs font-medium hover:bg-zinc-800 transition-colors disabled:opacity-50"
                >
                  <RefreshCw
                    size={13}
                    className={verifyingId === selectedOrder.id ? 'animate-spin' : ''}
                  />
                  Verify with Paystack
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
