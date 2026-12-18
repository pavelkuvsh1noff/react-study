import { NavBar } from '../navbar/navbar';
import './header.css';

export function Header() {
  return (
    <header className="header">
      <div className="header__wrapper">
        <h1 className="header__logo">Rick and Morty</h1>
        <NavBar />
      </div>
    </header>
  );
}
