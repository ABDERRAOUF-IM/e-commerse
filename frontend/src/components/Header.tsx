import React, { useState } from 'react';
import { ShoppingBag, User, LayoutDashboard, LogOut, Search, Menu, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
  onSearchChange?: (val: string) => void;
  searchTerm?: string;
  currentView: string;
  setCurrentView: (view: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  onSearchChange, 
  searchTerm = '', 
  currentView, 
  setCurrentView 
}) => {
  const { cartCount } = useCart();
  const { user, logout, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (view: string) => {
    setCurrentView(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full glass border-b border-slate-900 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo with Image */}
          <div className="flex items-center">
            <button 
              onClick={() => handleNavClick('shop')} 
              className="flex items-center gap-3 text-2xl font-bold tracking-tight text-white focus:outline-none"
            >
              <img 
                src="/logo.jpg" 
                alt="ORA DESIGN" 
                className="h-9 w-9 rounded-full object-cover border border-slate-800 shadow-md shadow-black/40" 
              />
              <span className="font-serif-brand font-bold tracking-widest text-lg bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent hidden sm:inline-block">
                ORA
              </span>
            </button>
          </div>

          {/* Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            {onSearchChange && currentView === 'shop' && (
              <div className="relative w-full">
                <input
                  type="text"
                  placeholder="Search premium collections..."
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="w-full bg-slate-950/60 border border-slate-900 rounded-lg py-2 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-slate-500" />
                </div>
              </div>
            )}
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            <button 
              onClick={() => handleNavClick('shop')} 
              className={`text-sm font-semibold tracking-wider transition-colors uppercase ${currentView === 'shop' ? 'text-blue-400' : 'text-slate-300 hover:text-white'}`}
            >
              Shop
            </button>

            {user && (
              <button 
                onClick={() => handleNavClick('orders')} 
                className={`text-sm font-semibold tracking-wider transition-colors uppercase ${currentView === 'orders' ? 'text-blue-400' : 'text-slate-300 hover:text-white'}`}
              >
                Orders
              </button>
            )}

            {isAdmin && (
              <button 
                onClick={() => handleNavClick('admin-dashboard')} 
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-950 border border-blue-500/30 rounded-lg text-xs text-blue-400 font-bold uppercase tracking-wider hover:bg-slate-900 transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Admin
              </button>
            )}

            {/* Cart Button */}
            <button 
              onClick={() => handleNavClick('cart')} 
              className={`relative p-2.5 rounded-full hover:bg-slate-900/60 text-slate-300 hover:text-white transition-colors ${currentView === 'cart' ? 'text-blue-400 bg-slate-900/60' : ''}`}
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white ring-2 ring-slate-950 shadow-lg shadow-blue-600/30">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Login/Logout */}
            {user ? (
              <div className="flex items-center gap-3 pl-3 border-l border-slate-900">
                <div className="text-right">
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">MEMBER</p>
                  <p className="text-sm font-bold text-slate-200">{user.name.split(' ')[0]}</p>
                </div>
                <button 
                  onClick={logout} 
                  title="Logout"
                  className="p-2 rounded-lg hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => handleNavClick('login')} 
                className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-950 bg-slate-100 hover:bg-white px-5 py-2.5 rounded shadow-lg transition-all"
              >
                <User className="w-3.5 h-3.5" />
                Sign In
              </button>
            )}
          </nav>

          {/* Mobile Actions */}
          <div className="md:hidden flex items-center gap-4">
            <button 
              onClick={() => handleNavClick('cart')} 
              className="relative p-2 text-slate-300"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-blue-600 text-[9px] font-bold text-white ring-1 ring-slate-950">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-400 hover:text-white focus:outline-none"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden glass border-b border-slate-900 px-4 pt-2 pb-4 space-y-2">
          {onSearchChange && currentView === 'shop' && (
            <div className="relative w-full mb-3">
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-900 rounded-lg py-2 pl-10 pr-4 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-500" />
              </div>
            </div>
          )}

          <button
            onClick={() => handleNavClick('shop')}
            className={`block w-full text-left px-3 py-2 rounded-lg text-base font-semibold uppercase tracking-wider ${currentView === 'shop' ? 'bg-blue-900/20 text-blue-400' : 'text-slate-300 hover:bg-slate-900/60'}`}
          >
            Shop
          </button>

          {user && (
            <button
              onClick={() => handleNavClick('orders')}
              className={`block w-full text-left px-3 py-2 rounded-lg text-base font-semibold uppercase tracking-wider ${currentView === 'orders' ? 'bg-blue-900/20 text-blue-400' : 'text-slate-300 hover:bg-slate-900/60'}`}
            >
              Orders
            </button>
          )}

          {isAdmin && (
            <button
              onClick={() => handleNavClick('admin-dashboard')}
              className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg text-base font-semibold uppercase tracking-wider text-blue-400 hover:bg-slate-900/60"
            >
              <LayoutDashboard className="w-4 h-4" />
              Admin Panel
            </button>
          )}

          {user ? (
            <div className="border-t border-slate-900 pt-2 mt-2">
              <div className="px-3 py-2">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">MEMBER</p>
                <p className="text-sm font-semibold text-slate-300">{user.name}</p>
                <p className="text-xs text-slate-400">{user.email}</p>
              </div>
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg text-base font-semibold text-red-400 hover:bg-slate-900/60"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={() => handleNavClick('login')}
              className="flex items-center justify-center gap-2 w-full mt-2 bg-slate-100 text-slate-950 hover:bg-white px-4 py-2.5 rounded text-base font-bold uppercase tracking-wider"
            >
              <User className="w-4 h-4" />
              Sign In
            </button>
          )}
        </div>
      )}
    </header>
  );
};
