import { createContext, use } from 'react';
import type { HistoryRepository } from '../services/history/HistoryRepository';

export const HistoryRepositoryContext = createContext<HistoryRepository | null>(null);

export function useHistoryRepository(): HistoryRepository {
  const repository = use(HistoryRepositoryContext);
  if (!repository) throw new Error('useHistoryRepository necesita HistoryRepositoryContext.');
  return repository;
}
