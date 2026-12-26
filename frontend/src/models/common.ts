import { z } from 'zod';

export const namedResourceSchema = z.object({
  name: z.string(),
  url: z.string(),
});

export type Page<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};
