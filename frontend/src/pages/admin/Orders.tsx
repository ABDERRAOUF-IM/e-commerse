import React, { useState, useEffect } from 'react';
import { ShoppingCart, RefreshCw, Clock, Eye, AlertCircle } from 'lucide-react';
import { api } from '../../utils/api';
import type { Order } from '../../types';
import { formatCurrency } from '../../utils/currency';

export const Orders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeOrder, setActiveOrder] = useState<number | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get<Order[]>('/orders');
      setOrders(data);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId: number, nextStatus: string) => {
    try {
      const updated = await api.put<Order>(`/orders/${orderId}/status`, { status: nextStatus });
      setOrders(prev => prev.map(o => o.id === orderId ? updated : o));
    } catch (err: any) {
      alert(err.message || 'Failed to update order status');
    }
  };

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
    <div className="space-y-10 animate-fadeIn font-sans">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white uppercase tracking-wider font-serif-brand">Order Tracking</h1>
          <p className="text-xs text-slate-500 mt-1">Monitor shipments, pending payments, and customer purchases.</p>
        </div>

        <button
          onClick={fetchOrders}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-950 border border-slate-900 hover:border-slate-800 rounded text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-white transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {loading && (
        <div className="py-20 flex flex-col items-center justify-center">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-400 mt-4 font-semibold text-xs">Retrieving order lists...</p>
        </div>
      )}

      {error && (
        <div className="flex flex-col items-center justify-center py-12 text-slate-400 glass rounded-2xl border border-red-500/10">
          <AlertCircle className="w-12 h-12 text-red-500/80 mb-3 animate-pulse" />
          <p className="font-semibold text-red-400 mb-1">Failed to Load Orders</p>
          <p className="text-sm mb-4">{error}</p>
          <button
            onClick={fetchOrders}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 border border-slate-800 rounded text-xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry
          </button>
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="py-16 text-center max-w-md mx-auto glass rounded-2xl p-6">
          <ShoppingCart className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-lg font-bold text-slate-300">No orders placed yet</p>
          <p className="text-xs text-slate-500 mt-1 font-medium">Orders will appear here once checkout flows are completed on the storefront.</p>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="space-y-4">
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
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-slate-900/20 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-400 shrink-0">
                      <ShoppingCart className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-white text-base">#ORA-{order.id}</span>
                        <span className="text-xs text-slate-500 font-medium">by {order.customer_name}</span>
                        {order.user_id ? (
                          <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[9px] font-bold border border-blue-500/20">
                            Member
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded bg-slate-900 text-slate-450 text-[9px] font-bold border border-slate-800">
                            Guest
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 font-semibold uppercase tracking-wider">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(order.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between md:justify-end gap-6 md:gap-8 border-t md:border-t-0 border-slate-900 pt-3 md:pt-0">
                    {/* Status Dropdown Selector */}
                    <div onClick={(e) => e.stopPropagation()} className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 hidden sm:inline font-bold uppercase tracking-wider">Status:</span>
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className={`text-[10px] uppercase tracking-wider font-bold py-1.5 px-3 rounded focus:outline-none ${getStatusColor(order.status)}`}
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>

                    <div className="text-left md:text-right font-medium">
                      <span className="text-[9px] text-slate-550 font-bold block uppercase tracking-wider">Total</span>
                      <span className="text-base font-black text-white">{formatCurrency(order.total_amount)}</span>
                    </div>

                    <button className="flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300">
                      <Eye className="w-4 h-4" />
                      {isExpanded ? 'Hide' : 'Details'}
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="bg-[#03060d] border-t border-slate-950 p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                      {/* Customer Info Card */}
                      <div className="p-4 bg-slate-950 rounded-2xl border border-slate-900/80 space-y-2.5 text-xs">
                        <h4 className="font-bold text-slate-500 uppercase tracking-widest mb-1">Customer Info</h4>
                        <div className="space-y-1 font-medium">
                          <p className="text-slate-200 font-semibold">{order.customer_name}</p>
                          <p className="text-slate-400">Email: {order.customer_email}</p>
                          <p className="text-slate-400">Phone: {order.customer_phone}</p>
                        </div>
                      </div>

                      {/* Shipping Destination */}
                      <div className="p-4 bg-slate-950 rounded-2xl border border-slate-900/80 space-y-2.5 text-xs md:col-span-2">
                        <h4 className="font-bold text-slate-500 uppercase tracking-widest mb-1">Shipping Destination</h4>
                        <p className="text-slate-300 leading-relaxed font-semibold">
                          {order.shipping_address}
                        </p>
                      </div>
                    </div>

                    {/* Order Line Items */}
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Line Items</h4>
                      <div className="border border-slate-900 rounded-2xl overflow-hidden divide-y divide-slate-950 bg-slate-950/20">
                        {order.order_items.map((item) => (
                          <div key={item.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                            <div className="flex items-center gap-3">
                              <img
                                src={item.product?.image_url}
                                alt={item.product?.name}
                                className="w-10 h-10 object-cover rounded bg-slate-900 border border-slate-800"
                              />
                              <div>
                                <h5 className="font-bold text-slate-200 line-clamp-1 max-w-[200px]" title={item.product?.name}>
                                  {item.product?.name}
                                </h5>
                              </div>
                            </div>
                            <div className="text-right flex items-center gap-6 font-medium">
                              <div>
                                <span className="text-slate-350">
                                  {item.quantity} &times; {formatCurrency(item.price)}
                                </span>
                              </div>
                              <div className="min-w-[60px]">
                                <span className="text-slate-200 font-black text-sm block">
                                  {formatCurrency(item.quantity * item.price)}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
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
