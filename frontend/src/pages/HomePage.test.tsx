import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { USER_STORAGE_KEY } from '../services/userStorage';
import { namedPage, pokemonDto, searchRecord } from '../test/fixtures';
import { json, mockFetch, networkFailure, notFound, postedBodies } from '../test/mockFetch';
import { renderApp } from '../test/renderApp';

const LIST = 'GET pokemon?limit=18&offset=0';
const baseRoutes = {
  'GET type': json(namedPage('type', ['fire', 'electric'])),
  [LIST]: json(namedPage('pokemon', ['pikachu'], 40)),
  'GET pokemon/pikachu': json(pokemonDto()),
  'POST /api/searches': json(searchRecord(), 201),
};

const location = () => screen.getByTestId('location').textContent;

describe('Inicio', () => {
  it('muestra la carga y después el listado paginado, sin registrar nada', async () => {
    const fetchMock = mockFetch(baseRoutes);
    renderApp('/');
    expect(await screen.findByText('Cargando Pokémon')).toBeInTheDocument();
    const list = await screen.findByRole('list', { name: 'Pokémon' });
    expect(within(list).getByRole('link', { name: 'Pikachu' })).toHaveAttribute('href', '/pokemon/pikachu');
    expect(within(list).getByText('Eléctrico')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Siguiente' })).toHaveAttribute('href', '/?page=2');
    expect(document.title).toBe('Pokémon · Pokédex');
    expect(postedBodies(fetchMock)).toEqual([]);
  });

  it('busca por nombre exacto y registra al enviar como invitado', async () => {
    const fetchMock = mockFetch(baseRoutes);
    const { user } = renderApp('/');
    await user.type(await screen.findByRole('textbox', { name: 'Buscar Pokémon por nombre' }), ' Pikachu {Enter}');
    expect(await screen.findByText('1 Pokémon')).toBeInTheDocument();
    expect(location()).toBe('/?q=pikachu');
    await waitFor(() => expect(postedBodies(fetchMock)).toEqual([{ username: 'invitado', term: 'pikachu' }]));
    expect(screen.getByRole('textbox', { name: 'Buscar Pokémon por nombre' })).toHaveFocus();
  });

  it('la ayuda describe el campo del nombre aunque se muestre fuera de él', async () => {
    mockFetch(baseRoutes);
    renderApp('/');
    const input = await screen.findByRole('textbox', { name: 'Buscar Pokémon por nombre' });
    expect(input).toHaveAccessibleDescription('Nombre exacto, por ejemplo pikachu o mr-mime.');
  });

  it('si no cargan los tipos lo explica en el campo y permite pedirlos de nuevo', async () => {
    let isOnline = false;
    mockFetch({ ...baseRoutes, 'GET type': () => (isOnline ? baseRoutes['GET type']() : networkFailure()) });
    const { user } = renderApp('/');
    const retry = await screen.findByRole('button', { name: 'Cargar tipos de nuevo' });
    const select = screen.getByRole('combobox', { name: 'Filtrar por tipo' });
    expect(select).toHaveAccessibleDescription(/No se pudieron cargar los tipos/);
    isOnline = true;
    await user.click(retry);
    expect(await screen.findByRole('option', { name: 'Fuego' })).toBeInTheDocument();
    expect(select).not.toHaveAccessibleDescription();
  });

  it('no registra al cargar una URL con filtros', async () => {
    const fetchMock = mockFetch(baseRoutes);
    renderApp('/?q=pikachu&type=electric');
    expect(await screen.findByRole('link', { name: 'Pikachu' })).toBeInTheDocument();
    expect(await screen.findByRole('combobox', { name: 'Filtrar por tipo' })).toHaveValue('electric');
    expect(postedBodies(fetchMock)).toEqual([]);
  });

  it('no registra un envío sin nombre ni tipo', async () => {
    const fetchMock = mockFetch(baseRoutes);
    const { user } = renderApp('/');
    await user.click(await screen.findByRole('button', { name: 'Buscar' }));
    await screen.findByRole('link', { name: 'Pikachu' });
    expect(postedBodies(fetchMock)).toEqual([]);
  });

  it('con nombre de otro tipo da vacío y lo registra con el usuario identificado', async () => {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify({ username: 'marina', email: 'm@example.com' }));
    const fetchMock = mockFetch(baseRoutes);
    const { user } = renderApp('/');
    await user.type(await screen.findByRole('textbox', { name: 'Buscar Pokémon por nombre' }), 'pikachu');
    await screen.findByRole('option', { name: 'Fuego' });
    await user.selectOptions(screen.getByRole('combobox', { name: 'Filtrar por tipo' }), 'Fuego');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));
    expect(await screen.findByRole('heading', { name: 'Sin resultados' })).toBeInTheDocument();
    expect(postedBodies(fetchMock)).toEqual([
      { username: 'marina', email: 'm@example.com', term: 'pikachu', typeFilter: 'fire' },
    ]);
  });

  it('con solo tipo registra el término vacío', async () => {
    const pokemon = [{ pokemon: { name: 'pikachu', url: 'https://x.test/25' } }];
    const fetchMock = mockFetch({ ...baseRoutes, 'GET type/electric': json({ name: 'electric', pokemon }) });
    const { user } = renderApp('/');
    await screen.findByRole('option', { name: 'Eléctrico' });
    await user.selectOptions(screen.getByRole('combobox', { name: 'Filtrar por tipo' }), 'Eléctrico');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));
    expect(await screen.findByText('1 Pokémon')).toBeInTheDocument();
    expect(postedBodies(fetchMock)).toEqual([{ username: 'invitado', term: '', typeFilter: 'electric' }]);
  });

  it('un nombre inexistente es un vacío, no un error', async () => {
    mockFetch({ ...baseRoutes, 'GET pokemon/pika': notFound });
    renderApp('/?q=pika');
    expect(await screen.findByRole('heading', { name: 'Sin resultados' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('muestra el error de red y se recupera al reintentar', async () => {
    let isOnline = false;
    mockFetch({ ...baseRoutes, [LIST]: () => (isOnline ? baseRoutes[LIST]() : networkFailure()) });
    const { user } = renderApp('/');
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('No se pudo conectar');
    isOnline = true;
    await user.click(within(alert).getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('link', { name: 'Pikachu' })).toBeInTheDocument();
  });

  it('si falla el registro avisa sin perder los resultados', async () => {
    mockFetch({ ...baseRoutes, 'POST /api/searches': networkFailure });
    const { user } = renderApp('/');
    await user.type(await screen.findByRole('textbox', { name: 'Buscar Pokémon por nombre' }), 'pikachu{Enter}');
    expect(await screen.findByText(/no se guardó en el historial/)).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Pikachu' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cerrar aviso' }));
    await waitFor(() => expect(screen.queryByText(/no se guardó en el historial/)).not.toBeInTheDocument());
  });

  it('una página mayor que el total ofrece ir a la última', async () => {
    mockFetch({ ...baseRoutes, 'GET pokemon?limit=18&offset=1782': json(namedPage('pokemon', [], 40)) });
    renderApp('/?page=100');
    expect(await screen.findByRole('heading', { name: 'La página 100 no existe' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ir a la última página' })).toHaveAttribute('href', '/?page=3');
  });

  it('volver desde una ficha conserva los filtros y la página', async () => {
    const names = Array.from({ length: 19 }, () => ({ pokemon: { name: 'pikachu', url: 'https://x.test/25' } }));
    mockFetch({ ...baseRoutes, 'GET type/electric': json({ name: 'electric', pokemon: names }) });
    const { user } = renderApp('/?type=electric&page=2');
    await user.click(await screen.findByRole('link', { name: 'Pikachu' }));
    await user.click(await screen.findByRole('link', { name: 'Volver a los Pokémon' }));
    expect(location()).toBe('/?type=electric&page=2');
  });
});
