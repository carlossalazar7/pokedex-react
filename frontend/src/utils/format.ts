import { TYPE_LABELS } from '../constants/types';

const dateTimeFormatter = new Intl.DateTimeFormat('es', {
  dateStyle: 'medium',
  timeStyle: 'medium',
});

const ID_PADDING = 3;

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

export function formatName(raw: string): string {
  return raw.split('-').filter(Boolean).map(capitalize).join(' ');
}

export function formatPokemonNumber(id: number): string {
  return `#${String(id).padStart(ID_PADDING, '0')}`;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : dateTimeFormatter.format(date);
}

export function formatGeneration(raw: string): string {
  return raw.replace(/^generation-/, '').toUpperCase();
}

export function formatType(type: string): string {
  return TYPE_LABELS[type] ?? formatName(type);
}

/** La interfaz muestra "Mr Mime" y PokéAPI usa "mr-mime": los dos sirven para buscar. */
export function normalizeName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, '-');
}
