import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from '../../store/slices/cartSlice';
import productsReducer from '../../store/slices/productsSlice';
import { Cart } from './cart';
import { MOCK_PRODUCTS } from '../../mocks/shopMocks';
import type { CartItem } from '../../types/products';

function renderCart(preloadedItems: CartItem[] = [], isOpen = true) {
  const testStore = configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
    },
    preloadedState: {
      cart: {
        items: preloadedItems,
        isOpen,
      },
    },
  });

  return {
    store: testStore,
    ...render(
      <Provider store={testStore}>
        <Cart />
      </Provider>,
    ),
  };
}

describe('Cart', () => {
  const sampleItem: CartItem = { ...MOCK_PRODUCTS[0], quantity: 2 };

  it('does not render when isOpen is false', () => {
    renderCart([sampleItem], false);
    expect(screen.queryByRole('dialog', { name: 'Cart' })).not.toBeInTheDocument();
  });

  it('renders empty message when there are no items', () => {
    renderCart([], true);
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument();
  });

  it('increases, decreases, and removes items', async () => {
    const user = userEvent.setup();
    const { store } = renderCart([sampleItem], true);

    expect(screen.getByText(`Total: $${(sampleItem.price * 2).toFixed(2)}`)).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {
        name: `Increase quantity of ${sampleItem.title}`,
      }),
    );
    expect(store.getState().cart.items[0].quantity).toBe(3);

    await user.click(
      screen.getByRole('button', {
        name: `Decrease quantity of ${sampleItem.title}`,
      }),
    );
    expect(store.getState().cart.items[0].quantity).toBe(2);

    await user.click(
      screen.getByRole('button', {
        name: `Remove ${sampleItem.title} from cart`,
      }),
    );
    expect(store.getState().cart.items).toHaveLength(0);
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });

  it('clears all items on Clear button click', async () => {
    const user = userEvent.setup();
    const { store } = renderCart([sampleItem, { ...MOCK_PRODUCTS[1], quantity: 1 }], true);

    await user.click(screen.getByRole('button', { name: 'Clear' }));

    expect(store.getState().cart.items).toHaveLength(0);
    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });

  it('closes cart on close button, backdrop click, and Escape key', async () => {
    const user = userEvent.setup();
    const { store, unmount } = renderCart([sampleItem], true);

    await user.click(screen.getByRole('button', { name: 'Close cart' }));
    expect(store.getState().cart.isOpen).toBe(false);
    unmount();

    const secondRender = renderCart([sampleItem], true);
    await user.click(screen.getByRole('button', { name: 'Close cart on backdrop click' }));
    expect(secondRender.store.getState().cart.isOpen).toBe(false);
    secondRender.unmount();

    const thirdRender = renderCart([sampleItem], true);
    await user.keyboard('{Escape}');
    expect(thirdRender.store.getState().cart.isOpen).toBe(false);
  });
});
