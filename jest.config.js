export default {
  projects: [
    {
      displayName: 'frontend',
      preset: 'ts-jest',
      testEnvironment: 'jest-environment-jsdom',
      moduleNameMapper: {
        '^@/(.*)$': '<rootDir>/src/$1'
      },
      transform: {
        '^.+\\.(ts|tsx)$': ['ts-jest', {
          tsconfig: 'tsconfig.json',
          useESM: true
        }]
      },
      testMatch: [
        '**/test/frontend/**/*.test.{ts,tsx}'
      ],
      extensionsToTreatAsEsm: ['.ts', '.tsx']
    },
    {
      displayName: 'backend',
      preset: 'ts-jest',
      testEnvironment: 'node',
      transform: {
        '^.+\\.(ts|js)$': ['ts-jest', {
          tsconfig: 'tsconfig.json',
          useESM: true,
          compilerOptions: {
            module: 'ESNext'
          }
        }]
      },
      testMatch: [
        '**/test/backend/**/*.test.{ts,js}'
      ],
      extensionsToTreatAsEsm: ['.ts']
    }
  ],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    'api/**/*.{ts,js}'
  ],
  coverageDirectory: 'coverage',
  testPathIgnorePatterns: [
    '/node_modules/',
    '/dist/',
    '/coverage/'
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node']
}
