import { z } from 'zod';
import { historyUserSchema, searchRecordSchema } from '../../models/history';

export const localHistorySchema = z.object({
  users: z.array(historyUserSchema.omit({ searchCount: true })),
  searches: z.array(
    searchRecordSchema.omit({ username: true, email: true }).extend({ userId: z.number() }),
  ),
});

export type LocalHistory = z.infer<typeof localHistorySchema>;
export type LocalUser = LocalHistory['users'][number];
export type LocalSearch = LocalHistory['searches'][number];

export const SEED_HISTORY: LocalHistory = {
  users: [
    { id: 1, username: 'marina', email: 'marina@example.com' },
    { id: 2, username: 'bruno.r', email: null },
    { id: 3, username: 'invitado', email: null },
  ],
  searches: [
    { id: 1, userId: 1, term: 'pikachu', typeFilter: null, createdAt: '2026-01-12T09:15:00.000Z' },
    { id: 2, userId: 2, term: '', typeFilter: 'dragon', createdAt: '2026-01-12T11:42:10.000Z' },
    { id: 3, userId: 1, term: 'gengar', typeFilter: 'ghost', createdAt: '2026-01-13T17:03:25.000Z' },
    { id: 4, userId: 3, term: 'missingno', typeFilter: null, createdAt: '2026-01-14T08:30:00.000Z' },
    { id: 5, userId: 2, term: 'eevee', typeFilter: 'normal', createdAt: '2026-01-15T20:21:48.000Z' },
  ],
};
