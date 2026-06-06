import React, { useState, useEffect } from 'react';
import { ArrowRight, Sparkles, AlertCircle, ShoppingBag } from 'lucide-react';
import type { Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { api } from '../utils/api';

interface HomeProps {
  searchTerm: string;
  onViewDetails: (id: number) => void;
  onBuyNow: (product: Product) => void;
}

export const Home: React.FC<HomeProps> = ({ searchTerm, onViewDetails, onBuyNow }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        let endpoint = '/products';
        if (searchTerm) {
          endpoint += `?q=${encodeURIComponent(searchTerm)}`;
        }

        const data = await api.get<Product[]>(endpoint);
        setProducts(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [searchTerm]);

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden glass border border-slate-900 p-8 md:p-16 flex flex-col justify-center min-h-[400px] shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl -z-10 animate-pulse-slow"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-slate-100/5 rounded-full blur-3xl -z-10 animate-pulse-slow"></div>

        <div className="max-w-2xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Signature Collection
          </div>
          
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-none font-serif-brand">
            Refined <br />
            <span className="text-gradient">Design Systems</span>
          </h1>
          
          <p className="text-slate-400 text-sm md:text-base leading-relaxed max-w-lg">
            Discover a curated collection of ultra-premium electronics and desk accessories designed to elevate your everyday workflow.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <a 
              href="#products-list"
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-950 bg-slate-100 hover:bg-white px-6 py-3.5 rounded shadow-lg transition-all active:scale-95"
            >
              Explore Offerings
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Main Catalog Section */}
      <section id="products-list" className="space-y-8 scroll-mt-24">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-900 pb-5">
          <div>
            <h2 className="text-xl font-bold tracking-widest text-white uppercase font-serif-brand flex items-center gap-2.5">
              <ShoppingBag className="w-4 h-4 text-blue-400" />
              Bespoke Catalog
            </h2>
            <p className="text-xs text-slate-505">Handpicked items of superior craft and luxury quality.</p>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="glass rounded-2xl p-5 space-y-4 animate-pulse">
                <div className="aspect-square bg-slate-950 rounded-xl"></div>
                <div className="h-5 bg-slate-950 rounded w-2/3"></div>
                <div className="h-4 bg-slate-950 rounded w-full"></div>
                <div className="flex justify-between items-center pt-2">
                  <div className="h-6 bg-slate-950 rounded w-1/4"></div>
                  <div className="h-8 bg-slate-950 rounded w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400 glass rounded-2xl border border-red-500/10">
            <AlertCircle className="w-12 h-12 text-red-500/80 mb-3 animate-pulse" />
            <p className="font-semibold text-red-400 mb-1">Error Loading Products</p>
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && products.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500 glass rounded-2xl">
            <ShoppingBag className="w-16 h-16 mb-4 text-slate-700" />
            <p className="text-lg font-bold text-slate-400">No products found</p>
            <p className="text-sm text-slate-600 mt-1">Try resetting your search query.</p>
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onViewDetails={onViewDetails}
                onBuyNow={onBuyNow}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
