import { MOCK_PRODUCTS } from '../../mocks/shopMocks';
import { ProductCard } from '../productCard/productCard';
import './productList.css';

export function ProductList() {
  return (
    <section className="products" aria-label="Список товаров">
      {MOCK_PRODUCTS.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </section>
  );
}
