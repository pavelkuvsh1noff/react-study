import { MOCK_PRODUCTS } from '../../mocks/shopMocks';
import { ProductCard } from '../productCard/productCard';
import './productList.css';

export function ProductList() {
  return (
    <section className="products" aria-label="Список товаров">
      <h2>Products for sale</h2>
      {MOCK_PRODUCTS.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </section>
  );
}
