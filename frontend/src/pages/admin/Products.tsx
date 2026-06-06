import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Package, ShieldAlert, AlertCircle, RefreshCw, Image as ImageIcon } from 'lucide-react';
import { api } from '../../utils/api';
import type { Product } from '../../types';
import { formatCurrency } from '../../utils/currency';

export const Products: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [uploadingGallery, setUploadingGallery] = useState(false);

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get<Product[]>('/products');
      setProducts(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setName('');
    setDescription('');
    setPrice('');
    setStock('');
    setImageUrl('');
    setGalleryImages([]);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setDescription(product.description);
    setPrice(product.price.toString());
    setStock(product.stock.toString());
    setImageUrl(product.image_url);
    setGalleryImages(product.images ? product.images.map(img => img.image_url) : []);
    setFormError('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    setFormError('');

    const formData = new FormData();
    formData.append('image', file);

    try {
      const data = await api.upload<{ url: string }>('/upload', formData);
      setImageUrl(data.url);
    } catch (err: any) {
      setFormError(err.message || 'Failed to upload image. Please try again.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingGallery(true);
    setFormError('');

    const formData = new FormData();
    formData.append('image', file);

    try {
      const data = await api.upload<{ url: string }>('/upload', formData);
      setGalleryImages(prev => [...prev, data.url]);
    } catch (err: any) {
      setFormError(err.message || 'Failed to upload gallery image. Please try again.');
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);

    const priceNum = parseFloat(price);
    const stockNum = parseInt(stock);

    if (isNaN(priceNum) || priceNum <= 0) {
      setFormError('Price must be a positive number');
      setSubmitting(false);
      return;
    }
    if (isNaN(stockNum) || stockNum < 0) {
      setFormError('Stock must be zero or a positive integer');
      setSubmitting(false);
      return;
    }

    const payload = {
      name,
      description,
      price: priceNum,
      stock: stockNum,
      image_url: imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=60',
      images: galleryImages.map(url => ({ image_url: url }))
    };

    try {
      if (editingProduct) {
        const updated = await api.put<Product>(`/products/${editingProduct.id}`, payload);
        setProducts(prev => prev.map(p => p.id === editingProduct.id ? updated : p));
      } else {
        const created = await api.post<Product>('/products', payload);
        setProducts(prev => [created, ...prev]);
      }
      closeModal();
    } catch (err: any) {
      setFormError(err.message || 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await api.delete(`/products/${id}`);
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete product');
    }
  };

  return (
    <div className="space-y-10 animate-fadeIn font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white uppercase tracking-wider font-serif-brand">Products Catalog</h1>
          <p className="text-xs text-slate-500 mt-1">Manage physical inventory, prices, and listings.</p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider px-5 py-3 rounded shadow-lg shadow-blue-500/10 transition-all duration-200 active:scale-95 whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Main List */}
      {loading && (
        <div className="py-20 flex flex-col items-center justify-center">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 mt-4 font-semibold text-xs">Loading product catalog...</p>
        </div>
      )}

      {error && (
        <div className="flex flex-col items-center justify-center py-12 text-slate-400 glass rounded-2xl border border-red-500/10">
          <AlertCircle className="w-12 h-12 text-red-500/80 mb-3 animate-pulse" />
          <p className="font-semibold text-red-400 mb-1">Failed to Load Products</p>
          <p className="text-sm mb-4">{error}</p>
          <button
            onClick={fetchProducts}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-bold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="py-16 text-center max-w-md mx-auto glass rounded-2xl p-6">
          <Package className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-lg font-bold text-slate-350">No products configured</p>
          <p className="text-xs text-slate-500 mt-1 mb-6">Start by adding your first product to display on the storefront.</p>
          <button onClick={openAddModal} className="px-5 py-2.5 bg-blue-600 rounded text-xs font-bold text-white uppercase tracking-wider">
            Add Product Now
          </button>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="glass rounded-3xl border border-slate-900 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-900 text-slate-550 font-bold text-[10px] uppercase tracking-wider bg-slate-950/45">
                  <th className="p-5">Details</th>
                  <th className="p-5">Price</th>
                  <th className="p-5">Stock</th>
                  <th className="p-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60 font-medium">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-900/10 text-slate-300">
                    <td className="p-5 flex items-center gap-4">
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded bg-slate-900 border border-slate-800 shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-100 truncate max-w-[200px]" title={product.name}>
                          {product.name}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-1 max-w-[200px]">{product.description}</p>
                      </div>
                    </td>

                    <td className="p-5 font-extrabold text-white">{formatCurrency(product.price)}</td>
                    <td className="p-5 text-xs font-bold uppercase tracking-wider">
                      {product.stock <= 0 ? (
                        <span className="text-red-400 bg-red-500/10 border border-red-500/20 px-2.5 py-0.5 rounded text-[9px]">
                          Out of stock
                        </span>
                      ) : product.stock <= 5 ? (
                        <span className="text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded text-[9px]">
                          {product.stock} units (Low)
                        </span>
                      ) : (
                        <span className="text-green-400 bg-green-500/10 border border-green-500/20 px-2.5 py-0.5 rounded text-[9px]">
                          {product.stock} units
                        </span>
                      )}
                    </td>
                    <td className="p-5 text-right shrink-0">
                      <div className="flex items-center justify-end gap-2.5">
                        <button
                          onClick={() => openEditModal(product)}
                          className="p-2 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded transition-colors"
                          title="Edit Product"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="glass border border-slate-900 w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">

            {/* Modal Header */}
            <div className="flex justify-between items-center border-b border-slate-900 pb-3">
              <h3 className="text-lg font-bold text-white uppercase tracking-wider font-serif-brand">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button onClick={closeModal} className="p-1.5 text-slate-500 hover:text-white rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <div className="flex items-start gap-2.5 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Product Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ergonomic Desk Mat"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-900 rounded px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Price (DA)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="99.99"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-900 rounded px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Inventory Stock</label>
                  <input
                    type="number"
                    required
                    placeholder="25"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-900 rounded px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>



                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Product Cover Image</label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border border-slate-900 border-dashed rounded-xl bg-slate-950/50 hover:bg-slate-950 hover:border-blue-500/50 transition-all duration-200 relative group overflow-hidden">
                    {uploadingImage ? (
                      <div className="space-y-2 text-center py-4">
                        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                        <p className="text-xs text-slate-400 font-semibold">Uploading image...</p>
                      </div>
                    ) : imageUrl ? (
                      <div className="relative w-full max-w-xs mx-auto group/preview">
                        <img
                          src={imageUrl}
                          alt="Product Preview"
                          className="h-40 w-full object-cover rounded-lg border border-slate-900 shadow-md"
                        />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/preview:opacity-100 flex items-center justify-center transition-opacity duration-200 rounded-lg">
                          <label className="cursor-pointer bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold uppercase tracking-wider px-4 py-2 rounded shadow transition-all duration-200">
                            Change Cover
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload}
                              className="hidden"
                            />
                          </label>
                        </div>
                      </div>
                    ) : (
                      <label className="space-y-1 text-center py-4 cursor-pointer block w-full">
                        <ImageIcon className="mx-auto h-10 w-10 text-slate-600 group-hover:text-blue-500 transition-colors" />
                        <div className="flex text-xs text-slate-450 justify-center mt-2">
                          <span className="font-semibold text-blue-500 hover:text-blue-400">Click to upload cover image</span>
                        </div>
                        <p className="text-[10px] text-slate-550 mt-1">PNG, JPG, WEBP, GIF up to 5MB</p>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Product Gallery (Additional Photos)</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-2">
                    {galleryImages.map((imgUrl, idx) => (
                      <div key={idx} className="relative aspect-square rounded-xl border border-slate-900 overflow-hidden bg-slate-950 group/gal">
                        <img src={imgUrl} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setGalleryImages(prev => prev.filter((_, i) => i !== idx))}
                          className="absolute inset-0 bg-red-650/80 text-white flex items-center justify-center opacity-0 group-hover/gal:opacity-100 transition-opacity duration-150 text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}

                    {uploadingGallery ? (
                      <div className="aspect-square rounded-xl border border-slate-900 flex flex-col items-center justify-center bg-slate-950/50">
                        <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-[8px] text-slate-550 mt-1 uppercase font-bold">Uploading...</span>
                      </div>
                    ) : (
                      <label className="aspect-square rounded-xl border border-slate-900 border-dashed flex flex-col items-center justify-center bg-slate-950/20 hover:bg-slate-950 hover:border-blue-500/50 transition-colors cursor-pointer text-center p-2">
                        <Plus className="w-5 h-5 text-slate-500 hover:text-blue-500 transition-colors" />
                        <span className="text-[8px] text-slate-500 mt-1 uppercase font-bold">Add Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleGalleryUpload}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Description</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Detail the product highlights..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-900 rounded px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>
              </div>

              {/* Submit buttons */}
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-900">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-5 py-2.5 bg-slate-950 border border-slate-900 hover:bg-slate-900 text-slate-400 rounded text-xs font-bold uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-bold uppercase tracking-wider shadow-lg shadow-blue-500/10 disabled:opacity-40"
                >
                  {submitting ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
