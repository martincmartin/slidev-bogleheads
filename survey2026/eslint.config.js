// typescript-eslint's strict and stylistic type-checked rules, for the
// TypeScript in lib/ and scripts/. The .vue components get vue-tsc only.
import tseslint from 'typescript-eslint'

export default tseslint.config(
  // components/ and types/ are checked by vue-tsc (tsconfig.components.json).
  { ignores: ['dist/', 'tasks/', 'components/', 'types/', '*.js'] },
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    rules: {
      // node:test's test() returns a promise that the test runner awaits.
      '@typescript-eslint/no-floating-promises': [
        'error',
        {
          allowForKnownSafeCalls: [
            { from: 'package', package: 'node:test', name: ['test'] },
          ],
        },
      ],
    },
  },
)
