import type { HistoryRepository } from './HistoryRepository';
import { createHttpHistoryRepository } from './httpHistoryRepository';
import { createLocalHistoryRepository } from './localHistoryRepository';

/** Si la API falla no se pasa al historial local: parecería que los datos son los compartidos. */
export function createHistoryRepository(apiUrl: string | null): HistoryRepository {
  return apiUrl === null ? createLocalHistoryRepository() : createHttpHistoryRepository(apiUrl);
}
