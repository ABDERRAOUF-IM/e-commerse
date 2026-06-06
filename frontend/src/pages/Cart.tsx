import React from 'react';
import { ShoppingBag, ArrowLeft, Trash2, Plus, Minus, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatCurrency } from '../utils/currency';

interface CartProps {
  onCheckout: () => void;
  onContinueShopping: () => void;
}

export const Cart: React.FC<CartProps> = ({ onCheckout, onContinueShopping }) => {
  const { cart, updateQuantity, removeFromCart, cartTotal } = useCart();

  if (cart.length === 0) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-center max-w-md mx-auto animate-fadeIn">
        <div className="p-5 bg-slate-900 rounded-full mb-6">
          <ShoppingBag className="w-12 h-12 text-slate-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2 font-serif-brand tracking-widest uppercase">Your cart is empty</h2>
        <p className="text-slate-400 text-xs mb-8 leading-relaxed">
          Looks like you haven't added anything to your cart yet. Explore our curated selection of premium accessories and electronics.
        </p>
        <button
          onClick={onContinueShopping}
          className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-950 bg-slate-100 hover:bg-white px-6 py-3.5 rounded shadow-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="pb-16 space-y-8 animate-fadeIn">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white font-serif-brand uppercase tracking-wider">Your Shopping Cart</h1>
        <p className="text-slate-400 text-xs mt-1">Review and manage the items you have added.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left: Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item) => (
            <div
              key={item.product.id}
              className="glass p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-slate-900"
            >
              {/* Product Info */}
              <div className="flex items-center gap-4">
                <img
                  src={item.product.image_url}
                  alt={item.product.name}
                  className="w-20 h-20 object-cover rounded-xl bg-slate-950 border border-slate-900"
                />
                <div>
                  <h3 className="text-sm font-bold text-white line-clamp-1 uppercase tracking-wider font-serif-brand">{item.product.name}</h3>
                  <span className="text-sm font-extrabold text-blue-400 block mt-1">{formatCurrency(item.product.price)}</span>
                </div>
              </div>

              {/* Quantity Adjuster & Delete */}
              <div className="flex items-center justify-between w-full sm:w-auto gap-6 sm:gap-4 border-t sm:border-t-0 border-slate-900 pt-3 sm:pt-0">
                <div className="flex items-center justify-between bg-slate-950 border border-slate-900 rounded p-1 w-28">
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                    className="p-1 text-slate-400 hover:text-white transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-bold text-white text-sm">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                    disabled={item.quantity >= item.product.stock}
                    className="p-1 text-slate-400 hover:text-white disabled:opacity-30 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-right hidden sm:block min-w-[80px]">
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block">Total</span>
                  <span className="text-sm font-bold text-white">{formatCurrency(item.product.price * item.quantity)}</span>
                </div>

                <button
                  onClick={() => removeFromCart(item.product.id)}
                  className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-all"
                  title="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {/* Back Action */}
          <button
            onClick={onContinueShopping}
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white pt-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Continue Shopping
          </button>
        </div>

        {/* Right: Order Summary Card */}
        <div className="space-y-6">
          <div className="glass p-6 rounded-3xl border border-slate-900 space-y-6">
            <h3 className="text-base font-bold text-white uppercase tracking-widest font-serif-brand">Order Summary</h3>

            <div className="space-y-3 text-xs border-b border-slate-900 pb-5">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span>
                <span className="text-slate-200">{formatCurrency(cartTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Shipping</span>
                <span className="text-green-400 font-semibold">Free</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Taxes</span>
                <span className="text-slate-200">{formatCurrency(0)}</span>
              </div>
            </div>

            <div className="flex justify-between items-end">
              <div>
                <span className="text-[9px] text-slate-500 font-bold block uppercase tracking-wider">Total</span>
                <span className="text-2xl font-black text-white">{formatCurrency(cartTotal)}</span>
              </div>
              <span className="text-[9px] text-green-400 font-bold px-2 py-1 bg-green-500/10 border border-green-500/20 rounded">
                TAX INCL.
              </span>
            </div>

            <button
              onClick={onCheckout}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider py-4 rounded shadow-xl shadow-blue-600/15 hover:shadow-blue-600/25 active:scale-95 transition-all duration-300"
            >
              Checkout Order
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Secure checkout info */}
          <div className="flex items-start gap-3 p-4 bg-slate-950/30 rounded-2xl border border-slate-900">
            <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0" />
            <div className="text-[10px] text-slate-400 leading-relaxed">
              <span className="font-bold text-slate-200 block mb-0.5 uppercase tracking-wider">Secure Checkout</span>
              We run industry standard SSL encryption to safeguard all transaction requests.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
