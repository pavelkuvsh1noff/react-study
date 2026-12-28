import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getProducts } from './productsApi';
import { MOCK_PRODUCTS } from '../mocks/shopMocks';

describe('productsApi', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches products without limit parameter', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(MOCK_PRODUCTS),
    } as Response);

    const result = await getProducts();

    expect(fetchSpy).toHaveBeenCalledWith('https://fakestoreapi.com/products');
    expect(result).toEqual(MOCK_PRODUCTS);
  });

  it('fetches products with limit query parameter', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(MOCK_PRODUCTS),
    } as Response);

    await getProducts(12);

    expect(fetchSpy).toHaveBeenCalledWith('https://fakestoreapi.com/products?limit=12');
  });

  it('throws an error when response is not ok', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 503,
    } as Response);

    await expect(getProducts()).rejects.toThrow('503');
  });
});
