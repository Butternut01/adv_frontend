import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const restrict = (...patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
});

// The import rules below enforce the architecture: app -> features -> shared.
export default tseslint.config(
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: { ...reactHooks.configs.recommended.rules },
  },
  {
    files: ['src/app/**', 'src/main.tsx'],
    rules: restrict({
      regex: '^(@/|(\\.\\./)+)features/[^/]+/.+',
      message: 'Import a feature only through its public API (index.ts).',
    }),
  },
  {
    files: ['src/features/**'],
    rules: restrict({
      // Feature folders are flat, so any '../' import leaves the feature.
      regex: '^(\\.\\./|@/(features|app|mocks)(/|$))',
      message: 'Features must not depend on each other, on app or on mocks. Use shared/events.',
    }),
  },
  {
    files: ['src/shared/**'],
    rules: restrict({
      regex: '^(@/|(\\.\\./)+)(features|app|mocks)(/|$)',
      message: 'shared must not depend on higher layers.',
    }),
  },
);
