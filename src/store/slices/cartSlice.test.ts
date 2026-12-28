import { describe, it, expect } from 'vitest';
import cartReducer, {
  addToCart,
  removeFromCart,
  changeQuantity,
  clearCart,
  openCart,
  closeCart,
  selectTotalCount,
  selectTotalPrice,
} from './cartSlice';
import { MOCK_PRODUCTS } from '../../mocks/shopMocks';

const firstProduct = MOCK_PRODUCTS[0];
const secondProduct = MOCK_PRODUCTS[1];

describe('cartSlice', () => {
  const initialState = {
    items: [],
    isOpen: false,
  };

  it('returns initial state', () => {
    expect(cartReducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('adds a new item with quantity 1', () => {
    const state = cartReducer(initialState, addToCart(firstProduct));

    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toEqual({ ...firstProduct, quantity: 1 });
  });

  it('increments quantity when adding an existing item', () => {
    const state1 = cartReducer(initialState, addToCart(firstProduct));
    const state2 = cartReducer(state1, addToCart(firstProduct));

    expect(state2.items).toHaveLength(1);
    expect(state2.items[0].quantity).toBe(2);
  });

  it('changes quantity and removes item when quantity becomes 0', () => {
    let state = cartReducer(initialState, addToCart(firstProduct));
    state = cartReducer(state, changeQuantity({ id: firstProduct.id, quantity: 4 }));
    expect(state.items[0].quantity).toBe(4);

    state = cartReducer(state, changeQuantity({ id: firstProduct.id, quantity: 0 }));
    expect(state.items).toHaveLength(0);
  });

  it('removes item by id and clears entire cart', () => {
    let state = cartReducer(initialState, addToCart(firstProduct));
    state = cartReducer(state, addToCart(secondProduct));

    state = cartReducer(state, removeFromCart(firstProduct.id));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].id).toBe(secondProduct.id);

    state = cartReducer(state, clearCart());
    expect(state.items).toHaveLength(0);
  });

  it('opens and closes cart drawer', () => {
    const opened = cartReducer(initialState, openCart());
    expect(opened.isOpen).toBe(true);

    const closed = cartReducer(opened, closeCart());
    expect(closed.isOpen).toBe(false);
  });

  it('calculates totalCount and totalPrice correctly', () => {
    let state = cartReducer(initialState, addToCart(firstProduct));
    state = cartReducer(state, addToCart(firstProduct));
    state = cartReducer(state, addToCart(secondProduct));

    const rootState = {
      cart: state,
      products: { items: [], status: 'idle' as const, error: null },
    };

    expect(selectTotalCount(rootState)).toBe(3);
    expect(selectTotalPrice(rootState)).toBeCloseTo(firstProduct.price * 2 + secondProduct.price);
  });
});
