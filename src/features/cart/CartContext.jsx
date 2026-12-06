import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext.jsx';
import { apiRequest } from '../../shared/api.js';

const CartContext = createContext({
  cart: { id: null, items: [], totalAmount: 0 },
  itemCount: 0,
  loading: false,
  refreshCart: async () => {},
  addToCart: async () => {},
  updateQuantity: async () => {},
  removeItem: async () => {},
});

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ id: null, items: [], totalAmount: 0 });
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart({ id: null, items: [], totalAmount: 0 });
      return;
    }
    try {
      const data = await apiRequest('/api/cart');
      setCart(data || { id: null, items: [], totalAmount: 0 });
    } catch {
      setCart({ id: null, items: [], totalAmount: 0 });
    }
  }, [user]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (variantId, quantity = 1) => {
    setLoading(true);
    try {
      const data = await apiRequest('/api/cart/items', {
        method: 'POST',
        body: { variantId, quantity },
      });
      setCart(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    setLoading(true);
    try {
      const data = await apiRequest(`/api/cart/items/${itemId}`, {
        method: 'PATCH',
        body: { quantity },
      });
      setCart(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (itemId) => {
    setLoading(true);
    try {
      const data = await apiRequest(`/api/cart/items/${itemId}`, {
        method: 'DELETE',
      });
      setCart(data);
      return data;
    } finally {
      setLoading(false);
    }
  };

  const itemCount = (cart.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0);

  return (
    <CartContext.Provider
      value={{ cart, itemCount, loading, refreshCart, addToCart, updateQuantity, removeItem }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
