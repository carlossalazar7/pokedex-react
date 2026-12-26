import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { logger } from '../errors/logger';

beforeEach(() => {
  localStorage.clear();
  // jsdom no implementa el desplazamiento.
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  vi.spyOn(logger, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
