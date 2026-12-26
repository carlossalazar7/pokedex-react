import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { isAppError } from '../../errors/AppError';
import { assertNever } from '../../utils/assertNever';
import { ErrorState } from './ErrorState';

type QueryViewProps<T> = {
  query: UseQueryResult<T>;
  skeleton: ReactNode;
  errorTitle: string;
  notFound?: ReactNode;
  children: (data: T) => ReactNode;
};

export function QueryView<T>(props: QueryViewProps<T>): ReactNode {
  const { query, skeleton, errorTitle, notFound, children } = props;

  switch (query.status) {
    case 'pending':
      return skeleton;
    case 'error':
      if (notFound && isAppError(query.error, 'NOT_FOUND')) return notFound;
      return (
        <ErrorState
          title={errorTitle}
          error={query.error}
          isRetrying={query.isFetching}
          onRetry={() => void query.refetch()}
        />
      );
    case 'success':
      return children(query.data);
    default:
      return assertNever(query);
  }
}
