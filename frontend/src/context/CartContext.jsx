import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('r1_shopping_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Direct buy item or checkout target state: if set, checkout focuses on this or whole cart
  const [checkoutItem, setCheckoutItem] = useState(() => {
    try {
      const saved = localStorage.getItem('r1_checkout_item');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('r1_shopping_cart', JSON.stringify(cartItems));
    } catch (e) {
      console.error('Failed to save cart to localStorage', e);
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      if (checkoutItem) {
        localStorage.setItem('r1_checkout_item', JSON.stringify(checkoutItem));
      } else {
        localStorage.removeItem('r1_checkout_item');
      }
    } catch (e) {
      console.error('Failed to save checkout item', e);
    }
  }, [checkoutItem]);

  const addToCart = (product, quantity = 1) => {
    if (!product) return;
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev, 
        {
          id: product.id,
          name: product.name,
          sku: product.partNumber || product.sku || `R1-PROD-${product.id}`,
          price: product.priceNum || parseFloat(String(product.price || '0').replace(/[^0-9.]/g, '')) || 0,
          formattedPrice: product.price || `₱${(product.priceNum || 0).toLocaleString()}`,
          image: product.image || product.primary_image || product.image_url || '/images/products/pulley-set.png',
          model: product.model || product.fitmentSummary || 'Universal Scooter Fitment',
          quantity
        }
      ];
    });
  };

  // Direct Buy: sets direct checkout item without requiring full cart, or prepares direct checkout
  const buyNow = (product, quantity = 1) => {
    if (!product) return;
    const item = {
      id: product.id,
      name: product.name,
      sku: product.partNumber || product.sku || `R1-PROD-${product.id}`,
      price: product.priceNum || parseFloat(String(product.price || '0').replace(/[^0-9.]/g, '')) || 0,
      formattedPrice: product.price || `₱${(product.priceNum || 0).toLocaleString()}`,
      image: product.image || product.primary_image || product.image_url || '/images/products/pulley-set.png',
      model: product.model || product.fitmentSummary || 'Universal Scooter Fitment',
      quantity
    };
    setCheckoutItem(item);
    // Also ensure cart drawer is closed
    setIsCartOpen(false);
    return item;
  };

  const clearCheckoutItem = () => {
    setCheckoutItem(null);
  };

  const removeFromCart = (productId) => {
    setCartItems(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, delta) => {
    setCartItems(prev => {
      return prev.map(item => {
        if (item.id === productId) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean);
    });
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const totalCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      buyNow,
      checkoutItem,
      setCheckoutItem,
      clearCheckoutItem,
      removeFromCart,
      updateQuantity,
      clearCart,
      totalCount,
      totalAmount,
      isCartOpen,
      setIsCartOpen
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
