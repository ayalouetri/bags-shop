import React, { createContext, useContext, useMemo, useReducer } from 'react';

const CartContext = createContext();

function cartReducer(state, action) {
  switch (action.type) {
    case 'add': {
      const existing = state.items.find(i => i.product._id === action.item.product._id);
      let items;
      if (existing) {
        items = state.items.map(i => i.product._id === action.item.product._id ? { ...i, quantity: i.quantity + action.item.quantity } : i);
      } else {
        items = [...state.items, action.item];
      }
      return { ...state, items };
    }
    case 'remove': {
      return { ...state, items: state.items.filter(i => i.product._id !== action.id) };
    }
    case 'clear': {
      return { items: [] };
    }
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  const value = useMemo(() => ({
    items: state.items,
    addToCart: (product, quantity = 1) => dispatch({ type: 'add', item: { product, quantity } }),
    removeFromCart: (id) => dispatch({ type: 'remove', id }),
    clearCart: () => dispatch({ type: 'clear' }),
    subtotal: state.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
  }), [state.items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
