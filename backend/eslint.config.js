import js from '@eslint/js'
import globals from 'globals'

export default [
  { ignores: ['node_modules', 'coverage'] },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.node },
    },
  },
  {
    // Jest test files use the globals describe/test/expect
    files: ['src/__tests__/**/*.js', 'src/test/**/*.js'],
    languageOptions: { globals: { ...globals.node, ...globals.jest } },
  },
]
