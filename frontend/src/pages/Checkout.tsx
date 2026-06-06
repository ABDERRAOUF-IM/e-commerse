import React, { useState, useEffect } from 'react';
import { ShieldCheck, ArrowLeft, ShoppingBag, CheckCircle, AlertCircle, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { formatCurrency } from '../utils/currency';
import type { Order, ShippingOption } from '../types';

interface CheckoutProps {
  onBackToCart: () => void;
  onSuccessBackToShop: () => void;
  onViewOrders: () => void;
}

export const Checkout: React.FC<CheckoutProps> = ({
  onBackToCart,
  onSuccessBackToShop,
  onViewOrders
}) => {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();

  // Input states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [shippingMethod, setShippingMethod] = useState<string>('home');

  // Status states
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  // Fetch customizable shipping options from database
  useEffect(() => {
    const fetchShippingOptions = async () => {
      try {
        const data = await api.get<ShippingOption[]>('/shipping-options');
        setShippingOptions(data);
        if (data.length > 0) {
          const defaultOpt = data.find(o => o.key === 'home') || data[0];
          setShippingMethod(defaultOpt.key);
        }
      } catch (err) {
        console.error('Failed to retrieve shipping options:', err);
      }
    };
    fetchShippingOptions();
  }, []);

  // Pre-fill values if user is logged in
  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  const activeShippingOpt = shippingOptions.find(o => o.key === shippingMethod);
  const selectedShippingCost = activeShippingOpt ? activeShippingOpt.price : 0;
  const finalTotal = cartTotal + selectedShippingCost;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);
    setError('');

    const shippingLabel = activeShippingOpt ? `${activeShippingOpt.name} (+${formatCurrency(activeShippingOpt.price)})` : shippingMethod;
    const fullAddress = `${address} | Method: ${shippingLabel}`;

    const payload = {
      customer_name: name,
      customer_email: email,
      customer_phone: phone,
      shipping_address: fullAddress,
      items: cart.map(item => ({
        product_id: item.product.id,
        quantity: item.quantity
      }))
    };

    try {
      const data = await api.post<Order>('/orders/checkout', payload);
      setCreatedOrder({
        ...data,
        total_amount: data.total_amount + selectedShippingCost
      });
      clearCart();
    } catch (err: any) {
      setError(err.message || 'Failed to place order. Please check stock levels.');
    } finally {
      setSubmitting(false);
    }
  };

  // Success Screen
  if (createdOrder) {
    return (
      <div className="py-16 flex flex-col items-center justify-center max-w-lg mx-auto text-center animate-fadeIn font-sans">
        <div className="relative inline-block mb-6">
          <div className="absolute inset-0 bg-green-500/20 blur-xl rounded-full"></div>
          <div className="relative p-5 bg-green-500/15 border border-green-500/30 rounded-full text-green-400">
            <CheckCircle className="w-16 h-16" />
          </div>
        </div>

        <h1 className="text-3xl font-extrabold text-white font-serif-brand tracking-wider uppercase">Order Placed!</h1>
        <p className="text-slate-400 text-xs mt-2 max-w-sm leading-relaxed">
          Your order has been placed. Payment will be collected in Cash upon delivery.
        </p>

        {/* Order Details Card */}
        <div className="glass w-full rounded-3xl p-6 border border-slate-900 my-8 text-left space-y-4">
          <div className="flex justify-between items-center border-b border-slate-900 pb-3">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Order Reference</span>
            <span className="text-sm font-extrabold text-blue-400">#ORA-{createdOrder.id}</span>
          </div>

          <div className="space-y-2.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Customer Name:</span>
              <span className="text-slate-300 font-semibold">{createdOrder.customer_name}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Phone Number:</span>
              <span className="text-slate-300 font-medium">{createdOrder.customer_phone}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Destination & Method:</span>
              <span className="text-slate-300 text-right max-w-[240px] truncate" title={createdOrder.shipping_address}>
                {createdOrder.shipping_address}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Status:</span>
              <span className="text-amber-400 font-bold uppercase tracking-wider text-[10px]">Cash on Delivery</span>
            </div>
          </div>

          <div className="flex justify-between items-center pt-3 border-t border-slate-900">
            <span className="text-sm font-semibold text-slate-300">Total Price</span>
            <span className="text-xl font-black text-white">{formatCurrency(createdOrder.total_amount)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 w-full">
          <button
            onClick={onSuccessBackToShop}
            className="flex-1 bg-slate-950 border border-slate-900 hover:bg-slate-900 text-slate-200 font-bold text-xs uppercase tracking-wider py-4 rounded transition-all"
          >
            Back to Shop
          </button>
          {user && (
            <button
              onClick={onViewOrders}
              className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider py-4 rounded shadow-lg shadow-blue-600/15 transition-all"
            >
              Order History
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="pb-16 space-y-8 animate-fadeIn font-sans">
      {/* Back to Cart Link */}
      <button
        onClick={onBackToCart}
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Cart
      </button>

      <div>
        <h1 className="text-3xl font-extrabold text-white font-serif-brand uppercase tracking-wider">Confirm Your Order</h1>
        <p className="text-slate-400 text-xs mt-1">Please enter your shipping information. Payment is Cash on Delivery.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Form */}
          <div className="glass p-6 md:p-8 rounded-3xl border border-slate-900 space-y-6">
            <h2 className="text-base font-bold text-white uppercase tracking-widest font-serif-brand flex items-center gap-2.5">
              <span className="p-1.5 bg-blue-600/25 text-blue-400 rounded">
                <ShoppingBag className="w-4 h-4" />
              </span>
              Shipping & Contact Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-505 font-bold uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-900 rounded px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] text-slate-505 font-bold uppercase tracking-wider">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-900 rounded px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-[10px] text-slate-505 font-bold uppercase tracking-wider">Phone Number</label>
                <input
                  type="tel"
                  required
                  placeholder="+213 555 00 00 00"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-900 rounded px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-[10px] text-slate-505 font-bold uppercase tracking-wider">Shipping Address (City, Street)</label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. 15 Rue Didouche Mourad, Algiers"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-900 rounded px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>
            </div>
          </div>

          {/* Dynamic Shipping Options */}
          {shippingOptions.length > 0 && (
            <div className="glass p-6 md:p-8 rounded-3xl border border-slate-900 space-y-6">
              <h2 className="text-base font-bold text-white uppercase tracking-widest font-serif-brand flex items-center gap-2.5">
                <span className="p-1.5 bg-blue-600/25 text-blue-400 rounded">
                  <Truck className="w-4 h-4" />
                </span>
                Select Delivery Option
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {shippingOptions.map((option) => (
                  <label key={option.id} className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${shippingMethod === option.key
                      ? 'bg-blue-600/10 border-blue-500 text-white'
                      : 'bg-slate-950/40 border-slate-900 text-slate-400 hover:border-slate-800'
                    }`}>
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shippingMethod"
                        checked={shippingMethod === option.key}
                        onChange={() => setShippingMethod(option.key)}
                        className="text-blue-500 focus:ring-blue-550/20"
                      />
                      <div>
                        <span className="font-bold text-sm block">{option.name}</span>
                        <span className="text-[10px] text-slate-500">{option.description}</span>
                      </div>
                    </div>
                    <span className="font-extrabold text-sm text-blue-400">+{formatCurrency(option.price)}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Summary */}
        <div className="space-y-6">
          <div className="glass p-6 rounded-3xl border border-slate-900 space-y-6">
            <h3 className="text-base font-bold text-white uppercase tracking-widest font-serif-brand border-b border-slate-900 pb-3">Summary</h3>

            <div className="max-h-48 overflow-y-auto space-y-3 pr-1">
              {cart.map((item) => (
                <div key={item.product.id} className="flex justify-between items-center gap-4 text-xs">
                  <div className="flex items-center gap-2">
                    <img
                      src={item.product.image_url}
                      alt={item.product.name}
                      className="w-8 h-8 object-cover rounded bg-slate-900"
                    />
                    <span className="text-slate-300 font-semibold line-clamp-1">{item.product.name}</span>
                  </div>
                  <span className="text-slate-450 whitespace-nowrap font-medium">
                    {item.quantity} &times; {formatCurrency(item.product.price)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-3 text-xs border-t border-b border-slate-900 py-4">
              <div className="flex justify-between text-slate-505 font-bold uppercase tracking-wider text-[9px]">
                <span>Shipping ({activeShippingOpt ? activeShippingOpt.name.split(' ')[0] : 'Delivery'})</span>
                <span className="text-slate-200">{formatCurrency(selectedShippingCost)}</span>
              </div>
              <div className="flex justify-between text-slate-550 font-bold uppercase tracking-wider text-[9px]">
                <span>Subtotal</span>
                <span className="text-slate-200">{formatCurrency(cartTotal)}</span>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-slate-350 uppercase tracking-wider">Total Price</span>
              <span className="text-2xl font-black text-white">{formatCurrency(finalTotal)}</span>
            </div>

            {error && (
              <div className="flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider py-4 rounded shadow-xl shadow-blue-600/15 hover:shadow-blue-600/25 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300"
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <ShieldCheck className="w-4.5 h-4.5" />
                  Confirm Purchase
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
