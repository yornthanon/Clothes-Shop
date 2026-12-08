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

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: (error && error.message) || 'An unexpected display error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#0B0B0D] px-4">
          <div className="max-w-md w-full rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141418] p-7 text-center space-y-4">
            <h1 className="text-xl font-extrabold text-neutral-900 dark:text-white">
              Unable to display this page
            </h1>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">
              {this.state.message}
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.href = '/';
                }}
                className="px-4 py-2 rounded-lg bg-[#FA5A38] hover:bg-[#E04726] text-white text-xs font-semibold"
              >
                Go Home
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-semibold text-neutral-800 dark:text-neutral-200"
              >
                Reload
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
