import React from 'react';
import { LayoutDashboard, ShoppingCart, ShieldAlert, Package, Store, LogOut, ChevronRight, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AdminLayoutProps {
  children: React.ReactNode;
  currentAdminView: string;
  setCurrentAdminView: (view: string) => void;
  setCurrentView: (view: string) => void;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  currentAdminView,
  setCurrentAdminView,
  setCurrentView,
}) => {
  const { user, logout } = useAuth();

  const menuItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products Management', icon: Package },
    { id: 'orders', label: 'Order Tracking', icon: ShoppingCart },
    { id: 'settings', label: 'Shipping Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#050b18] flex flex-col md:flex-row text-slate-100 font-sans">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-950 border-r border-slate-900/60 flex flex-col">
        {/* Brand */}
        <div className="p-6 border-b border-slate-900 flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 text-blue-400" />
          <span className="font-serif-brand font-bold tracking-widest text-base text-white">
            ORA ADMIN
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentAdminView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentAdminView(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  {item.label}
                </div>
                {isActive && <ChevronRight className="w-4 h-4 text-white" />}
              </button>
            );
          })}
        </nav>

        {/* Footer Area */}
        <div className="p-4 border-t border-slate-900 space-y-2">
          <div className="px-4 py-2">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Administrator</p>
            <p className="text-sm font-semibold text-slate-300 truncate">{user?.name}</p>
          </div>
          
          <button
            onClick={() => setCurrentView('shop')}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-colors"
          >
            <Store className="w-4 h-4" />
            Storefront
          </button>
          
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
};
