import { HISTORY_PAGE_SIZE } from '../../constants/pagination';
import { AppError } from '../../errors/AppError';
import { logger } from '../../errors/logger';
import type { Page } from '../../models/common';
import type { HistoryQuery, HistoryUser, NewSearchInput, SearchRecord } from '../../models/history';
import { sliceForPage } from '../../utils/pagination';
import { readStoredJson, writeStoredJson } from '../safeStorage';
import type { HistoryRepository } from './HistoryRepository';
import {
  type LocalHistory,
  localHistorySchema,
  type LocalSearch,
  type LocalUser,
  SEED_HISTORY,
} from './localHistoryData';

export const HISTORY_STORAGE_KEY = 'pokedex:history';

const MAX_STORED_SEARCHES = 500;

function readHistory(): LocalHistory {
  const stored = readStoredJson(HISTORY_STORAGE_KEY);
  if (stored === null) return SEED_HISTORY;
  const result = localHistorySchema.safeParse(stored);
  if (result.success) return result.data;
  logger.error('El historial guardado no es válido y se reinicia', result.error);
  return SEED_HISTORY;
}

function nextId(items: ReadonlyArray<{ id: number }>): number {
  return items.reduce((highest, { id }) => Math.max(highest, id), 0) + 1;
}

function isSameText(a: string | null, b: string): boolean {
  return a?.toLowerCase() === b.toLowerCase();
}

/** Misma prioridad que la API: username, después correo y por último id. */
function findUser(users: readonly LocalUser[], identifier: string): LocalUser | undefined {
  return (
    users.find(({ username }) => isSameText(username, identifier)) ??
    users.find(({ email }) => isSameText(email, identifier)) ??
    users.find(({ id }) => String(id) === identifier)
  );
}

/** Como la API, solo completa un correo vacío y no repetido. */
function resolveUser(users: readonly LocalUser[], input: NewSearchInput): LocalUser {
  const { username, email } = input;
  const existing = users.find((user) => isSameText(user.username, username));
  const isEmailTaken = Boolean(email) && users.some((user) => isSameText(user.email, email ?? ''));
  const availableEmail = email && !isEmailTaken ? email : null;
  if (!existing) return { id: nextId(users), username, email: availableEmail };
  return { ...existing, email: existing.email ?? availableEmail };
}

function toRecord(search: LocalSearch, users: readonly LocalUser[]): SearchRecord[] {
  const user = users.find(({ id }) => id === search.userId);
  if (!user) return [];
  const { id, term, typeFilter, createdAt } = search;
  return [{ id, username: user.username, email: user.email, term, typeFilter, createdAt }];
}

async function recordSearch(input: NewSearchInput): Promise<SearchRecord> {
  const { users, searches } = readHistory();
  const user = resolveUser(users, input);
  const search: LocalSearch = {
    id: nextId(searches),
    userId: user.id,
    term: input.term,
    typeFilter: input.typeFilter ?? null,
    createdAt: new Date().toISOString(),
  };
  const isSaved = writeStoredJson(HISTORY_STORAGE_KEY, {
    users: [...users.filter(({ id }) => id !== user.id), user],
    searches: [...searches, search].slice(-MAX_STORED_SEARCHES),
  } satisfies LocalHistory);
  if (!isSaved) {
    throw new AppError('UNKNOWN', 'El navegador no permite guardar el historial.');
  }
  return {
    id: search.id,
    username: user.username,
    email: user.email,
    term: search.term,
    typeFilter: search.typeFilter,
    createdAt: search.createdAt,
  };
}

async function fetchSearches({ user, page }: HistoryQuery): Promise<Page<SearchRecord>> {
  const { users, searches } = readHistory();
  const userId = user ? findUser(users, user)?.id : null;
  const records = searches
    .filter((search) => userId === null || search.userId === userId)
    .flatMap((search) => toRecord(search, users))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id);
  return {
    items: sliceForPage(records, page, HISTORY_PAGE_SIZE),
    total: records.length,
    page,
    pageSize: HISTORY_PAGE_SIZE,
  };
}

async function fetchUsers(): Promise<HistoryUser[]> {
  const { users, searches } = readHistory();
  return users
    .map((user) => ({
      ...user,
      searchCount: searches.filter(({ userId }) => userId === user.id).length,
    }))
    .sort((a, b) => a.username.localeCompare(b.username));
}

export function createLocalHistoryRepository(): HistoryRepository {
  return { scope: 'browser', recordSearch, fetchSearches, fetchUsers };
}
