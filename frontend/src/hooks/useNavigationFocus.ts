import { type RefObject, useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { SEARCH_PARAMS } from '../constants/routes';

/** Una SPA no mueve el foco ni vuelve arriba al navegar. En POP el navegador restaura la posición. */
export function useNavigationFocus(mainRef: RefObject<HTMLElement | null>): void {
  const { pathname, search } = useLocation();
  const navigationType = useNavigationType();
  const page = new URLSearchParams(search).get(SEARCH_PARAMS.page);
  const previous = useRef({ pathname, page });

  useEffect(() => {
    const isNewRoute = previous.current.pathname !== pathname;
    const isNewPage = previous.current.page !== page;
    previous.current = { pathname, page };
    if (navigationType === 'POP') return;
    if (isNewRoute) mainRef.current?.focus({ preventScroll: true });
    if (isNewRoute || isNewPage) window.scrollTo(0, 0);
  }, [pathname, page, navigationType, mainRef]);
}
