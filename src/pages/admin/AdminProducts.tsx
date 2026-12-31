import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  limit,
  setDoc,
  updateDoc,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { Edit2, ExternalLink, Plus, Search, Sparkles, Tag, Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { Product } from '../../types';
import { DEFAULT_SHOP_ITEMS } from '../../data/shopCatalog';
import { formatPrice } from '../../lib/currency';

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);
  const [isBulkUpdating, setIsBulkUpdating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft'>('all');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'products'), limit(100));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Product, 'id'>),
        }));
        setProducts(list);
        setIsLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'products');
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const filteredProducts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchesSearch =
        !term ||
        (p.title || '').toLowerCase().includes(term) ||
        (p.category || '').toLowerCase().includes(term) ||
        (p.sku || '').toLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
  }, [products, searchTerm, statusFilter]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this product from the shop catalog? This cannot be undone.')) return;
    try {
      await deleteDoc(doc(db, 'products', id));
      setFeedback('Product deleted.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${id}`);
    }
  };

  const handleToggleStatus = async (product: Product) => {
    if (!product.id) return;
    const nextStatus = product.status === 'active' ? 'draft' : 'active';
    try {
      await updateDoc(doc(db, 'products', product.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setFeedback(`Updated "${product.title}" to ${nextStatus}.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${product.id}`);
    }
  };

  const handleSeedCatalog = async () => {
    if (isSeeding) return;
    setIsSeeding(true);
    setFeedback(null);
    try {
      for (const item of DEFAULT_SHOP_ITEMS) {
        if (!item.id) continue;
        await setDoc(doc(db, 'products', item.id), {
          title: item.title,
          description: item.description,
          price: item.price,
          currency: item.currency,
          category: item.category,
          coverImageUrl: item.coverImageUrl || '',
          features: item.features || [],
          fulfillmentType: item.fulfillmentType || 'digital',
          sku: item.sku || '',
          stock: typeof item.stock === 'number' ? item.stock : 999,
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setFeedback(`Added ${DEFAULT_SHOP_ITEMS.length} starter editions to your Firestore catalog.`);
    } catch (error) {
      console.error('Seed catalog error:', error);
      setFeedback('Failed to seed starter products. Check permissions and try again.');
    } finally {
      setIsSeeding(false);
    }
  };

  const hasNon2500Product = useMemo(
    () => products.some((p) => Number(p.price) !== 2500 || (p.currency || 'NGN') !== 'NGN'),
    [products]
  );

  const handleSetAllPriceTo2500 = async () => {
    if (isBulkUpdating || products.length === 0) return;
    setIsBulkUpdating(true);
    setFeedback(null);
    try {
      const targets = products.filter(
        (p) => p.id && (Number(p.price) !== 2500 || (p.currency || 'NGN') !== 'NGN')
      );
      if (targets.length === 0) {
        setFeedback('All products are already set to ₦2,500.');
        return;
      }
      const batch = writeBatch(db);
      for (const product of targets) {
        batch.update(doc(db, 'products', product.id!), {
          price: 2500,
          currency: 'NGN',
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      setFeedback(`Updated ${targets.length} product${targets.length === 1 ? '' : 's'} to ₦2,500.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'products');
      setFeedback('Failed to update product prices. Check permissions and try again.');
    } finally {
      setIsBulkUpdating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-ink">Shop Products</h1>
          <p className="text-ink-muted text-sm mt-1">
            Manage catalog pricing, inventory, digital delivery, and Paystack-ready editions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {products.length === 0 && !isLoading && (
            <button
              type="button"
              onClick={handleSeedCatalog}
              disabled={isSeeding}
              className="inline-flex items-center gap-2 border border-border-subtle bg-surface text-ink px-5 py-2.5 rounded-full text-sm font-medium hover:border-ink transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <Sparkles size={16} />
              {isSeeding ? 'Seeding...' : 'Load Starter Catalog'}
            </button>
          )}
          {hasNon2500Product && !isLoading && (
            <button
              type="button"
              onClick={handleSetAllPriceTo2500}
              disabled={isBulkUpdating}
              className="inline-flex items-center gap-2 border border-border-subtle bg-surface text-ink px-5 py-2.5 rounded-full text-sm font-medium hover:border-ink transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <Tag size={15} />
              {isBulkUpdating ? 'Updating...' : 'Set All to ₦2,500'}
            </button>
          )}
          <Link
            to="/admin/products/new"
            className="inline-flex items-center gap-2 bg-ink text-canvas px-6 py-2.5 rounded-full text-sm font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap"
          >
            <Plus size={16} /> Add Product
          </Link>
        </div>
      </div>

      {feedback && (
        <div className="px-4 py-3 rounded-xl bg-surface border border-border-subtle text-sm text-ink">
          {feedback}
        </div>
      )}

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {(['all', 'active', 'draft'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium capitalize transition-colors ${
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
            placeholder="Filter by title, SKU, category..."
            className="w-full pl-10 pr-4 py-2 bg-surface border border-border-subtle rounded-full text-sm text-ink focus:outline-none focus:ring-2 focus:ring-ink"
          />
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-border-subtle overflow-hidden">
        {isLoading ? (
          <div className="p-10 text-center text-ink-muted text-sm">Loading catalog...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-ink-muted text-sm">
              {products.length === 0
                ? 'No products are saved in Firestore yet. Load the starter catalog or add your first product.'
                : 'No products match your filter.'}
            </p>
            <div className="flex items-center justify-center gap-4">
              {products.length === 0 && (
                <button
                  type="button"
                  onClick={handleSeedCatalog}
                  disabled={isSeeding}
                  className="text-sm font-medium text-ink underline underline-offset-4"
                >
                  Load Starter Catalog
                </button>
              )}
              <Link to="/admin/products/new" className="text-sm font-medium text-ink underline underline-offset-4">
                Create Product
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border-subtle bg-zinc-50">
                  <th className="px-6 py-4 text-xs uppercase tracking-widest font-semibold text-ink-muted">
                    Product
                  </th>
                  <th className="px-6 py-4 text-xs uppercase tracking-widest font-semibold text-ink-muted">
                    Type
                  </th>
                  <th className="px-6 py-4 text-xs uppercase tracking-widest font-semibold text-ink-muted">
                    Price
                  </th>
                  <th className="px-6 py-4 text-xs uppercase tracking-widest font-semibold text-ink-muted">
                    Stock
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
                {filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {product.coverImageUrl ? (
                          <img
                            src={product.coverImageUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-11 h-11 rounded-lg object-cover bg-zinc-100 border border-border-subtle flex-shrink-0"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-lg bg-zinc-900 text-canvas flex items-center justify-center font-serif text-sm flex-shrink-0">
                            {(product.title || 'P').charAt(0)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-medium text-ink text-sm truncate max-w-xs">
                            {product.title}
                          </p>
                          <p className="text-xs text-ink-muted">
                            {product.category}
                            {product.sku ? ` · ${product.sku}` : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-ink-muted capitalize">
                      {product.fulfillmentType || 'digital'}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-ink tabular-nums whitespace-nowrap">
                      {formatPrice(Number(product.price || 0), product.currency)}
                    </td>
                    <td className="px-6 py-4 text-sm text-ink-muted tabular-nums">
                      {product.fulfillmentType === 'physical'
                        ? typeof product.stock === 'number'
                          ? product.stock
                          : '—'
                        : 'Digital'}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(product)}
                        className="text-xs font-medium text-ink underline underline-offset-4 hover:text-ink-muted capitalize"
                        title="Click to toggle active/draft"
                      >
                        {product.status || 'active'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap space-x-3">
                      <Link
                        to={`/shop/${product.id}`}
                        target="_blank"
                        className="text-ink-muted hover:text-ink transition-colors inline-block"
                        title="View in Shop"
                      >
                        <ExternalLink size={17} />
                      </Link>
                      <Link
                        to={`/admin/products/${product.id}/edit`}
                        className="text-ink-muted hover:text-ink transition-colors inline-block"
                        title="Edit Product"
                      >
                        <Edit2 size={17} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => product.id && handleDelete(product.id)}
                        className="text-ink-muted hover:text-red-600 transition-colors inline-block"
                        title="Delete Product"
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
