import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../constants/queryKeys';
import { GUEST_USERNAME } from '../constants/user';
import { useHistoryRepository } from '../context/historyRepositoryContext';
import { useUserSession } from '../context/userContext';
import { logger } from '../errors/logger';
import type { NewSearchInput } from '../models/history';
import type { SearchFormValues } from '../models/pokemon';
import type { StoredUser } from '../models/user';

type SearchRecorder = {
  recordSearch: (values: SearchFormValues) => void;
  hasFailed: boolean;
  dismissFailure: () => void;
};

function toNewSearch({ name, type }: SearchFormValues, user: StoredUser | null): NewSearchInput {
  return {
    username: user?.username ?? GUEST_USERNAME,
    term: name,
    ...(user?.email && { email: user.email }),
    ...(type && { typeFilter: type }),
  };
}

export function useRecordSearch(): SearchRecorder {
  const repository = useHistoryRepository();
  const queryClient = useQueryClient();
  const { user } = useUserSession();
  const { mutate, isError, reset } = useMutation({
    mutationFn: repository.recordSearch,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.history.all }),
    onError: (error) => logger.error('No se pudo registrar la búsqueda', error),
  });

  const recordSearch = (values: SearchFormValues): void => {
    if (values.name || values.type) mutate(toNewSearch(values, user));
  };

  return { recordSearch, hasFailed: isError, dismissFailure: reset };
}
