import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './AppRoutes';
import { HISTORY_API_URL, ROUTER_BASENAME } from './config/env';
import { createQueryClient } from './config/queryClient';
import { AppProviders } from './context/AppProviders';
import { createHistoryRepository } from './services/history/createHistoryRepository';
import './styles/global.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Falta el elemento #root en index.html.');

createRoot(rootElement).render(
  <StrictMode>
    <AppProviders
      queryClient={createQueryClient()}
      historyRepository={createHistoryRepository(HISTORY_API_URL)}
    >
      <BrowserRouter basename={ROUTER_BASENAME}>
        <AppRoutes />
      </BrowserRouter>
    </AppProviders>
  </StrictMode>,
);
