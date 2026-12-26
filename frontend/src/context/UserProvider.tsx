import { type ReactNode, useMemo, useState } from 'react';
import type { StoredUser } from '../models/user';
import { readStoredUser, removeStoredUser, writeStoredUser } from '../services/userStorage';
import { UserContext, type UserSession } from './userContext';

type UserProviderProps = {
  children: ReactNode;
};

export function UserProvider({ children }: UserProviderProps) {
  const [user, setUser] = useState<StoredUser | null>(readStoredUser);

  const session = useMemo<UserSession>(
    () => ({
      user,
      identify: (nextUser) => {
        setUser(nextUser);
        return writeStoredUser(nextUser);
      },
      forget: () => {
        setUser(null);
        removeStoredUser();
      },
    }),
    [user],
  );

  return <UserContext value={session}>{children}</UserContext>;
}
