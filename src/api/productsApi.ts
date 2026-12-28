import type { Product } from '../types/products';

const BASE_API_URL = 'https://fakestoreapi.com';

export async function getProducts(limit?: number): Promise<Product[]> {
  const url = limit ? `${BASE_API_URL}/products?limit=${limit}` : `${BASE_API_URL}/products`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`${response.status}`);
  }

  return response.json();
}
