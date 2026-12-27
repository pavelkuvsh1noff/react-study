import type { Product } from '../../types/products';
import './productCard.css';

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => void;
}

export function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <article className="card">
      <div className="card__line">
        <img className="card__image" src={product.image} alt={product.title} />
        <span className="card__text">
          {product.category} • ★ {product.rating.rate} ({product.rating.count})
        </span>
        <h3 className="card__heading">{product.title}</h3>
      </div>
      <div className="card__line">
        <p className="card__text">${product.price.toFixed(2)}</p>
        <button
          className="card__button"
          type="button"
          aria-label={`Добавить ${product.title} в корзину`}
          onClick={() => onAdd(product)}
        >
          В корзину
        </button>
      </div>
    </article>
  );
}
