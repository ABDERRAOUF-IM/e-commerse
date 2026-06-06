import React, { useState, useEffect } from 'react';
import { DollarSign, ShoppingCart, Package, Users, AlertTriangle, RefreshCcw } from 'lucide-react';
import { api } from '../../utils/api';
import type { DashboardStats } from '../../types';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get<DashboardStats>('/admin/stats');
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 mt-4 font-semibold text-xs">Aggregating database statistics...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="p-6 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl flex flex-col items-center justify-center text-center">
        <AlertTriangle className="w-10 h-10 mb-2" />
        <h4 className="font-bold">Stats Fetch Error</h4>
        <p className="text-sm mt-1 mb-4">{error}</p>
        <button 
          onClick={fetchStats}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 border border-slate-800 rounded text-xs font-bold uppercase tracking-wider text-slate-350 hover:text-white"
        >
          <RefreshCcw className="w-3.5 h-3.5" />
          Retry
        </button>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Revenue', value: `$${stats.total_sales.toFixed(2)}`, icon: DollarSign, color: 'text-green-400 bg-green-500/10 border-green-500/20' },
    { label: 'Total Orders', value: stats.total_orders.toString(), icon: ShoppingCart, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
    { label: 'Total Products', value: stats.total_products.toString(), icon: Package, color: 'text-purple-450 bg-purple-500/10 border-purple-500/20' },
    { label: 'Total Customers', value: stats.total_users.toString(), icon: Users, color: 'text-pink-400 bg-pink-500/10 border-pink-500/20' },
  ];

  return (
    <div className="space-y-10 animate-fadeIn font-sans">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white uppercase tracking-wider font-serif-brand">Dashboard Overview</h1>
          <p className="text-xs text-slate-500 mt-1">Real-time statistics of store operations.</p>
        </div>
        
        <button 
          onClick={fetchStats}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-950 border border-slate-900 hover:border-slate-800 rounded text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-white transition-all"
        >
          <RefreshCcw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="glass p-6 rounded-2xl border border-slate-900 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{card.label}</span>
                <span className="text-2xl font-black text-white block mt-1.5">{card.value}</span>
              </div>
              <div className={`p-3.5 rounded-xl border ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Stats Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Orders Table */}
        <div className="lg:col-span-2 glass rounded-3xl border border-slate-900 p-6 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-900 pb-3 font-serif-brand">
            Recent Transactions
          </h3>
          
          {stats.recent_orders.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No transactions yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-900 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                    <th className="pb-3 pr-2">Reference</th>
                    <th className="pb-3 pr-2">Customer</th>
                    <th className="pb-3 pr-2">Status</th>
                    <th className="pb-3 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/60 font-medium">
                  {stats.recent_orders.map((order) => (
                    <tr key={order.id} className="text-slate-300 hover:bg-slate-900/10">
                      <td className="py-3 font-bold text-blue-400">#ORA-{order.id}</td>
                      <td className="py-3 pr-2 max-w-[120px] truncate">{order.customer_name}</td>
                      <td className="py-3 pr-2">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                          order.status === 'delivered' ? 'bg-green-500/15 text-green-400 border border-green-500/20' :
                          order.status === 'cancelled' ? 'bg-red-500/15 text-red-400 border border-red-500/20' :
                          'bg-yellow-500/15 text-yellow-400 border border-yellow-500/20'
                        }`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 text-right font-extrabold text-white">${order.total_amount.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Indicator Column */}
        <div className="glass rounded-3xl border border-slate-900 p-6 space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-900 pb-3 flex items-center gap-2 font-serif-brand">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Stock Alert
          </h3>

          {stats.low_stock_items.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-xs text-green-400 font-semibold">Inventory Healthy</p>
              <p className="text-[10px] text-slate-500">All products have sufficient stock levels.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.low_stock_items.map((prod) => (
                <div key={prod.id} className="flex justify-between items-center p-3 bg-slate-950/50 border border-slate-900 rounded">
                  <div className="flex items-center gap-2">
                    <img 
                      src={prod.image_url} 
                      alt={prod.name} 
                      className="w-8 h-8 object-cover rounded bg-slate-900 border border-slate-800"
                    />
                    <div>
                      <h4 className="text-xs font-semibold text-slate-200 line-clamp-1 max-w-[120px]">{prod.name}</h4>
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                    prod.stock === 0 ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {prod.stock === 0 ? 'OUT' : `${prod.stock} Left`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
