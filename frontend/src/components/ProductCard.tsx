import React from 'react';
import { ShoppingCart, CreditCard } from 'lucide-react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/currency';

interface ProductCardProps {
  product: Product;
  onViewDetails: (productId: number) => void;
  onBuyNow: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onViewDetails, onBuyNow }) => {
  const { addToCart } = useCart();

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    onBuyNow(product);
  };

  return (
    <div
      onClick={() => onViewDetails(product.id)}
      className="glass-card flex flex-col h-full rounded-2xl overflow-hidden cursor-pointer group"
    >
      {/* Product Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-slate-950 flex items-center justify-center">
        <img
          src={product.image_url}
          alt={product.name}
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />



        {/* Stock Badge */}
        {isOutOfStock ? (
          <span className="absolute top-3 right-3 px-2.5 py-1 text-[9px] font-bold uppercase bg-red-500/90 text-white rounded">
            Out of Stock
          </span>
        ) : isLowStock ? (
          <span className="absolute top-3 right-3 px-2.5 py-1 text-[9px] font-bold uppercase bg-amber-500/90 text-white rounded animate-pulse-slow">
            Only {product.stock} left
          </span>
        ) : null}
      </div>

      {/* Info Body */}
      <div className="flex flex-col flex-1 p-5 bg-slate-950/25">
        <h3 className="text-sm font-bold text-slate-100 line-clamp-1 group-hover:text-blue-400 transition-colors uppercase tracking-wider font-serif-brand">
          {product.name}
        </h3>

        <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed flex-1">
          {product.description}
        </p>

        {/* Price & Action Footer */}
        <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-900">
          <div>
            <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Price</span>
            <span className="text-base font-extrabold text-white">
              {formatCurrency(product.price)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className={`flex items-center justify-center gap-1 px-3 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all duration-300 ${isOutOfStock
                  ? 'bg-slate-950 border border-slate-900 text-slate-650 cursor-not-allowed'
                  : 'bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 active:scale-95'
                }`}
              title="Add to Cart"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              Add
            </button>

            <button
              onClick={handleBuyNow}
              disabled={isOutOfStock}
              className={`flex items-center justify-center gap-1.5 px-4 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all duration-300 ${isOutOfStock
                  ? 'bg-slate-950 border border-slate-900 text-slate-650 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/15 active:scale-95'
                }`}
              title="Buy Now"
            >
              <CreditCard className="w-3.5 h-3.5" />
              Buy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
