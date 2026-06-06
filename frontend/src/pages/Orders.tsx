import React, { useState, useEffect } from 'react';
import { ShoppingBag, ArrowLeft, Package, Clock, Eye, AlertCircle } from 'lucide-react';
import { api } from '../utils/api';
import type { Order } from '../types';
import { formatCurrency } from '../utils/currency';

interface OrdersProps {
  onBackToShop: () => void;
}

export const Orders: React.FC<OrdersProps> = ({ onBackToShop }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeOrder, setActiveOrder] = useState<number | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await api.get<Order[]>('/orders/me');
        setOrders(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch order history');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20';
      case 'processing': return 'bg-blue-500/10 text-blue-400 border border-blue-500/20';
      case 'shipped': return 'bg-purple-500/10 text-purple-400 border border-purple-500/20';
      case 'delivered': return 'bg-green-500/10 text-green-400 border border-green-500/20';
      case 'cancelled': return 'bg-red-500/10 text-red-400 border border-red-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border border-slate-500/20';
    }
  };

  return (
    <div className="pb-16 space-y-8 animate-fadeIn">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white font-serif-brand uppercase tracking-wider">Your Order History</h1>
        <p className="text-slate-400 text-xs mt-1">Track and manage past purchases.</p>
      </div>

      {loading && (
        <div className="py-20 flex flex-col items-center justify-center">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 mt-4 font-semibold text-xs">Retrieving your orders...</p>
        </div>
      )}

      {error && (
        <div className="flex flex-col items-center justify-center py-12 text-slate-400 glass rounded-2xl border border-red-500/10">
          <AlertCircle className="w-12 h-12 text-red-500/80 mb-3 animate-pulse" />
          <p className="font-semibold text-red-400 mb-1">Failed to Load Orders</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="py-16 flex flex-col items-center justify-center text-center max-w-md mx-auto">
          <div className="p-5 bg-slate-900 rounded-full mb-6">
            <Package className="w-12 h-12 text-slate-500" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2 font-serif-brand uppercase tracking-wider">No orders placed yet</h2>
          <p className="text-slate-400 text-xs mb-8">
            You haven't ordered anything yet. Once you complete checkout, your transaction receipts will appear here.
          </p>
          <button
            onClick={onBackToShop}
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-950 bg-slate-100 hover:bg-white px-6 py-3.5 rounded shadow-lg"
          >
            <ArrowLeft className="w-4 h-4" />
            Explore Storefront
          </button>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="space-y-4 max-w-4xl">
          {orders.map((order) => {
            const isExpanded = activeOrder === order.id;
            return (
              <div
                key={order.id}
                className="glass rounded-2xl border border-slate-900 overflow-hidden"
              >
                {/* Order Summary Header */}
                <div
                  onClick={() => setActiveOrder(isExpanded ? null : order.id)}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-slate-900/30 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-slate-950 border border-slate-900 rounded text-slate-400">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-white text-base">#ORA-{order.id}</span>
                        <span className={`px-2.5 py-0.5 rounded text-[9px] font-bold uppercase ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-1 font-semibold uppercase tracking-wider">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(order.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6 sm:gap-8 border-t sm:border-t-0 border-slate-900 pt-3 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <span className="text-[9px] text-slate-500 uppercase font-bold block">Total Price</span>
                      <span className="text-base font-black text-white">{formatCurrency(order.total_amount)}</span>
                    </div>

                    <button className="flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300">
                      <Eye className="w-4 h-4" />
                      {isExpanded ? 'Collapse' : 'Details'}
                    </button>
                  </div>
                </div>

                {/* Expanded Item Details */}
                {isExpanded && (
                  <div className="bg-[#03060d] border-t border-slate-950 p-5 space-y-4">
                    {/* Items Grid */}
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Purchased Items</h4>
                      <div className="divide-y divide-slate-950">
                        {order.order_items.map((item) => (
                          <div key={item.id} className="py-3 flex items-center justify-between gap-4 text-xs">
                            <div className="flex items-center gap-3">
                              <img
                                src={item.product?.image_url}
                                alt={item.product?.name}
                                className="w-12 h-12 object-cover rounded bg-slate-900 border border-slate-800"
                              />
                              <div>
                                <h5 className="font-bold text-slate-200 line-clamp-1">{item.product?.name}</h5>
                              </div>
                            </div>
                            <div className="text-right font-medium">
                              <span className="text-slate-300">
                                {item.quantity} &times; {formatCurrency(item.price)}
                              </span>
                              <span className="text-[10px] text-slate-500 block">
                                {formatCurrency(item.quantity * item.price)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Shipping Info */}
                    <div className="border-t border-slate-950 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-500 block font-bold uppercase tracking-wider mb-1">Shipping Details</span>
                        <p className="text-slate-300 font-semibold">{order.customer_name}</p>
                        <p className="text-slate-400 mt-0.5">{order.customer_phone}</p>
                        <p className="text-slate-400">{order.customer_email}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block font-bold uppercase tracking-wider mb-1">Destination Address</span>
                        <p className="text-slate-400 leading-relaxed max-w-[280px]">
                          {order.shipping_address}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
