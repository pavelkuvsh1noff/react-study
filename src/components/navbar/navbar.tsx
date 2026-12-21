import { NavLink } from 'react-router';
import './navbar.css';

export function NavBar() {
  return (
    <nav className="navbar">
      <NavLink className="navbar__link" to="/" end>
        Home
      </NavLink>
      <NavLink className="navbar__link" to="/about">
        About
      </NavLink>
    </nav>
  );
}
