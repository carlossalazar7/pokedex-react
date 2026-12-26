import { z } from 'zod';

export const searchRecordSchema = z.object({
  id: z.number(),
  username: z.string(),
  email: z.string().nullable(),
  term: z.string(),
  typeFilter: z.string().nullable(),
  createdAt: z.string(),
});

export const searchPageSchema = z.object({
  items: z.array(searchRecordSchema),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
});

export const historyUserSchema = z.object({
  id: z.number(),
  username: z.string(),
  email: z.string().nullable(),
  searchCount: z.number(),
});

export const historyUsersSchema = z.object({
  items: z.array(historyUserSchema),
});

export type SearchRecord = z.infer<typeof searchRecordSchema>;
export type HistoryUser = z.infer<typeof historyUserSchema>;

export type NewSearchInput = {
  username: string;
  email?: string;
  term: string;
  typeFilter?: string;
};

/** `user` admite id numérico, username o correo; vacío significa "todos los usuarios". */
export type HistoryQuery = {
  user: string;
  page: number;
};
