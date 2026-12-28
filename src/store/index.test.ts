import { describe, it, expect, vi, beforeEach } from 'vitest';
import { addToCart, openCart } from './slices/cartSlice';
import { MOCK_PRODUCTS } from '../mocks/shopMocks';

describe('store localStorage persistence', () => {
  beforeEach(() => {
    vi.resetModules();
    localStorage.clear();
  });

  it('saves cart items to localStorage when cart changes, ignoring isOpen', async () => {
    const { store } = await import('./index');

    store.dispatch(addToCart(MOCK_PRODUCTS[0]));
    store.dispatch(openCart());

    const savedRaw = localStorage.getItem('mini-shop-cart');
    expect(savedRaw).not.toBeNull();

    const parsed = JSON.parse(savedRaw!);
    expect(parsed).toEqual([{ ...MOCK_PRODUCTS[0], quantity: 1 }]);
  });

  it('restores cart items on startup with isOpen set to false', async () => {
    const initialCart = [{ ...MOCK_PRODUCTS[0], quantity: 2 }];
    localStorage.setItem('mini-shop-cart', JSON.stringify(initialCart));

    const { store } = await import('./index');
    const state = store.getState().cart;

    expect(state.items).toEqual(initialCart);
    expect(state.isOpen).toBe(false);
  });

  it('falls back to empty cart when localStorage contains corrupted JSON', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.setItem('mini-shop-cart', '{broken-json');

    const { store } = await import('./index');

    expect(store.getState().cart.items).toEqual([]);

    warnSpy.mockRestore();
  });
});
