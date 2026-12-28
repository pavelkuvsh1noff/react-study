import { describe, it, expect, vi, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import productsReducer, { fetchProducts } from './productsSlice';
import * as productsApi from '../../api/productsApi';
import { MOCK_PRODUCTS } from '../../mocks/shopMocks';

describe('productsSlice', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('sets loading state on pending', () => {
    const state = productsReducer(undefined, { type: fetchProducts.pending.type });
    expect(state.status).toBe('loading');
    expect(state.error).toBeNull();
  });

  it('loads products successfully via fetchProducts thunk', async () => {
    vi.spyOn(productsApi, 'getProducts').mockResolvedValue(MOCK_PRODUCTS);

    const store = configureStore({
      reducer: { products: productsReducer },
    });

    await store.dispatch(fetchProducts(2));

    const state = store.getState().products;
    expect(state.status).toBe('succeeded');
    expect(state.items).toEqual(MOCK_PRODUCTS);
    expect(state.error).toBeNull();
  });

  it('handles API errors and sets failed status', async () => {
    vi.spyOn(productsApi, 'getProducts').mockRejectedValue(new Error('HTTP error: 500'));

    const store = configureStore({
      reducer: { products: productsReducer },
    });

    await store.dispatch(fetchProducts());

    const state = store.getState().products;
    expect(state.status).toBe('failed');
    expect(state.error).toBe('HTTP error: 500');
  });
});
