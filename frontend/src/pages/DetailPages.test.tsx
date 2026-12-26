import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { abilityDto, namedPage, pokemonDto } from '../test/fixtures';
import { json, mockFetch, networkFailure, notFound } from '../test/mockFetch';
import { renderApp } from '../test/renderApp';

describe('Detalle de Pokémon', () => {
  it('muestra imagen, tipos, estadísticas y habilidades enlazadas', async () => {
    mockFetch({ 'GET pokemon/pikachu': json(pokemonDto()) });
    renderApp('/pokemon/pikachu');
    expect(await screen.findByRole('heading', { level: 1, name: 'Pikachu' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Pikachu' })).toHaveAttribute('src', 'https://img.test/artwork.png');
    expect(screen.getByRole('link', { name: 'Eléctrico' })).toHaveAttribute('href', '/?type=electric');
    expect(screen.getByText('Velocidad').parentElement).toHaveTextContent('90');
    expect(screen.getByRole('link', { name: 'Static' })).toHaveAttribute('href', '/habilidades/9');
    expect(document.title).toBe('Pikachu · Pokédex');
  });

  it('ofrece una alternativa si no hay imagen', async () => {
    mockFetch({ 'GET pokemon/pikachu': json(pokemonDto({ sprites: { front_default: null } })) });
    renderApp('/pokemon/pikachu');
    expect(await screen.findByRole('img', { name: 'Pikachu, sin imagen' })).toBeInTheDocument();
  });

  it('distingue inexistente de fallo del servidor', async () => {
    mockFetch({ 'GET pokemon/nadie': notFound, 'GET pokemon/pikachu': json({}, 503) });
    const { unmount } = renderApp('/pokemon/nadie');
    expect(await screen.findByRole('heading', { name: 'Pokémon no encontrado' })).toBeInTheDocument();
    unmount();
    renderApp('/pokemon/pikachu');
    expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
  });
});

describe('Habilidades', () => {
  const list = { 'GET ability?limit=20&offset=0': json(namedPage('ability', ['stench'], 375)) };

  it('lista nombre e identificador', async () => {
    mockFetch(list);
    renderApp('/habilidades');
    expect(await screen.findByText('Cargando habilidades')).toBeInTheDocument();
    const abilities = await screen.findByRole('list', { name: 'Habilidades' });
    expect(within(abilities).getByRole('link')).toHaveTextContent('StenchID 1');
  });

  it('valida el ID antes de ir al detalle', async () => {
    mockFetch({ ...list, 'GET ability/65': json(abilityDto()) });
    const { user } = renderApp('/habilidades');
    const input = await screen.findByRole('textbox', { name: 'ID de la habilidad' });
    await user.type(input, 'overgrow{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('número entero mayor que cero');
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription(/número entero mayor que cero/);
    await user.clear(input);
    await user.type(input, '65{Enter}');
    expect(await screen.findByRole('heading', { level: 1, name: 'Overgrow' })).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveFocus();
  });

  it('indica qué texto está en inglés', async () => {
    mockFetch({ 'GET ability/65': json(abilityDto()) });
    renderApp('/habilidades/65');
    expect(await screen.findByText('Strengthens grass moves.')).toHaveAttribute('lang', 'en');
    expect(screen.getAllByText(/Texto en inglés/)).toHaveLength(1);
    expect(screen.getByText('Potencia los ataques de tipo Planta.')).toHaveAttribute('lang', 'es');
    expect(screen.getByRole('link', { name: 'Bulbasaur' })).toHaveAttribute('href', '/pokemon/bulbasaur');
  });

  it.each(['overgrow', '0', '-3'])('ID no válido "%s": lo explica sin pedir nada', async (id) => {
    const fetchMock = mockFetch({});
    renderApp(`/habilidades/${id}`);
    expect(await screen.findByRole('heading', { name: 'ID de habilidad no válido' })).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('ID inexistente: mensaje distinto', async () => {
    mockFetch({ 'GET ability/99999': notFound });
    renderApp('/habilidades/99999');
    expect(await screen.findByRole('heading', { name: 'Habilidad no encontrada' })).toBeInTheDocument();
    expect(document.title).toBe('Habilidad no encontrada · Pokédex');
  });

  it('un fallo de red no se presenta como inexistente', async () => {
    mockFetch({ 'GET ability/65': networkFailure });
    renderApp('/habilidades/65');
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar la habilidad');
  });
});
