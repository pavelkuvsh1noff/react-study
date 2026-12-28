import { useEffect, useRef, type KeyboardEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  clearCart,
  closeCart,
  removeFromCart,
  selectCartItems,
  selectIsCartOpen,
  selectTotalPrice,
  changeQuantity,
} from '../../store/slices/cartSlice';
import './cart.css';

export function Cart() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(selectIsCartOpen);
  const items = useAppSelector(selectCartItems);
  const totalPrice = useAppSelector(selectTotalPrice);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
      closeButtonRef.current?.focus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'Escape') {
      dispatch(closeCart());
    }
  };

  return (
    <div className="cart-overlay">
      <button
        type="button"
        className="cart-backdrop"
        aria-label="Close cart on backdrop click"
        onClick={() => dispatch(closeCart())}
      />
      <dialog
        open
        className="cart"
        aria-modal="true"
        aria-labelledby="cart-dialog-title"
        onKeyDown={handleKeyDown}
      >
        <div className="cart__top">
          <div className="cart__header">
            <h2 id="cart-dialog-title" className="cart__title">
              Cart
            </h2>
            <button
              ref={closeButtonRef}
              type="button"
              className="cart__close_button"
              aria-label="Close cart"
              onClick={() => dispatch(closeCart())}
            >
              ✕
            </button>
          </div>

          {items.length === 0 ? (
            <p className="cart__empty">Your cart is empty</p>
          ) : (
            <ul className="cart__list">
              {items.map((item) => (
                <li key={item.id} className="cart__item">
                  <span className="cart__item_title">{item.title}</span>
                  <div className="cart__item_controls">
                    <div className="cart__quantity">
                      <button
                        type="button"
                        className="cart__qty_button"
                        aria-label={`Decrease quantity of ${item.title}`}
                        onClick={() =>
                          dispatch(
                            changeQuantity({
                              id: item.id,
                              quantity: item.quantity - 1,
                            }),
                          )
                        }
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        className="cart__qty_button"
                        aria-label={`Increase quantity of ${item.title}`}
                        onClick={() =>
                          dispatch(
                            changeQuantity({
                              id: item.id,
                              quantity: item.quantity + 1,
                            }),
                          )
                        }
                      >
                        +
                      </button>
                    </div>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                    <button
                      type="button"
                      className="cart__remove_button"
                      aria-label={`Remove ${item.title} from cart`}
                      onClick={() => dispatch(removeFromCart(item.id))}
                    >
                      ✕
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="cart__footer">
            <button
              type="button"
              className="cart__clear_button"
              onClick={() => dispatch(clearCart())}
            >
              Clear
            </button>
            <div className="cart__total">Total: ${totalPrice.toFixed(2)}</div>
          </div>
        )}
      </dialog>
    </div>
  );
}
