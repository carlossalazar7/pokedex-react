import { AppError, DEFAULT_ERROR_MESSAGES } from '../errors/AppError';

const TRAILING_ID_PATTERN = /\/(\d+)\/?$/;
const ABILITY_ID_PATTERN = /^\d+$/;

export function extractIdFromUrl(url: string): number {
  const match = TRAILING_ID_PATTERN.exec(url);
  if (!match?.[1]) {
    throw new AppError('VALIDATION', DEFAULT_ERROR_MESSAGES.VALIDATION, url);
  }
  return Number(match[1]);
}

export function parseAbilityId(raw: string | undefined): number | null {
  if (!raw || !ABILITY_ID_PATTERN.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
