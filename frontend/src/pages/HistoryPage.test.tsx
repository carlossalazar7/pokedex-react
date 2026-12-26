import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createLocalHistoryRepository } from '../services/history/localHistoryRepository';
import { searchRecord } from '../test/fixtures';
import { json, mockFetch, networkFailure } from '../test/mockFetch';
import { renderApp } from '../test/renderApp';

const users = { items: [{ id: 1, username: 'marina', email: 'marina@example.com', searchCount: 2 }] };
const typeOnly = searchRecord({ id: 2, username: 'bruno', email: null, term: '', typeFilter: 'fire' });

function page(items: ReturnType<typeof searchRecord>[]) {
  return json({ items, total: items.length, page: 1, pageSize: 15 });
}

const routes = {
  'GET /api/users': json(users),
  'GET /api/searches?page=1&pageSize=15': page([typeOnly, searchRecord()]),
  'GET /api/searches?user=marina&page=1&pageSize=15': page([searchRecord()]),
  'GET /api/searches?user=nadie&page=1&pageSize=15': page([]),
};

describe('Historial', () => {
  it('muestra la tabla global con usuario, término, tipo y fecha', async () => {
    mockFetch(routes);
    renderApp('/historial');
    expect(await screen.findByText('Cargando historial')).toBeInTheDocument();
    const rows = within(await screen.findByRole('table')).getAllByRole('row');
    expect(rows).toHaveLength(3);
    expect(rows[1]).toHaveTextContent('brunoSin nombre, solo tipoFuego');
    expect(rows[2]).toHaveTextContent('marinapikachuTodos los tipos');
    expect(rows[2]).toHaveTextContent('2026');
    expect(screen.queryByText('Modo demostración.')).not.toBeInTheDocument();
  });

  it('filtra por usuario con sugerencias y deja el filtro en la URL', async () => {
    mockFetch(routes);
    const { user, container } = renderApp('/historial');
    const input = await screen.findByRole('combobox', { name: 'Usuario' });
    await screen.findByRole('table');
    expect(container.querySelector('datalist option')).toHaveValue('marina');
    await user.type(input, ' marina {Enter}');
    expect(await screen.findByText('1 búsqueda')).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/historial?user=marina');
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(2);
    await user.click(screen.getByRole('link', { name: 'Ver todos los usuarios' }));
    expect(input).toHaveValue('');
  });

  it('la ayuda del filtro avisa si las sugerencias no están disponibles', async () => {
    mockFetch({ ...routes, 'GET /api/users': networkFailure });
    renderApp('/historial');
    const input = await screen.findByRole('combobox', { name: 'Usuario' });
    expect(input).toHaveAccessibleDescription(/^ID, nombre de usuario o correo\./);
    await waitFor(() => expect(input).toHaveAccessibleDescription(/sugerencias no están disponibles/));
  });

  it('explica cuando el usuario no tiene búsquedas', async () => {
    mockFetch(routes);
    renderApp('/historial?user=nadie');
    expect(await screen.findByRole('heading', { name: 'Sin búsquedas de este usuario' })).toBeInTheDocument();
  });

  it('si la API falla muestra el error y no pasa al modo local', async () => {
    let isOnline = false;
    const searches = 'GET /api/searches?page=1&pageSize=15';
    mockFetch({ ...routes, [searches]: () => (isOnline ? routes[searches]() : networkFailure()) });
    const { user } = renderApp('/historial');
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar el historial');
    expect(screen.queryByText('Modo demostración.')).not.toBeInTheDocument();
    isOnline = true;
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('table')).toBeInTheDocument();
  });

  it('en modo demostración avisa de que los datos no se comparten', async () => {
    mockFetch({});
    renderApp('/historial', { historyRepository: createLocalHistoryRepository() });
    expect(await screen.findByText('Modo demostración.')).toBeInTheDocument();
    expect(await screen.findByRole('table')).toBeInTheDocument();
  });
});
