import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { ProductDetail } from './pages/ProductDetail';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { Orders } from './pages/Orders';
import { Login } from './pages/Login';
import { AdminLayout } from './components/AdminLayout';
import { Dashboard as AdminDashboard } from './pages/admin/Dashboard';
import { Products as AdminProducts } from './pages/admin/Products';
import { Orders as AdminOrders } from './pages/admin/Orders';
import { ShippingSettings } from './pages/admin/ShippingSettings';
import type { Product } from './types';

const MainAppContent: React.FC = () => {
  const { user } = useAuth();
  const { clearCart, addToCart } = useCart();
  const [currentView, setCurrentView] = useState<string>('shop');
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [currentAdminView, setCurrentAdminView] = useState<string>('dashboard');

  const handleViewDetails = (id: number) => {
    setSelectedProductId(id);
    setCurrentView('product-detail');
  };

  const handleBackToShop = () => {
    setSelectedProductId(null);
    setCurrentView('shop');
  };

  const handleBuyNow = (product: Product, quantity: number = 1) => {
    clearCart();
    addToCart(product, quantity);
    setCurrentView('checkout');
  };

  // Render Admin Panels
  if (currentView.startsWith('admin-') && user?.role === 'admin') {
    return (
      <AdminLayout
        currentAdminView={currentAdminView}
        setCurrentAdminView={setCurrentAdminView}
        setCurrentView={setCurrentView}
      >
        {currentAdminView === 'dashboard' && <AdminDashboard />}
        {currentAdminView === 'products' && <AdminProducts />}
        {currentAdminView === 'orders' && <AdminOrders />}
        {currentAdminView === 'settings' && <ShippingSettings />}
      </AdminLayout>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#0b0f19]">
      <Header
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        currentView={currentView}
        setCurrentView={setCurrentView}
      />
      
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {currentView === 'shop' && (
          <Home searchTerm={searchTerm} onViewDetails={handleViewDetails} onBuyNow={handleBuyNow} />
        )}
        
        {currentView === 'product-detail' && selectedProductId !== null && (
          <ProductDetail productId={selectedProductId} onBack={handleBackToShop} onBuyNow={handleBuyNow} />
        )}
        
        {currentView === 'cart' && (
          <Cart 
            onCheckout={() => setCurrentView('checkout')} 
            onContinueShopping={handleBackToShop} 
          />
        )}
        
        {currentView === 'checkout' && (
          <Checkout
            onBackToCart={() => setCurrentView('cart')}
            onSuccessBackToShop={handleBackToShop}
            onViewOrders={() => setCurrentView('orders')}
          />
        )}
        
        {currentView === 'orders' && (
          <Orders onBackToShop={handleBackToShop} />
        )}
        
        {currentView === 'login' && (
          <Login onSuccess={handleBackToShop} />
        )}
      </main>

      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <MainAppContent />
      </CartProvider>
    </AuthProvider>
  );
}
