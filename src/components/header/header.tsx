import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { openCart, selectIsCartOpen, selectTotalCount } from '../../store/slices/cartSlice';
import './header.css';

export function Header() {
  const dispatch = useAppDispatch();
  const totalCount = useAppSelector(selectTotalCount);
  const isCartOpen = useAppSelector(selectIsCartOpen);

  return (
    <header className="header">
      <div className="header__wrapper">
        <h1 className="header__logo">Mini Shop</h1>
        <div className="header__buttons">
          <button type="button" className="header__theme_button" aria-label="Переключить тему">
            <span aria-hidden="true">🌙</span> Темная тема
          </button>
          <button
            type="button"
            className="header__cart_button"
            aria-label="Открыть корзину, товаров: 1"
            aria-expanded={isCartOpen}
            onClick={() => dispatch(openCart())}
          >
            Корзина: <strong>{totalCount}</strong> шт.
          </button>
        </div>
      </div>
    </header>
  );
}
