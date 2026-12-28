import { configureStore } from '@reduxjs/toolkit';
import productsReducer from './slices/productsSlice';
import cartReducer from './slices/cartSlice';
import type { CartItem } from '../types/products';

const CART_STORAGE_KEY = 'mini-shop-cart';

function loadCartFromStorage(): CartItem[] {
  try {
    const serialized = localStorage.getItem(CART_STORAGE_KEY);
    if (!serialized) return [];
    const parsed = JSON.parse(serialized);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.warn('Can not read cart from localStorage:', error);
    return [];
  }
}

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
  },
  preloadedState: {
    cart: {
      items: loadCartFromStorage(),
      isOpen: false,
    },
  },
});

let previousCartItems = store.getState().cart.items;

store.subscribe(() => {
  const currentCartItems = store.getState().cart.items;
  if (currentCartItems !== previousCartItems) {
    previousCartItems = currentCartItems;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(currentCartItems));
    } catch (error) {
      console.warn('can not save cart to localStorage:', error);
    }
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
