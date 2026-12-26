import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { ROUTE_PATTERNS, ROUTES } from './constants/routes';
import {
  AbilitiesPage,
  AbilityPage,
  HistoryPage,
  HomePage,
  NotFoundPage,
  PokemonPage,
} from './pages/lazyPages';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path={ROUTES.home} element={<HomePage />} />
        <Route path={ROUTE_PATTERNS.pokemon} element={<PokemonPage />} />
        <Route path={ROUTES.abilities} element={<AbilitiesPage />} />
        <Route path={ROUTE_PATTERNS.ability} element={<AbilityPage />} />
        <Route path={ROUTES.history} element={<HistoryPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
