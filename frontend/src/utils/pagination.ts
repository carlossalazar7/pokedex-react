import { MAX_PAGE } from '../constants/pagination';

export function getTotalPages(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

export function toOffset(page: number, pageSize: number): number {
  return (page - 1) * pageSize;
}

export function sliceForPage<T>(items: readonly T[], page: number, pageSize: number): T[] {
  const start = toOffset(page, pageSize);
  return items.slice(start, start + pageSize);
}

export function parsePageParam(raw: string | null): number {
  const value = Number(raw);
  return Number.isInteger(value) && value >= 1 && value <= MAX_PAGE ? value : 1;
}

export function getVisiblePages(current: number, totalPages: number): number[] {
  const candidates = [1, current - 1, current, current + 1, totalPages];
  const inRange = candidates.filter((page) => page >= 1 && page <= totalPages);
  return [...new Set(inRange)].sort((a, b) => a - b);
}
