import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { queryKeys } from '../constants/queryKeys';
import { useHistoryRepository } from '../context/historyRepositoryContext';
import type { Page } from '../models/common';
import type { HistoryQuery, HistoryUser, SearchRecord } from '../models/history';

export function useSearchHistory(query: HistoryQuery): UseQueryResult<Page<SearchRecord>> {
  const repository = useHistoryRepository();
  return useQuery({
    queryKey: queryKeys.history.searches(query),
    queryFn: ({ signal }) => repository.fetchSearches(query, signal),
  });
}

export function useHistoryUsers(): UseQueryResult<HistoryUser[]> {
  const repository = useHistoryRepository();
  return useQuery({
    queryKey: queryKeys.history.users,
    queryFn: ({ signal }) => repository.fetchUsers(signal),
  });
}
