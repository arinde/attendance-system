import type { Config } from 'jest';
import nextJest from 'next/jest.js';
const createJestConfig = nextJest({ dir: './' });
const config: Config = {
  testEnvironment: 'jest-environment-jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/$1' },

  // ✅ ONLY run unit tests
  testMatch: ['**/__tests__/unit/**/*.test.ts'],

  // ✅ Explicitly ignore e2e frameworks
  testPathIgnorePatterns: ['/node_modules/', '/playwright/', '/cypress/'],

  // Coverage — scope defined by exclusions, not inclusions.
  // Every file in lib/ is included automatically.
  // New files added to lib/utils/ or lib/ are covered without config changes.
  collectCoverageFrom: [
    'lib/**/*.ts', // everything in lib/ — current and future files
    '!lib/api/**', // excluded — axios calls, E2E covers these
    '!lib/hooks/**', // excluded — TanStack Query hooks, needs React context
    '!lib/**/*.d.ts', // excluded — TypeScript declaration files
  ],
  coverageThreshold: {
    global: {
      lines: 70, // 70% of lines must be executed by tests
      functions: 70, // 70% of functions must be called by tests
      branches: 60, // 60% of if/else branches must be reached
    },
  },
};
export default createJestConfig(config);
