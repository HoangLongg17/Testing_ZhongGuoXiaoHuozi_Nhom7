module.exports = {
  rootDir: '..',
  testEnvironment: 'node',
  testMatch: ['<rootDir>/tests/unit/**/*.test.js'],
  transform: {
    '^.+\\.tsx?$': '<rootDir>/app/jest.typescript-transformer.cjs',
  },
  collectCoverageFrom: ['<rootDir>/app/services/authHandlers.ts'],
  coverageDirectory: '<rootDir>/docs/coverage/whitebox/istanbul',
  coverageProvider: 'babel',
  coverageReporters: ['text', 'text-summary', 'json-summary', 'lcov', 'html'],
  coverageThreshold: {
    './app/services/authHandlers.ts': { functions: 80 },
  },
  clearMocks: true,
};
