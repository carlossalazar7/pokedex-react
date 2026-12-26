import { logger } from '../errors/logger';
import { type StoredUser, storedUserSchema } from '../models/user';
import { readStoredJson, removeStored, writeStoredJson } from './safeStorage';

export const USER_STORAGE_KEY = 'pokedex:user';

export function readStoredUser(): StoredUser | null {
  const stored = readStoredJson(USER_STORAGE_KEY);
  if (stored === null) return null;
  const result = storedUserSchema.safeParse(stored);
  if (result.success) return result.data;
  logger.error('El usuario guardado no es válido y se ignora', result.error);
  return null;
}

export function writeStoredUser(user: StoredUser): boolean {
  return writeStoredJson(USER_STORAGE_KEY, user);
}

export function removeStoredUser(): boolean {
  return removeStored(USER_STORAGE_KEY);
}
