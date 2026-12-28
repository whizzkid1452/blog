import prettierConfig from 'eslint-config-prettier/flat';
import astro from 'eslint-plugin-astro';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '.astro/**',
      '.vercel/**',
      'coverage/**',
      'dist/**',
      'public/admin/vendor/**',
      'public/pagefind/**',
      'AGENTS/technical-writing/**',
    ],
  },
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  { files: ['features/**/*.{ts,tsx}'], ...reactHooks.configs.flat.recommended },
  {
    rules: {
      curly: ['error', 'multi-line'],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-implicit-coercion': 'error',
      'no-warning-comments': ['warn', { terms: ['todo', 'fixme', 'xxx', 'bug'], location: 'anywhere' }],
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
  prettierConfig
);
