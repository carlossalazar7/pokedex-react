import { logger } from '../errors/logger';

export function readStoredJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? null : (JSON.parse(raw) as unknown);
  } catch (error) {
    logger.error(`No se pudo leer "${key}" de localStorage`, error);
    return null;
  }
}

export function writeStoredJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    logger.error(`No se pudo guardar "${key}" en localStorage`, error);
    return false;
  }
}

export function removeStored(key: string): boolean {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    logger.error(`No se pudo borrar "${key}" de localStorage`, error);
    return false;
  }
}
