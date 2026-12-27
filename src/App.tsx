import { Cart } from './components/cart/cart';
import { Footer } from './components/footer/footer';
import { Header } from './components/header/header';
import { ProductList } from './components/productList/productList';

export function App() {
  return (
    <>
      <Header />
      <main className="main">
        <ProductList />
      </main>
      <Footer />
      <Cart />
    </>
  );
}
