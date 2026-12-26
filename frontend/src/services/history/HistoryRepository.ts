import type { Page } from '../../models/common';
import type { HistoryQuery, HistoryUser, NewSearchInput, SearchRecord } from '../../models/history';

export type HistoryRepository = {
  scope: 'shared' | 'browser';
  recordSearch: (input: NewSearchInput) => Promise<SearchRecord>;
  fetchSearches: (query: HistoryQuery, signal?: AbortSignal) => Promise<Page<SearchRecord>>;
  fetchUsers: (signal?: AbortSignal) => Promise<HistoryUser[]>;
};
