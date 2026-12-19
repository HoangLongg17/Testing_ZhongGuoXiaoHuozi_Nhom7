const mode = process.env.TELIET_SUITE || 'whitebox';
const suites = mode === 'extra' ? ['whitebox', 'extra'] : [mode];
module.exports = {
  rootDir: '../..',
  testEnvironment: 'node',
  testMatch: suites.map((s) => '<rootDir>/unit/order/' + s + '.test.cjs'),
  collectCoverage: true,
  coverageProvider: 'babel',
  collectCoverageFrom: ['generated/' + mode + '/*.js'],
  coverageDirectory: '<rootDir>/coverage/' + mode,
  coverageReporters: ['text', 'json-summary', ['html', { verbose: false }]],
  coverageThreshold: { global: { branches: 80 } },
  transform: {},
  moduleNameMapper: {
    '^@handlers/(.*)$': '<rootDir>/generated/' + mode + '/$1.js',
  },
};
