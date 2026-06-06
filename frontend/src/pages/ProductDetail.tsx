import React, { useState, useEffect } from 'react';
import { ArrowLeft, ShoppingCart, ShieldCheck, Truck, RefreshCw, Plus, Minus, AlertCircle } from 'lucide-react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { api } from '../utils/api';
import { formatCurrency } from '../utils/currency';

interface ProductDetailProps {
  productId: number;
  onBack: () => void;
  onBuyNow: (product: Product, quantity: number) => void;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({ productId, onBack, onBuyNow }) => {
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState<string>('');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await api.get<Product>(`/products/${productId}`);
        setProduct(data);
        setActiveImage(data.image_url);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch product details');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

  const handleQtyChange = (val: number) => {
    if (!product) return;
    const nextQty = quantity + val;
    if (nextQty >= 1 && nextQty <= product.stock) {
      setQuantity(nextQty);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
  };

  if (loading) {
    return (
      <div className="py-12 flex flex-col items-center justify-center min-h-[400px]">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 mt-4 font-semibold">Loading product details...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="py-12 flex flex-col items-center justify-center min-h-[400px] text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mb-3" />
        <p className="text-red-400 font-semibold mb-2">Error Displaying Product</p>
        <p className="text-slate-400 text-sm max-w-md mb-6">{error || 'Product details could not be found.'}</p>
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-white px-5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Shop
        </button>
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div className="pb-16 space-y-8 animate-fadeIn">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Shop
      </button>

      {/* Product Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16">
        {/* Left: Product Image & Gallery */}
        <div className="flex flex-col gap-4">
          <div className="relative aspect-square w-full overflow-hidden bg-slate-950 flex items-center justify-center rounded-3xl border border-slate-900 shadow-2xl">
            <img
              src={activeImage || product.image_url}
              alt={product.name}
              className="h-full w-full object-cover object-center"
            />
          </div>

          {/* Gallery Thumbnails */}
          {product.images && product.images.length > 0 && (
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
              {/* Cover Image Thumbnail */}
              <button
                type="button"
                onClick={() => setActiveImage(product.image_url)}
                className={`w-20 h-20 rounded-xl overflow-hidden border shrink-0 bg-slate-950/45 transition-all ${activeImage === product.image_url ? 'border-blue-500 scale-95 shadow-md shadow-blue-500/10' : 'border-slate-900/60 opacity-60 hover:opacity-100'
                  }`}
              >
                <img src={product.image_url} alt="Cover Thumbnail" className="w-full h-full object-cover" />
              </button>

              {/* Gallery Image Thumbnails */}
              {product.images.map((img, idx) => (
                <button
                  key={img.id || idx}
                  type="button"
                  onClick={() => setActiveImage(img.image_url)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border shrink-0 bg-slate-950/45 transition-all ${activeImage === img.image_url ? 'border-blue-500 scale-95 shadow-md shadow-blue-500/10' : 'border-slate-900/60 opacity-60 hover:opacity-100'
                    }`}
                >
                  <img src={img.image_url} alt={`Gallery Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Details */}
        <div className="flex flex-col justify-center space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              {isOutOfStock ? (
                <span className="px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider bg-red-500/20 text-red-400 border border-red-500/30 rounded">
                  Sold Out
                </span>
              ) : isLowStock ? (
                <span className="px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded animate-pulse">
                  Only {product.stock} items left
                </span>
              ) : (
                <span className="px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider bg-green-500/20 text-green-400 border border-green-500/30 rounded">
                  In Stock
                </span>
              )}
            </div>

            <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-tight font-serif-brand uppercase tracking-wider">
              {product.name}
            </h1>
          </div>

          {/* Pricing */}
          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-900/80 inline-block w-full max-w-[200px]">
            <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider mb-0.5">Price</span>
            <span className="text-3xl font-black text-white">
              {formatCurrency(product.price)}
            </span>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest font-serif-brand">Overview</h3>
            <p className="text-slate-400 text-sm md:text-base leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Cart Interaction */}
          {!isOutOfStock && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4 border-t border-slate-900">
              {/* Quantity Selector */}
              <div className="flex items-center justify-between bg-slate-950 border border-slate-900 rounded p-1 max-w-[150px] w-full sm:w-auto shrink-0">
                <button
                  onClick={() => handleQtyChange(-1)}
                  disabled={quantity <= 1}
                  className="p-2 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-bold text-white text-base px-2">{quantity}</span>
                <button
                  onClick={() => handleQtyChange(1)}
                  disabled={quantity >= product.stock}
                  className="p-2 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 w-full">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-bold text-xs uppercase tracking-wider py-4 rounded transition-all"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add to Cart
                </button>

                <button
                  onClick={() => onBuyNow(product, quantity)}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider py-4 rounded shadow-xl shadow-blue-600/15 hover:shadow-blue-600/25 active:scale-95 transition-all duration-300"
                >
                  Buy Now
                </button>
              </div>
            </div>
          )}

          {/* Perks / Features */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-900">
            <div className="flex items-start gap-3 p-3 bg-slate-950/45 rounded-xl border border-slate-900/60">
              <Truck className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-200">Express Delivery</h4>
                <p className="text-[9px] text-slate-500 mt-0.5">Complimentary 2-day delivery.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-slate-950/45 rounded-xl border border-slate-900/60">
              <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-200">2 Year Warranty</h4>
                <p className="text-[9px] text-slate-500 mt-0.5">Full hardware coverage.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-3 bg-slate-950/45 rounded-xl border border-slate-900/60">
              <RefreshCw className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-200">Easy Returns</h4>
                <p className="text-[9px] text-slate-500 mt-0.5">30-day money-back window.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
