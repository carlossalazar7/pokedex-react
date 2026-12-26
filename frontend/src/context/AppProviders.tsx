import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { HistoryRepository } from '../services/history/HistoryRepository';
import { HistoryRepositoryContext } from './historyRepositoryContext';
import { UserProvider } from './UserProvider';

type AppProvidersProps = {
  queryClient: QueryClient;
  historyRepository: HistoryRepository;
  children: ReactNode;
};

export function AppProviders({ queryClient, historyRepository, children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      <HistoryRepositoryContext value={historyRepository}>
        <UserProvider>{children}</UserProvider>
      </HistoryRepositoryContext>
    </QueryClientProvider>
  );
}
