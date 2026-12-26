import { Suspense, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useNavigationFocus } from "../../hooks/useNavigationFocus";
import { ErrorBoundary } from "../ui/ErrorBoundary";
import { Skeleton } from "../ui/Skeleton";
import { Header } from "./Header";
import styles from "./Layout.module.css";

const MAIN_ID = "contenido";

export function Layout() {
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  useNavigationFocus(mainRef);

  return (
    <div className={styles.layout}>
      <a className={styles.skipLink} href={`#${MAIN_ID}`}>
        Saltar al contenido
      </a>
      <Header />
      <main id={MAIN_ID} ref={mainRef} tabIndex={-1} className={styles.main}>
        {/* La key aísla cada ruta: un error en una no impide navegar a las demás. */}
        <ErrorBoundary key={pathname}>
          <Suspense
            fallback={<Skeleton label="Cargando página" variant="rows" />}
          >
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
      <footer className={styles.footer}>
        <p>
          Datos de{" "}
          <a className="tap-target" href="https://pokeapi.co/">
            PokéAPI
          </a>
        </p>
      </footer>
    </div>
  );
}
