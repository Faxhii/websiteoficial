import { useEffect, useRef, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, Upload, X, Search, Image as ImageIcon } from 'lucide-react';
import { supabase } from '../../lib/supabase';

const CATEGORIES  = ['Shirts', 'Pants', 'Hoodies', 'Accessories'];
const SIZE_PRESETS = {
  Shirts:      ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  Pants:       ['28', '30', '32', '34', '36', '38'],
  Hoodies:     ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  Accessories: ['Free Size', 'One Size'],
};

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=200&q=60';

/* ─── Toast helper ─── */
function useToast() {
  const [toasts, setToasts] = useState([]);
  const show = useCallback((msg, type = 'success') => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);
  return { toasts, show };
}

/* ─── Empty form ─── */
const emptyForm = {
  name: '', category: 'Shirts', price: '', stock: '',
  description: '', sizes: ['M'], images: [],
};

/* ─────────────────────────────────────────
   PRODUCT FORM MODAL
───────────────────────────────────────── */
function ProductFormModal({ product, onClose, onSaved }) {
  const [form, setForm]         = useState(() =>
    product
      ? {
          name:        product.name || '',
          category:    product.category || 'Shirts',
          price:       String(product.price || ''),
          stock:       String(product.stock || ''),
          description: product.description || '',
          sizes:       product.sizes || ['M'],
          images:      product.images || [],
        }
      : { ...emptyForm }
  );
  const [uploading, setUploading] = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [errors,    setErrors]    = useState({});
  const [dragOver,  setDragOver]  = useState(false);
  const fileInputRef = useRef();

  function setField(k, v) {
    setForm(f => ({ ...f, [k]: v }));
    if (errors[k]) setErrors(p => ({ ...p, [k]: '' }));
  }

  function toggleSize(size) {
    setForm(f => {
      const next = f.sizes.includes(size)
        ? f.sizes.filter(s => s !== size)
        : [...f.sizes, size];
      return { ...f, sizes: next };
    });
  }

  /* ── Image upload to Supabase Storage ── */
  async function uploadFiles(files) {
    setUploading(true);
    const urls = [];
    for (const file of files) {
      if (!file.type.startsWith('image/')) continue;
      const ext  = file.name.split('.').pop();
      const path = `products/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage
        .from('product-images')
        .upload(path, file, { cacheControl: '3600', upsert: false });
      if (error) {
        console.error('Upload error:', error);
        continue;
      }
      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(path);
      urls.push(publicUrl);
    }
    setForm(f => ({ ...f, images: [...f.images, ...urls] }));
    setUploading(false);
  }

  function handleFileChange(e) {
    const files = Array.from(e.target.files || []);
    if (files.length) uploadFiles(files);
    e.target.value = '';
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length) uploadFiles(files);
  }

  function removeImage(url) {
    setForm(f => ({ ...f, images: f.images.filter(u => u !== url) }));
  }

  /* ── Validation ── */
  function validate() {
    const errs = {};
    if (!form.name.trim())         errs.name        = 'Product name is required';
    if (!form.price || isNaN(+form.price) || +form.price <= 0)
                                   errs.price       = 'Enter a valid price';
    if (!form.stock || isNaN(+form.stock) || +form.stock < 0)
                                   errs.stock       = 'Enter valid stock quantity';
    if (!form.description.trim())  errs.description = 'Description is required';
    if (form.sizes.length === 0)   errs.sizes       = 'Select at least one size';
    return errs;
  }

  /* ── Save ── */
  const [saveError, setSaveError] = useState('');

  async function handleSave() {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    setSaveError('');
    try {
      const payload = {
        name:        form.name.trim(),
        category:    form.category,
        price:       parseFloat(form.price),
        stock:       parseInt(form.stock, 10),
        description: form.description.trim(),
        sizes:       form.sizes,
        images:      form.images,
      };

      if (product) {
        const { error } = await supabase.from('products').update(payload).eq('id', product.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('products').insert([payload]);
        if (error) throw error;
      }
      onSaved();
    } catch (err) {
      console.error('Save error:', err);

      // ── Friendly error message for schema cache / missing column errors ──
      const msg = err?.message || '';
      if (msg.includes('schema cache') || msg.includes('column') || msg.includes('relation')) {
        setSaveError(
          '⚠️ Database schema not set up yet. Please run the ALL-IN-ONE-FIX.sql file in your Supabase SQL Editor (link in sidebar), then come back and try again.'
        );
      } else if (msg.includes('JWT') || msg.includes('auth') || msg.includes('permission') || msg.includes('policy')) {
        setSaveError(
          '⚠️ Permission denied. Make sure you are logged in as an admin and RLS policies are set. Run ALL-IN-ONE-FIX.sql in Supabase.'
        );
      } else {
        setSaveError(`Save failed: ${msg}`);
      }
    } finally {
      setSaving(false);
    }
  }


  const sizeOptions = SIZE_PRESETS[form.category] || SIZE_PRESETS.Shirts;

  return (
    <div className="admin-modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="admin-modal">
        <div className="admin-modal-header">
          <h2 className="admin-modal-title">
            {product ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button className="admin-modal-close" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="admin-modal-body">
          <div className="admin-form">
            {/* Name */}
            <div className="admin-form-group">
              <label className="admin-label">Product Name *</label>
              <input
                className="admin-input"
                placeholder="e.g. Classic White Tee"
                value={form.name}
                onChange={e => setField('name', e.target.value)}
              />
              {errors.name && <p className="admin-error-text">{errors.name}</p>}
            </div>

            {/* Category + Price + Stock */}
            <div className="admin-form-grid">
              <div className="admin-form-group">
                <label className="admin-label">Category *</label>
                <select
                  className="admin-select"
                  value={form.category}
                  onChange={e => {
                    setField('category', e.target.value);
                    setForm(f => ({ ...f, category: e.target.value, sizes: [] }));
                  }}
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Price (₹) *</label>
                <input
                  className="admin-input"
                  type="number"
                  placeholder="499"
                  min="0"
                  value={form.price}
                  onChange={e => setField('price', e.target.value)}
                />
                {errors.price && <p className="admin-error-text">{errors.price}</p>}
              </div>
              <div className="admin-form-group">
                <label className="admin-label">Stock Quantity *</label>
                <input
                  className="admin-input"
                  type="number"
                  placeholder="100"
                  min="0"
                  value={form.stock}
                  onChange={e => setField('stock', e.target.value)}
                />
                {errors.stock && <p className="admin-error-text">{errors.stock}</p>}
              </div>
            </div>

            {/* Description */}
            <div className="admin-form-group">
              <label className="admin-label">Description *</label>
              <textarea
                className="admin-textarea"
                placeholder="Describe the product — material, fit, style, care instructions…"
                value={form.description}
                onChange={e => setField('description', e.target.value)}
                rows={4}
              />
              {errors.description && <p className="admin-error-text">{errors.description}</p>}
            </div>

            {/* Sizes */}
            <div className="admin-form-group">
              <label className="admin-label">Available Sizes *</label>
              <div className="admin-sizes-grid">
                {sizeOptions.map(size => (
                  <button
                    key={size}
                    type="button"
                    className={`admin-size-toggle ${form.sizes.includes(size) ? 'on' : ''}`}
                    onClick={() => toggleSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {errors.sizes && <p className="admin-error-text">{errors.sizes}</p>}
            </div>

            {/* Image Upload */}
            <div className="admin-form-group">
              <label className="admin-label">Product Images</label>

              <div
                className={`admin-upload-zone ${dragOver ? 'drag-over' : ''}`}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
                <div className="admin-upload-icon">
                  {uploading
                    ? <div className="admin-spinner" style={{ width: 28, height: 28 }} />
                    : <Upload size={28} />
                  }
                </div>
                <p className="admin-upload-text">
                  {uploading ? 'Uploading images…' : 'Click or drag & drop images here'}
                </p>
                <p className="admin-upload-hint">JPEG, PNG, WebP · Max 10 MB each</p>
              </div>

              {/* Also allow pasting a URL */}
              <div style={{ display: 'flex', gap: 8, marginTop: 10, alignItems: 'center' }}>
                <ImageIcon size={14} style={{ color: 'var(--admin-muted)', flexShrink: 0 }} />
                <input
                  className="admin-input"
                  placeholder="Or paste an image URL…"
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      const url = e.target.value.trim();
                      if (url) {
                        setForm(f => ({ ...f, images: [...f.images, url] }));
                        e.target.value = '';
                      }
                    }
                  }}
                  style={{ fontSize: 13 }}
                />
                <p style={{ fontSize: 11, color: 'var(--admin-muted)', whiteSpace: 'nowrap' }}>
                  Press Enter
                </p>
              </div>

              {/* Previews */}
              {form.images.length > 0 && (
                <div className="admin-image-previews">
                  {form.images.map((url, i) => (
                    <div className="admin-image-thumb" key={i}>
                      <img
                        src={url}
                        alt={`Product image ${i + 1}`}
                        onError={e => { e.target.src = FALLBACK_IMG; }}
                      />
                      <button
                        type="button"
                        className="admin-image-thumb-remove"
                        onClick={() => removeImage(url)}
                        aria-label="Remove image"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <p className="admin-field-hint">
                First image is the primary (shown in shop grid). Add more for the product gallery.
              </p>
            </div>
          </div>
        </div>

        <div className="admin-modal-footer" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12 }}>
          {saveError && (
            <div style={{
              padding: '12px 14px',
              background: 'rgba(231,76,60,0.08)',
              border: '1px solid rgba(231,76,60,0.25)',
              borderRadius: 8,
              fontSize: 13,
              color: '#e74c3c',
              lineHeight: 1.5,
            }}>
              {saveError}
              {saveError.includes('ALL-IN-ONE-FIX') && (
                <div style={{ marginTop: 8 }}>
                  <a
                    href="https://supabase.com/dashboard/project/qusjqsmmccfbajivrxzd/editor"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: '#c9a96e', fontWeight: 600, textDecoration: 'underline' }}
                  >
                    → Open Supabase SQL Editor
                  </a>
                </div>
              )}
            </div>
          )}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button className="admin-btn admin-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              className="admin-btn admin-btn-primary"
              onClick={handleSave}
              disabled={saving || uploading}
            >
              {saving ? 'Saving…' : product ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   PRODUCTS PAGE
───────────────────────────────────────── */
export default function AdminProducts() {
  const [products,    setProducts]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState('');
  const [catFilter,   setCatFilter]   = useState('All');
  const [modalOpen,   setModalOpen]   = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [deleting,    setDeleting]    = useState(null);
  const { toasts, show }              = useToast();

  useEffect(() => { fetchProducts(); }, []);

  async function fetchProducts() {
    setLoading(true);
    const { data } = await supabase
      .from('products')
      .select('*')
      .order('name');
    setProducts(data || []);
    setLoading(false);
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this product? This cannot be undone.')) return;
    setDeleting(id);
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      show('Delete failed: ' + error.message, 'error');
    } else {
      show('Product deleted', 'success');
      await fetchProducts();
    }
    setDeleting(null);
  }

  function openAdd() {
    setEditProduct(null);
    setModalOpen(true);
  }

  function openEdit(product) {
    setEditProduct(product);
    setModalOpen(true);
  }

  async function handleSaved() {
    setModalOpen(false);
    setEditProduct(null);
    show(editProduct ? 'Product updated!' : 'Product added!', 'success');
    await fetchProducts();
  }

  // Filter
  const filtered = products.filter(p => {
    const matchesCat    = catFilter === 'All' || p.category === catFilter;
    const matchesSearch = !search || p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <>
      {/* Toasts */}
      <div className="admin-toast-wrap">
        {toasts.map(t => (
          <div key={t.id} className={`admin-toast ${t.type}`}>
            {t.type === 'success' ? '✓' : '✕'} {t.msg}
          </div>
        ))}
      </div>

      {/* Modal */}
      {modalOpen && (
        <ProductFormModal
          product={editProduct}
          onClose={() => { setModalOpen(false); setEditProduct(null); }}
          onSaved={handleSaved}
        />
      )}

      {/* Page header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Products</h1>
          <p className="admin-page-sub">{products.length} products in catalog</p>
        </div>
        <button className="admin-btn admin-btn-primary" onClick={openAdd} id="add-product-btn">
          <Plus size={15} /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 280 }}>
          <Search size={14} style={{
            position: 'absolute', left: 11, top: '50%',
            transform: 'translateY(-50%)', color: 'var(--admin-muted)',
            pointerEvents: 'none',
          }} />
          <input
            className="admin-input"
            placeholder="Search products…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: 32 }}
          />
        </div>
        {/* Category pills */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['All', ...CATEGORIES].map(c => (
            <button
              key={c}
              onClick={() => setCatFilter(c)}
              className="admin-btn admin-btn-sm"
              style={{
                background: catFilter === c ? 'var(--admin-gold)' : 'var(--admin-card)',
                color: catFilter === c ? '#000' : 'var(--admin-secondary)',
                border: catFilter === c ? 'none' : '1px solid var(--admin-border-2)',
                fontWeight: catFilter === c ? 700 : 500,
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Products table */}
      <div className="admin-card">
        {loading ? (
          <div className="admin-loading">
            <div className="admin-spinner" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="admin-empty">
            <Plus size={32} style={{ opacity: 0.3 }} />
            <h3>No products found</h3>
            <p>Click "Add Product" to add your first product</p>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Sizes</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(product => (
                  <tr key={product.id}>
                    <td>
                      <img
                        src={product.images?.[0] || FALLBACK_IMG}
                        alt={product.name}
                        className="admin-product-img"
                        onError={e => { e.target.src = FALLBACK_IMG; }}
                      />
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--admin-text)' }}>{product.name}</div>
                      {product.description && (
                        <div style={{
                          fontSize: 12,
                          color: 'var(--admin-muted)',
                          marginTop: 3,
                          maxWidth: 240,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}>
                          {product.description}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="admin-badge admin-badge-category">{product.category}</span>
                    </td>
                    <td style={{ fontWeight: 700, color: '#c9a96e' }}>
                      ₹{Number(product.price || 0).toLocaleString('en-IN')}
                    </td>
                    <td>
                      <span style={{
                        fontWeight: 600,
                        color: (product.stock || 0) === 0
                          ? 'var(--admin-error)'
                          : (product.stock || 0) <= 10
                            ? 'var(--admin-warning)'
                            : 'var(--admin-success)',
                      }}>
                        {product.stock || 0}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', maxWidth: 160 }}>
                        {(product.sizes || []).map(s => (
                          <span key={s} style={{
                            fontSize: 11, fontWeight: 600,
                            padding: '2px 7px',
                            border: '1px solid var(--admin-border-2)',
                            borderRadius: 4,
                            color: 'var(--admin-secondary)',
                          }}>
                            {s}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          className="admin-btn admin-btn-secondary admin-btn-sm"
                          onClick={() => openEdit(product)}
                          title="Edit product"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          className="admin-btn admin-btn-danger admin-btn-sm"
                          onClick={() => handleDelete(product.id)}
                          disabled={deleting === product.id}
                          title="Delete product"
                        >
                          {deleting === product.id
                            ? <div className="admin-spinner" style={{ width: 12, height: 12, borderWidth: 1 }} />
                            : <Trash2 size={13} />
                          }
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
