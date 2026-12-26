import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { addDoc, collection, doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { PRODUCT_CATEGORIES, Product } from '../../types';
import FileUpload from '../../components/FileUpload';

export default function AdminProductForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newFeature, setNewFeature] = useState('');

  const [formData, setFormData] = useState<Partial<Product>>({
    title: '',
    description: '',
    price: 5000,
    currency: 'NGN',
    category: PRODUCT_CATEGORIES[0],
    coverImageUrl: '',
    fulfillmentType: 'digital',
    sku: '',
    stock: 999,
    previewUrl: '',
    downloadUrl: '',
    storagePath: '',
    features: [],
    status: 'active',
  });

  useEffect(() => {
    if (!isEditing || !id) return;

    getDoc(doc(db, 'products', id))
      .then((snap) => {
        if (snap.exists()) {
          const data = snap.data();
          setFormData({
            title: data.title || '',
            description: data.description || '',
            price: Number(data.price ?? 0),
            currency: data.currency || 'NGN',
            category: data.category || PRODUCT_CATEGORIES[0],
            coverImageUrl: data.coverImageUrl || '',
            fulfillmentType: data.fulfillmentType || 'digital',
            sku: data.sku || '',
            stock: typeof data.stock === 'number' ? data.stock : 999,
            previewUrl: data.previewUrl || '',
            downloadUrl: data.downloadUrl || '',
            storagePath: data.storagePath || '',
            features: Array.isArray(data.features) ? data.features : [],
            status: String(data.status || 'active').toLowerCase() === 'draft' ? 'draft' : 'active',
          });
        } else {
          setError('Product not found.');
        }
      })
      .catch((err) => {
        handleFirestoreError(err, OperationType.GET, `products/${id}`);
      })
      .finally(() => setIsLoading(false));
  }, [id, isEditing]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (name === 'price' || name === 'stock') {
      const numeric = value === '' ? 0 : Math.max(0, Number(value));
      setFormData((prev) => ({ ...prev, [name]: Number.isFinite(numeric) ? numeric : 0 }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddFeature = () => {
    const trimmed = newFeature.trim();
    if (!trimmed) return;
    setFormData((prev) => ({
      ...prev,
      features: [...(prev.features || []).slice(0, 29), trimmed],
    }));
    setNewFeature('');
  };

  const handleRemoveFeature = (index: number) => {
    setFormData((prev) => {
      const next = [...(prev.features || [])];
      next.splice(index, 1);
      return { ...prev, features: next };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const title = (formData.title || '').trim();
    if (!title) {
      setError('Product title is required.');
      return;
    }

    const price = Number(formData.price ?? 0);
    if (!Number.isFinite(price) || price < 0 || price > 100000000) {
      setError('Enter a valid non-negative price.');
      return;
    }

    setIsSaving(true);

    const payload = {
      title: title.slice(0, 300),
      description: (formData.description || '').slice(0, 8000),
      price,
      currency: ['NGN', 'USD', 'GBP', 'EUR'].includes(String(formData.currency))
        ? String(formData.currency)
        : 'NGN',
      category: (formData.category || PRODUCT_CATEGORIES[0]).slice(0, 120),
      coverImageUrl: (formData.coverImageUrl || '').slice(0, 1000),
      fulfillmentType: formData.fulfillmentType === 'physical' ? 'physical' : 'digital',
      sku: (formData.sku || '').slice(0, 64),
      stock: Math.max(0, Math.min(1000000, Number(formData.stock ?? 0))),
      previewUrl: (formData.previewUrl || '').slice(0, 1000),
      downloadUrl: (formData.downloadUrl || '').slice(0, 1000),
      storagePath: (formData.storagePath || '').slice(0, 500),
      features: (formData.features || []).slice(0, 30),
      status: formData.status === 'draft' ? 'draft' : 'active',
    };

    try {
      if (isEditing && id) {
        await updateDoc(doc(db, 'products', id), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, 'products'), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      navigate('/admin/products');
    } catch (err: any) {
      console.error('Error saving product:', err);
      setError(err?.message || 'Unable to save product.');
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="p-8 text-sm text-ink-muted">Loading product...</div>;

  return (
    <div className="space-y-8 pb-20">
      <div>
        <Link
          to="/admin/products"
          className="inline-flex items-center gap-2 text-sm text-ink-muted hover:text-ink mb-4"
        >
          <ArrowLeft size={16} /> Back to Products
        </Link>
        <h1 className="font-serif text-3xl text-ink">
          {isEditing ? 'Edit Product' : 'Add New Product'}
        </h1>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-surface p-6 md:p-8 rounded-2xl border border-border-subtle space-y-6">
          <h2 className="font-serif text-xl border-b border-border-subtle pb-4">Basic Details</h2>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-ink mb-2">Product Title *</label>
              <input
                required
                name="title"
                maxLength={300}
                value={formData.title || ''}
                onChange={handleChange}
                placeholder="e.g. Heritage of Grace — SATB Choral Score"
                className="w-full px-4 py-3 bg-zinc-50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-ink outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-2">Category</label>
              <select
                name="category"
                value={formData.category || PRODUCT_CATEGORIES[0]}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-zinc-50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-ink outline-none text-sm"
              >
                {PRODUCT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-2">Fulfillment Type</label>
              <select
                name="fulfillmentType"
                value={formData.fulfillmentType || 'digital'}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-zinc-50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-ink outline-none text-sm"
              >
                <option value="digital">Digital Download</option>
                <option value="physical">Physical Print / Ship</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-2">Price *</label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                name="price"
                value={formData.price ?? 0}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-zinc-50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-ink outline-none text-sm tabular-nums"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-2">Currency</label>
              <select
                name="currency"
                value={formData.currency || 'NGN'}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-zinc-50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-ink outline-none text-sm"
              >
                <option value="NGN">NGN (₦) — Recommended for Paystack</option>
                <option value="USD">USD ($)</option>
                <option value="GBP">GBP (£)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-2">SKU</label>
              <input
                name="sku"
                maxLength={64}
                value={formData.sku || ''}
                onChange={handleChange}
                placeholder="e.g. MB-SC-001"
                className="w-full px-4 py-3 bg-zinc-50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-ink outline-none text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-2">Inventory Stock</label>
              <input
                type="number"
                min="0"
                name="stock"
                value={formData.stock ?? 0}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-zinc-50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-ink outline-none text-sm tabular-nums"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-ink mb-2">Description</label>
              <textarea
                name="description"
                rows={4}
                maxLength={8000}
                value={formData.description || ''}
                onChange={handleChange}
                placeholder="Describe the edition, contents, licensing, or shipping details..."
                className="w-full px-4 py-3 bg-zinc-50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-ink outline-none text-sm"
              />
            </div>
          </div>
        </div>

        <div className="bg-surface p-6 md:p-8 rounded-2xl border border-border-subtle space-y-6">
          <h2 className="font-serif text-xl border-b border-border-subtle pb-4">
            Media &amp; Delivery Files
          </h2>

          <FileUpload
            label="Cover Image"
            value={formData.coverImageUrl || ''}
            onChange={(url) => setFormData((prev) => ({ ...prev, coverImageUrl: url }))}
            folder="public/products"
            placeholder="https://... or upload product photo"
            helpText="Displayed on the Shop grid, Product Detail page, and Cart Drawer."
          />

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-ink mb-2">Sample Preview URL</label>
              <input
                name="previewUrl"
                maxLength={1000}
                value={formData.previewUrl || ''}
                onChange={handleChange}
                placeholder="https://..."
                className="w-full px-4 py-3 bg-zinc-50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-ink outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-2">
                Secure Storage Path (optional)
              </label>
              <input
                name="storagePath"
                maxLength={500}
                value={formData.storagePath || ''}
                onChange={handleChange}
                placeholder="private/products/score.pdf"
                className="w-full px-4 py-3 bg-zinc-50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-ink outline-none text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-ink mb-2">Included Features</label>
            <div className="flex gap-3 mb-3">
              <input
                type="text"
                value={newFeature}
                onChange={(e) => setNewFeature(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddFeature();
                  }
                }}
                placeholder="e.g. Print-ready PDF full score (SATB)"
                className="flex-1 px-4 py-2.5 bg-zinc-50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-ink outline-none text-sm"
              />
              <button
                type="button"
                onClick={handleAddFeature}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-ink text-canvas text-xs font-medium hover:bg-zinc-800 transition-colors"
              >
                <Plus size={14} /> Add
              </button>
            </div>
            <ul className="space-y-2">
              {(formData.features || []).map((feat, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-zinc-50 border border-border-subtle text-sm"
                >
                  <span className="text-ink">{feat}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveFeature(idx)}
                    className="text-ink-muted hover:text-red-600 transition-colors"
                    aria-label="Remove feature"
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-surface p-6 md:p-8 rounded-2xl border border-border-subtle space-y-4">
          <h2 className="font-serif text-xl border-b border-border-subtle pb-4">Visibility</h2>
          <div className="max-w-xs">
            <label className="block text-sm font-medium text-ink mb-2">Listing Status</label>
            <select
              name="status"
              value={formData.status || 'active'}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-zinc-50 border border-border-subtle rounded-xl focus:ring-2 focus:ring-ink outline-none text-sm"
            >
              <option value="active">Active (Visible in Shop)</option>
              <option value="draft">Draft (Hidden)</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <Link
            to="/admin/products"
            className="px-6 py-3 rounded-full font-medium text-sm text-ink hover:bg-zinc-100 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="bg-ink text-canvas px-8 py-3 rounded-full font-medium text-sm hover:bg-zinc-800 transition-colors disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
