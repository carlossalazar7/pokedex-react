import { render, screen } from '@testing-library/react';
import { BrowserRouter, NavLink } from 'react-router-dom';
import { afterEach, expect, it } from 'vitest';

afterEach(() => window.history.replaceState(null, '', '/'));

it('con la base de Vite, el inicio conserva la barra final y se marca como activo', () => {
  window.history.replaceState(null, '', '/repo/?q=pikachu');
  render(
    <BrowserRouter basename="/repo/">
      <NavLink to="/" end>
        Inicio
      </NavLink>
      <NavLink to="/historial">Historial</NavLink>
    </BrowserRouter>,
  );
  expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('href', '/repo/');
  expect(screen.getByRole('link', { name: 'Inicio' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('link', { name: 'Historial' })).toHaveAttribute('href', '/repo/historial');
});
