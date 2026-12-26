export const logger = {
  error(message: string, error?: unknown): void {
    console.error(`[pokedex] ${message}`, error);
  },
};
