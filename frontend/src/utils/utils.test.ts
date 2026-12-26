import { describe, expect, it } from 'vitest';
import { AppError } from '../errors/AppError';
import { formatDateTime, formatGeneration, formatName, formatPokemonNumber, formatType, normalizeName } from './format';
import { getTotalPages, getVisiblePages, parsePageParam, sliceForPage } from './pagination';
import { extractIdFromUrl, parseAbilityId } from './pokeUrl';
import {
  buildFilterParams,
  buildUserParams,
  readListSearch,
  readSearchFilters,
  withPage,
} from './searchParams';

describe('paginación', () => {
  it.each([[0, 1], [1, 1], [18, 1], [19, 2]])('calcula las páginas de %i elementos', (total, pages) => {
    expect(getTotalPages(total, 18)).toBe(pages);
  });

  it('corta la página pedida y devuelve vacío fuera de rango', () => {
    expect(sliceForPage([1, 2, 3], 2, 2)).toEqual([3]);
    expect(sliceForPage([1, 2, 3], 9, 2)).toEqual([]);
  });

  it.each([null, '', 'abc', '0', '-2', '1.5', '1e300'])('vuelve a la página 1 con %s', (raw) => {
    expect(parsePageParam(raw)).toBe(1);
  });

  it('acepta una página válida', () => {
    expect(parsePageParam('7')).toBe(7);
  });

  it.each([
    [1, 1, [1]],
    [1, 9, [1, 2, 9]],
    [5, 9, [1, 4, 5, 6, 9]],
    [9, 9, [1, 8, 9]],
  ])('desde la página %i de %i enlaza %j', (current, total, expected) => {
    expect(getVisiblePages(current, total)).toEqual(expected);
  });
});

describe('formato', () => {
  it('formatea nombres, números, generaciones y tipos', () => {
    expect(formatName('solar-power')).toBe('Solar Power');
    expect(formatPokemonNumber(25)).toBe('#025');
    expect(formatGeneration('generation-iii')).toBe('III');
    expect(formatType('fire')).toBe('Fuego');
    expect(formatType('nuevo-tipo')).toBe('Nuevo Tipo');
  });

  it('normaliza lo que escribe el usuario al nombre de PokéAPI', () => {
    expect(normalizeName('  Mr  Mime ')).toBe('mr-mime');
  });

  it('muestra el texto original si la fecha no es válida', () => {
    expect(formatDateTime('ayer')).toBe('ayer');
    expect(formatDateTime('2026-01-12T12:00:00.000Z')).toContain('2026');
  });
});

describe('identificadores', () => {
  it('extrae el ID de una URL', () => {
    expect(extractIdFromUrl('https://pokeapi.co/api/v2/ability/65/')).toBe(65);
    expect(() => extractIdFromUrl('https://pokeapi.co/api/v2/ability/')).toThrow(AppError);
  });

  it.each([undefined, '', '0', '-1', '1.5', 'overgrow', '65a', '99999999999999999999'])(
    'rechaza %s como ID',
    (raw) => {
      expect(parseAbilityId(raw)).toBeNull();
    },
  );

  it('acepta un entero positivo', () => {
    expect(parseAbilityId('65')).toBe(65);
  });
});

describe('parámetros de búsqueda', () => {
  it('lee y normaliza los filtros', () => {
    const params = new URLSearchParams('q=Pikachu&type=Electric&page=3');
    expect(readSearchFilters(params)).toEqual({ name: 'pikachu', type: 'electric', page: 3 });
  });

  it('omite los filtros vacíos', () => {
    expect(buildFilterParams({ name: '', type: 'fire' }).toString()).toBe('type=fire');
    expect(buildUserParams('  ').toString()).toBe('');
  });

  it('cambia la página conservando los filtros', () => {
    expect(withPage(new URLSearchParams('type=fire&page=1'), 2).toString()).toBe('type=fire&page=2');
  });
});

describe('estado de navegación', () => {
  it('recupera la búsqueda de origen e ignora estados ajenos', () => {
    expect(readListSearch({ listSearch: '?type=fire' })).toBe('?type=fire');
    expect(readListSearch(null)).toBe('');
    expect(readListSearch({ listSearch: 5 })).toBe('');
  });
});
