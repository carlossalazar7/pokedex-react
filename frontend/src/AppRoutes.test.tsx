import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { USER_STORAGE_KEY } from './services/userStorage';
import { mockFetch } from './test/mockFetch';
import { renderApp } from './test/renderApp';

describe('estructura común', () => {
  it('una ruta desconocida muestra la página 404 con salida y enlace de salto', async () => {
    mockFetch({});
    renderApp('/nada/por/aqui');
    expect(await screen.findByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ir al inicio' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toHaveAttribute('href', '#contenido');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'contenido');
  });

  it('el Error Boundary permite reintentar', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    let isBroken = true;
    const Fragile = () => {
      if (isBroken) throw new Error('fallo');
      return <p>Recuperado</p>;
    };
    render(<ErrorBoundary><Fragile /></ErrorBoundary>);
    expect(screen.getByRole('alert')).toHaveTextContent('no se pudo mostrar');
    isBroken = false;
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(screen.getByText('Recuperado')).toBeInTheDocument();
  });
});

describe('identificación', () => {
  it('valida, guarda y permite volver a invitado', async () => {
    mockFetch({});
    const { user } = renderApp('/nada');
    await user.click(screen.getByRole('button', { name: 'Identificarse' }));
    const username = screen.getByRole('textbox', { name: 'Usuario' });
    expect(username).toHaveFocus();
    await user.type(username, 'ab{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('al menos 3 caracteres');
    expect(username).toHaveAccessibleDescription(/al menos 3 caracteres/);
    await user.type(username, 'c{Enter}');
    const toggle = screen.getByRole('button', { name: 'Usuario: abc. Cambiar' });
    expect(toggle).toHaveFocus();
    expect(localStorage.getItem(USER_STORAGE_KEY)).toBe('{"username":"abc","email":""}');
    await user.click(toggle);
    await user.click(screen.getByRole('button', { name: 'Usar como invitado' }));
    expect(screen.getByRole('button', { name: 'Identificarse' })).toBeInTheDocument();
    expect(localStorage.getItem(USER_STORAGE_KEY)).toBeNull();
  });

  it('ignora un usuario guardado no válido', () => {
    localStorage.setItem(USER_STORAGE_KEY, '{"username":7}');
    mockFetch({});
    renderApp('/nada');
    expect(screen.getByRole('button', { name: 'Identificarse' })).toBeInTheDocument();
  });

  it('si localStorage falla lo avisa y mantiene al usuario durante la visita', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Bloqueado', 'SecurityError');
    });
    mockFetch({});
    const { user } = renderApp('/nada');
    await user.click(screen.getByRole('button', { name: 'Identificarse' }));
    await user.type(screen.getByRole('textbox', { name: 'Usuario' }), 'marina{Enter}');
    expect(screen.getByText(/no permite guardar datos/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Usuario: marina. Cambiar' })).toBeInTheDocument();
  });
});
