import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { ProductCard } from '../productCard/productCard';
import './productList.css';
import { addToCart } from '../../store/slices/cartSlice';
import {
  fetchProducts,
  selectProducts,
  selectProductsError,
  selectProductsStatus,
} from '../../store/slices/productsSlice';
import { useEffect } from 'react';

export function ProductList() {
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectProducts);
  const status = useAppSelector(selectProductsStatus);
  const error = useAppSelector(selectProductsError);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts(12));
    }
  }, [status, dispatch]);

  if (status === 'idle' || status === 'loading') {
    return (
      <section className="products">
        <h2>Catalog loading...</h2>
      </section>
    );
  }

  if (status === 'failed') {
    return (
      <section className="products">
        <h2>Ошибка: {error}</h2>
        <button type="button" onClick={() => dispatch(fetchProducts(12))}>
          Повторить попытку
        </button>
      </section>
    );
  }

  return (
    <section className="products" aria-label="Список товаров">
      <h2>Products for sale</h2>
      <div className="products__list">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAdd={(item) => dispatch(addToCart(item))}
          />
        ))}
      </div>
    </section>
  );
}
