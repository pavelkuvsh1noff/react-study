import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { ThemeProvider, useTheme } from './ThemeContext';
import { Header } from '../components/header/header';
import cartReducer from '../store/slices/cartSlice';

describe('ThemeContext', () => {
  beforeEach(() => {
    delete document.documentElement.dataset.theme;
  });

  it('provides default light theme and toggles to dark', () => {
    const { result } = renderHook(() => useTheme(), {
      wrapper: ThemeProvider,
    });

    expect(result.current.theme).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');

    act(() => {
      result.current.toggleTheme();
    });

    expect(result.current.theme).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('throws an error when useTheme is used outside ThemeProvider', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => renderHook(() => useTheme())).toThrow(
      'useTheme must be used within ThemeProvider',
    );

    consoleErrorSpy.mockRestore();
  });

  it('updates Header button state on click', async () => {
    const user = userEvent.setup();
    const testStore = configureStore({
      reducer: { cart: cartReducer },
    });

    render(
      <Provider store={testStore}>
        <ThemeProvider>
          <Header />
        </ThemeProvider>
      </Provider>,
    );

    const themeButton = screen.getByRole('button', { name: 'Toggle theme' });
    expect(themeButton).toHaveTextContent('Dark theme');

    await user.click(themeButton);

    expect(themeButton).toHaveTextContent('Light theme');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
