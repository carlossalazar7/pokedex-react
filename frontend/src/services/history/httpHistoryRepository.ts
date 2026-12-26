import { HISTORY_PAGE_SIZE } from '../../constants/pagination';
import {
  type HistoryQuery,
  historyUsersSchema,
  searchPageSchema,
  searchRecordSchema,
} from '../../models/history';
import { requestJson } from '../http';
import type { HistoryRepository } from './HistoryRepository';

function buildQueryString({ user, page }: HistoryQuery): string {
  const params = new URLSearchParams();
  if (user) params.set('user', user);
  params.set('page', String(page));
  params.set('pageSize', String(HISTORY_PAGE_SIZE));
  return params.toString();
}

export function createHttpHistoryRepository(baseUrl: string): HistoryRepository {
  return {
    scope: 'shared',
    recordSearch: (input) =>
      requestJson(`${baseUrl}/api/searches`, { schema: searchRecordSchema, body: input }),
    fetchSearches: (query, signal) =>
      requestJson(`${baseUrl}/api/searches?${buildQueryString(query)}`, {
        schema: searchPageSchema,
        signal,
      }),
    fetchUsers: async (signal) => {
      const { items } = await requestJson(`${baseUrl}/api/users`, {
        schema: historyUsersSchema,
        signal,
      });
      return items;
    },
  };
}
