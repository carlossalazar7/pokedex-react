import { describe, expect, it } from 'vitest';
import { abilityDto, namedPage, pokemonDto } from '../test/fixtures';
import { json, mockFetch, networkFailure, notFound, requestedUrls } from '../test/mockFetch';
import { fetchAbilities, fetchAbility, fetchPokemon, fetchPokemonTypes, searchPokemon } from './pokeApi';

describe('fetchPokemon', () => {
  it('convierte unidades, ID de habilidad e imagen oficial', async () => {
    mockFetch({ 'GET pokemon/pikachu': json(pokemonDto()) });
    await expect(fetchPokemon('pikachu')).resolves.toMatchObject({
      imageUrl: 'https://img.test/artwork.png',
      heightMeters: 0.4,
      weightKilograms: 6,
      abilities: [{ id: 9, isHidden: false }, { id: 31, isHidden: true }],
    });
  });

  it('usa el sprite si falta la ilustración y null si no hay ninguna imagen', async () => {
    const other = { 'official-artwork': { front_default: null } };
    mockFetch({
      'GET pokemon/a': json(pokemonDto({ sprites: { front_default: 'https://img.test/s.png', other } })),
      'GET pokemon/b': json(pokemonDto({ sprites: { front_default: null, other } })),
    });
    expect((await fetchPokemon('a')).imageUrl).toBe('https://img.test/s.png');
    expect((await fetchPokemon('b')).imageUrl).toBeNull();
  });

  it.each([
    ['404', notFound, 'NOT_FOUND'],
    ['red', networkFailure, 'NETWORK'],
    ['500', json({}, 500), 'SERVER'],
    ['forma inesperada', json({ id: 'x' }), 'VALIDATION'],
    ['respuesta que no es JSON', () => new Response('<html>'), 'VALIDATION'],
  ])('traduce el fallo: %s', async (_case, responder, code) => {
    mockFetch({ 'GET pokemon/pikachu': responder });
    await expect(fetchPokemon('pikachu')).rejects.toMatchObject({ name: 'AppError', code });
  });

  it('no pide nombres imposibles y los trata como inexistentes', async () => {
    const fetchMock = mockFetch({});
    await expect(fetchPokemon('../type/1')).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('propaga la señal y no disfraza una cancelación de error de red', async () => {
    const controller = new AbortController();
    const abortError = new DOMException('Cancelada', 'AbortError');
    const fetchMock = mockFetch({
      'GET pokemon/pikachu': () => {
        controller.abort();
        throw abortError;
      },
    });
    await expect(fetchPokemon('pikachu', controller.signal)).rejects.toBe(abortError);
    expect(fetchMock.mock.calls[0]?.[1]?.signal).toBe(controller.signal);
  });
});

describe('searchPokemon', () => {
  it('sin filtros pide solo los detalles de la página', async () => {
    const fetchMock = mockFetch({
      'GET pokemon?limit=18&offset=18': json(namedPage('pokemon', ['a', 'b'], 1351)),
      'GET pokemon/a': json(pokemonDto({ id: 1, name: 'a' })),
      'GET pokemon/b': json(pokemonDto({ id: 2, name: 'b' })),
    });
    const result = await searchPokemon({ name: '', type: '', page: 2 });
    expect(result.items.map(({ name }) => name)).toEqual(['a', 'b']);
    expect(result.total).toBe(1351);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('con solo tipo pagina antes de pedir los detalles', async () => {
    const names = Array.from({ length: 20 }, (_, index) => `p${index}`);
    const pokemon = names.map((name) => ({ pokemon: { name, url: `https://x.test/${name}` } }));
    const fetchMock = mockFetch({
      'GET type/fire': json({ name: 'fire', pokemon }),
      'GET pokemon/p18': json(pokemonDto({ name: 'p18' })),
      'GET pokemon/p19': json(pokemonDto({ name: 'p19' })),
    });
    const result = await searchPokemon({ name: '', type: 'fire', page: 2 });
    expect(result).toMatchObject({ total: 20, items: [{ name: 'p18' }, { name: 'p19' }] });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it('un tipo inexistente es un resultado vacío', async () => {
    mockFetch({ 'GET type/nada': notFound });
    await expect(searchPokemon({ name: '', type: 'nada', page: 1 })).resolves.toMatchObject({ total: 0 });
  });

  it('un número no cuenta como nombre aunque PokéAPI lo resuelva', async () => {
    mockFetch({ 'GET pokemon/25': json(pokemonDto()) });
    await expect(searchPokemon({ name: '25', type: '', page: 1 })).resolves.toMatchObject({ total: 0 });
  });

  it('un fallo de red no se confunde con un resultado vacío', async () => {
    mockFetch({ 'GET pokemon/pikachu': networkFailure });
    await expect(searchPokemon({ name: 'pikachu', type: '', page: 1 })).rejects.toMatchObject({
      code: 'NETWORK',
    });
  });
});

describe('tipos y habilidades', () => {
  it('excluye los tipos sin Pokémon', async () => {
    mockFetch({ 'GET type': json(namedPage('type', ['fire', 'unknown', 'stellar'])) });
    await expect(fetchPokemonTypes()).resolves.toEqual(['fire']);
  });

  it('lista las habilidades con el ID de su URL', async () => {
    const fetchMock = mockFetch({ 'GET ability?limit=20&offset=0': json(namedPage('ability', ['stench'], 375)) });
    await expect(fetchAbilities(1)).resolves.toMatchObject({ total: 375, items: [{ id: 1, name: 'stench' }] });
    expect(requestedUrls(fetchMock)).toHaveLength(1);
  });

  it('prefiere el español más reciente e indica el idioma usado', async () => {
    mockFetch({ 'GET ability/65': json(abilityDto()) });
    await expect(fetchAbility(65)).resolves.toMatchObject({
      spanishName: 'Espesura',
      effect: { text: 'Strengthens grass moves.', language: 'en' },
      description: { text: 'Potencia los ataques de tipo Planta.', language: 'es' },
    });
  });

  it('usa el efecto en español si existe', async () => {
    const effect_entries = [
      { effect: 'Efecto.', language: { name: 'es' } },
      { effect: 'Effect.', language: { name: 'en' } },
    ];
    mockFetch({ 'GET ability/65': json(abilityDto({ effect_entries })) });
    expect((await fetchAbility(65)).effect).toEqual({ text: 'Efecto.', language: 'es' });
  });

  it('admite habilidades sin textos', async () => {
    const empty = { names: [], effect_entries: [], flavor_text_entries: [], pokemon: [] };
    mockFetch({ 'GET ability/65': json(abilityDto(empty)) });
    await expect(fetchAbility(65)).resolves.toMatchObject({
      spanishName: null,
      effect: null,
      description: null,
    });
  });
});
