import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import productsReducer from '../../store/slices/productsSlice';
import cartReducer from '../../store/slices/cartSlice';
import { ProductList } from './productList';
import * as productsApi from '../../api/productsApi';
import * as productCardModule from '../productCard/productCard';
import { MOCK_PRODUCTS } from '../../mocks/shopMocks';

function renderProductList() {
  const testStore = configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
    },
  });

  return {
    store: testStore,
    ...render(
      <Provider store={testStore}>
        <ProductList />
      </Provider>,
    ),
  };
}

describe('ProductList', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders loading state initially and then displays product cards', async () => {
    vi.spyOn(productsApi, 'getProducts').mockResolvedValue(MOCK_PRODUCTS);

    renderProductList();

    expect(screen.getByText('Catalog loading...')).toBeInTheDocument();

    const list = await screen.findByRole('region', { name: 'Product list' });
    expect(list).toBeInTheDocument();

    for (const product of MOCK_PRODUCTS) {
      expect(screen.getByRole('heading', { name: product.title.trim() })).toBeInTheDocument();
    }
  });

  it('adds product to Redux cart store when clicking Add to cart', async () => {
    vi.spyOn(productsApi, 'getProducts').mockResolvedValue(MOCK_PRODUCTS);
    const user = userEvent.setup();

    const { store } = renderProductList();

    const addButton = await screen.findByRole('button', {
      name: `Add ${MOCK_PRODUCTS[0].title} to cart`,
    });
    await user.click(addButton);

    expect(store.getState().cart.items).toHaveLength(1);
    expect(store.getState().cart.items[0].id).toBe(MOCK_PRODUCTS[0].id);
  });

  it('displays error message and retries fetching on Try again click', async () => {
    const spy = vi
      .spyOn(productsApi, 'getProducts')
      .mockRejectedValueOnce(new Error('Server down'))
      .mockResolvedValueOnce(MOCK_PRODUCTS);

    const user = userEvent.setup();
    renderProductList();

    expect(await screen.findByText('Error: Server down')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(
      await screen.findByRole('heading', { name: MOCK_PRODUCTS[0].title }),
    ).toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('does not re-render product list when adding an item to cart', async () => {
    vi.spyOn(productsApi, 'getProducts').mockResolvedValue(MOCK_PRODUCTS);
    const cardRenderSpy = vi.spyOn(productCardModule, 'ProductCard');
    const user = userEvent.setup();
    const { store } = renderProductList();
    const addButtons = await screen.findAllByRole('button', {
      name: /Add .* to cart/iu,
    });

    const rendersAfterLoad = cardRenderSpy.mock.calls.length;
    expect(rendersAfterLoad).toBe(MOCK_PRODUCTS.length);

    await user.click(addButtons[0]);

    expect(store.getState().cart.items).toHaveLength(1);
    expect(cardRenderSpy).toHaveBeenCalledTimes(rendersAfterLoad);
  });
});
