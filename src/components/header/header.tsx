import './header.css';

export function Header() {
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
          >
            Корзина: <strong>1</strong> шт.
          </button>
        </div>
      </div>
    </header>
  );
}
