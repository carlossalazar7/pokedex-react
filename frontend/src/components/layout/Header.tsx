import { Link, NavLink } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { Lens } from '../ui/Lens';
import { UserMenu } from '../user/UserMenu';
import styles from './Header.module.css';

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to={ROUTES.home} className={styles.brand}>
          <Lens />
          POKÉDEX
        </Link>
        <nav className={styles.nav} aria-label="Principal">
          <NavLink to={ROUTES.home} end>
            Inicio
          </NavLink>
          <NavLink to={ROUTES.abilities}>Habilidades</NavLink>
          <NavLink to={ROUTES.history}>Historial</NavLink>
        </nav>
        <UserMenu />
      </div>
    </header>
  );
}
