import { createContext, use } from 'react';
import type { StoredUser } from '../models/user';

export type UserSession = {
  user: StoredUser | null;
  /** `false` si el navegador no pudo guardarlo. */
  identify: (user: StoredUser) => boolean;
  forget: () => void;
};

export const UserContext = createContext<UserSession | null>(null);

export function useUserSession(): UserSession {
  const session = use(UserContext);
  if (!session) throw new Error('useUserSession necesita UserProvider.');
  return session;
}
