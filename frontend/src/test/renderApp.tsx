import { render, type RenderResult } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { AppRoutes } from '../AppRoutes';
import { createQueryClient } from '../config/queryClient';
import { AppProviders } from '../context/AppProviders';
import type { HistoryRepository } from '../services/history/HistoryRepository';
import { createHttpHistoryRepository } from '../services/history/httpHistoryRepository';
import { HISTORY_URL } from './mockFetch';

function LocationProbe() {
  const { pathname, search } = useLocation();
  return <output data-testid="location">{pathname + search}</output>;
}

type RenderAppOptions = {
  historyRepository?: HistoryRepository;
};

export function renderApp(
  route: string,
  { historyRepository = createHttpHistoryRepository(HISTORY_URL) }: RenderAppOptions = {},
): RenderResult & { user: UserEvent } {
  const queryClient = createQueryClient();
  const { queries, ...otherOptions } = queryClient.getDefaultOptions();
  queryClient.setDefaultOptions({ ...otherOptions, queries: { ...queries, retry: false } });

  const view = render(
    <AppProviders queryClient={queryClient} historyRepository={historyRepository}>
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
        <LocationProbe />
      </MemoryRouter>
    </AppProviders>,
  );
  return { ...view, user: userEvent.setup() };
}
