module.exports = {
  preset: 'jest-expo',
  collectCoverageFrom: ['src/lib/**/*.{ts,tsx}', '!src/lib/api/**'],
  coverageThreshold: {
    // A glob key enforces the threshold on each matching file individually.
    './src/lib/**/*.{ts,tsx}': {
      statements: 80,
      branches: 80,
      functions: 80,
      lines: 80,
    },
  },
};
