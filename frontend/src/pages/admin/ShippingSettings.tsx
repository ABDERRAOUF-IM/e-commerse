import React, { useState, useEffect } from 'react';
import { Save, RefreshCw, AlertTriangle, ShieldCheck } from 'lucide-react';
import { api } from '../../utils/api';
import type { ShippingOption } from '../../types';

export const ShippingSettings: React.FC = () => {
  const [options, setOptions] = useState<ShippingOption[]>([]);
  const [prices, setPrices] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fetchOptions = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.get<ShippingOption[]>('/shipping-options');
      setOptions(data);
      const priceMap: Record<string, string> = {};
      data.forEach((o) => {
        priceMap[o.key] = o.price.toString();
      });
      setPrices(priceMap);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch shipping options');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOptions();
  }, []);

  const handlePriceChange = (key: string, value: string) => {
    setPrices((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (key: string) => {
    setSubmitting(key);
    setSuccess(null);
    const priceNum = parseFloat(prices[key]);
    
    if (isNaN(priceNum) || priceNum < 0) {
      alert('Price must be a positive number');
      setSubmitting(null);
      return;
    }

    try {
      const updated = await api.put<ShippingOption>(`/shipping-options/${key}`, { price: priceNum });
      setOptions((prev) => prev.map((o) => (o.key === key ? updated : o)));
      setSuccess(key);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to save shipping price');
    } finally {
      setSubmitting(null);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-400 mt-4 font-semibold text-xs">Loading shipping settings...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-500/10 border border-red-500/20 text-red-400 rounded-2xl flex flex-col items-center justify-center text-center">
        <AlertTriangle className="w-10 h-10 mb-2" />
        <h4 className="font-bold">Error</h4>
        <p className="text-sm mt-1 mb-4">{error}</p>
        <button 
          onClick={fetchOptions}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 border border-slate-800 rounded text-xs font-bold"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-fadeIn font-sans">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-900 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white uppercase tracking-wider font-serif-brand">Shipping Settings</h1>
          <p className="text-xs text-slate-500 mt-1">Configure delivery methods and active pricing.</p>
        </div>
      </div>

      {/* Shipping Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {options.map((option) => {
          const isSaving = submitting === option.key;
          const isSaved = success === option.key;
          return (
            <div key={option.id} className="glass p-6 rounded-3xl border border-slate-900 space-y-6">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-serif-brand">
                  {option.name}
                </h3>
                <p className="text-xs text-slate-500 mt-1">{option.description}</p>
              </div>

              {/* Price Editor Field */}
              <div className="space-y-2">
                <label className="text-[10px] text-slate-505 font-bold uppercase tracking-wider">
                  Delivery Price ($)
                </label>
                <div className="flex items-center gap-4">
                  <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-550 text-sm font-semibold">
                      $
                    </span>
                    <input
                      type="number"
                      step="0.5"
                      value={prices[option.key] || ''}
                      onChange={(e) => handlePriceChange(option.key, e.target.value)}
                      className="w-full bg-slate-950 border border-slate-900 rounded px-8 py-3 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <button
                    onClick={() => handleSave(option.key)}
                    disabled={isSaving}
                    className={`flex items-center gap-2 px-5 py-3 rounded text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                      isSaved
                        ? 'bg-green-600 text-white'
                        : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/10 active:scale-95 disabled:opacity-40'
                    }`}
                  >
                    {isSaving ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : isSaved ? (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        Saved
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Save Price
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
