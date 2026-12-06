import React, { useState } from 'react';
import { AdminPage } from './features/admin/AdminPage.jsx';
import { AuthProvider } from './features/auth/AuthContext.jsx';
import { LoginPage } from './features/auth/LoginPage.jsx';
import { RegisterPage } from './features/auth/RegisterPage.jsx';
import { CartDrawer } from './features/cart/CartDrawer.jsx';
import { CartProvider } from './features/cart/CartContext.jsx';
import { CartPage } from './features/cart/CartPage.jsx';
import { HomePage } from './features/catalog/HomePage.jsx';
import { ProductDetailPage } from './features/catalog/ProductDetailPage.jsx';
import { ShopPage } from './features/catalog/ShopPage.jsx';
import { CheckoutPage } from './features/checkout/CheckoutPage.jsx';
import { OrdersPage } from './features/checkout/OrdersPage.jsx';
import { ThemeProvider } from './features/theme/ThemeContext.jsx';
import { Footer } from './shared/components/Footer.jsx';
import { Header } from './shared/components/Header.jsx';
import { useLocation } from './shared/router.js';

function AppRoutes() {
  const { pathname } = useLocation();
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  if (pathname.startsWith('/admin')) {
    return <AdminPage />;
  }

  let page = null;

  if (pathname === '/' || pathname === '') {
    page = <HomePage onCartAdded={() => setCartDrawerOpen(true)} />;
  } else if (pathname === '/shop') {
    page = <ShopPage onCartAdded={() => setCartDrawerOpen(true)} />;
  } else if (pathname === '/women') {
    page = <ShopPage presetGender="WOMEN" onCartAdded={() => setCartDrawerOpen(true)} />;
  } else if (pathname === '/men') {
    page = <ShopPage presetGender="MEN" onCartAdded={() => setCartDrawerOpen(true)} />;
  } else if (pathname === '/kids') {
    page = <ShopPage presetGender="KIDS" onCartAdded={() => setCartDrawerOpen(true)} />;
  } else if (pathname.startsWith('/product/')) {
    const slugOrId = decodeURIComponent(pathname.slice('/product/'.length));
    page = <ProductDetailPage slugOrId={slugOrId} onCartAdded={() => setCartDrawerOpen(true)} />;
  } else if (pathname === '/cart') {
    page = <CartPage />;
  } else if (pathname === '/checkout') {
    page = <CheckoutPage />;
  } else if (pathname === '/orders' || pathname === '/account') {
    page = <OrdersPage />;
  } else if (pathname === '/login') {
    page = <LoginPage />;
  } else if (pathname === '/register') {
    page = <RegisterPage />;
  } else {
    page = <HomePage onCartAdded={() => setCartDrawerOpen(true)} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0B0B0D] text-neutral-900 dark:text-neutral-100">
      <Header onOpenCartDrawer={() => setCartDrawerOpen(true)} />
      <main className="flex-1">{page}</main>
      <Footer />
      <CartDrawer open={cartDrawerOpen} onClose={() => setCartDrawerOpen(false)} />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <AppRoutes />
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
