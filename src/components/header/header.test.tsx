import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import cartReducer from '../../store/slices/cartSlice';
import productsReducer from '../../store/slices/productsSlice';
import { ThemeProvider } from '../../context/ThemeContext';
import { Header } from './header';
import { MOCK_PRODUCTS } from '../../mocks/shopMocks';

describe('Header', () => {
  it('displays total items count and opens cart on click', async () => {
    const user = userEvent.setup();
    const testStore = configureStore({
      reducer: {
        products: productsReducer,
        cart: cartReducer,
      },
      preloadedState: {
        cart: {
          items: [{ ...MOCK_PRODUCTS[0], quantity: 3 }],
          isOpen: false,
        },
      },
    });

    render(
      <Provider store={testStore}>
        <ThemeProvider>
          <Header />
        </ThemeProvider>
      </Provider>,
    );

    const cartButton = screen.getByRole('button', {
      name: 'Open cart, items: 3',
    });
    expect(cartButton).toHaveTextContent('Cart: 3');
    expect(cartButton).toHaveAttribute('aria-expanded', 'false');

    await user.click(cartButton);

    expect(testStore.getState().cart.isOpen).toBe(true);
    expect(cartButton).toHaveAttribute('aria-expanded', 'true');
  });
});
