// mocks/server.ts  ← imported ONLY by jest.setup.ts
import { setupServer } from 'msw/node';
import { handlers } from './handlers';
export const server = setupServer(...handlers);
