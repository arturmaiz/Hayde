// @ts-check
import js from '@eslint/js';
import boundaries from 'eslint-plugin-boundaries';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const WEB = 'apps/web/src';

/**
 * Architecture layers (see docs/ARCHITECTURE.md):
 *   app → features → modules → design / shared → domain
 */
const ELEMENTS = [
  { type: 'app', pattern: `${WEB}/app` },
  { type: 'feature', pattern: `${WEB}/features/*`, capture: ['feature'] },
  { type: 'module', pattern: `${WEB}/modules/*`, capture: ['module'] },
  { type: 'design', pattern: `${WEB}/design` },
  { type: 'shared', pattern: `${WEB}/shared` },
  { type: 'domain', pattern: 'packages/domain/src' },
];

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/dev-dist/**',
      '**/coverage/**',
      '**/playwright-report/**',
      '**/test-results/**',
      'supabase/functions/**', // Deno code: linted with `deno lint`
      'apps/web/src/shared/types/database.types.ts',
      'apps/web/public/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    plugins: { 'simple-import-sort': simpleImportSort },
    languageOptions: { globals: { ...globals.node } },
    rules: {
      'simple-import-sort/imports': [
        'error',
        {
          groups: [
            ['^\\u0000'], // side-effect imports
            ['^node:', '^react', '^@?\\w'], // packages
            ['^@(app|features|modules|design|shared|hayde)(/.*|$)'], // internal layers
            ['^\\.'], // relative
          ],
        },
      ],
      'simple-import-sort/exports': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-non-null-assertion': 'off',
      eqeqeq: ['error', 'always'],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  // ─── Web app ──────────────────────────────────────────────────────────────
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
      'jsx-a11y': jsxA11y,
      boundaries,
    },
    languageOptions: { globals: { ...globals.browser } },
    settings: {
      'import/resolver': {
        typescript: { project: ['apps/web/tsconfig.json'] },
      },
      'boundaries/elements': ELEMENTS,
      'boundaries/include': [`${WEB}/**/*`, 'packages/domain/src/**/*'],
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.flatConfigs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      // Security: never render raw HTML.
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: 'dangerouslySetInnerHTML is forbidden (XSS). Render text instead.',
        },
      ],
      // Components never talk to Supabase directly — go through a feature api/ file.
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@supabase/supabase-js',
              message:
                'Import the client from @shared/api instead (data access lives in api/ files).',
            },
          ],
        },
      ],
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            {
              from: { element: { type: 'app' } },
              allow: {
                to: {
                  element: { types: ['app', 'feature', 'module', 'design', 'shared', 'domain'] },
                },
              },
            },
            {
              from: { element: { type: 'feature' } },
              allow: {
                to: { element: { types: ['feature', 'module', 'design', 'shared', 'domain'] } },
              },
            },
            {
              from: { element: { type: 'module' } },
              allow: { to: { element: { types: ['module', 'design', 'shared', 'domain'] } } },
            },
            {
              from: { element: { type: 'design' } },
              allow: { to: { element: { types: ['design', 'shared'] } } },
            },
            {
              from: { element: { type: 'shared' } },
              allow: { to: { element: { types: ['shared', 'domain'] } } },
            },
          ],
        },
      ],
    },
  },
  {
    // Only the data layer may import the Supabase SDK.
    files: [`${WEB}/shared/api/**/*.ts`],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    // Cross-feature / cross-module imports must go through the public index.ts.
    files: [`${WEB}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@supabase/supabase-js',
              message:
                'Import the client from @shared/api instead (data access lives in api/ files).',
            },
          ],
          patterns: [
            {
              regex: '^@(features|modules)/[^/]+/.+',
              message:
                'Import other features/modules through their public index (e.g. @features/plan).',
            },
          ],
        },
      ],
    },
  },
  {
    files: [`${WEB}/shared/api/**/*.ts`],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    // Route tables and public index files aren't component modules.
    files: [`${WEB}/app/router/routes.tsx`, `${WEB}/**/index.ts`],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    // Tests, configs, scripts and e2e specs may be looser.
    files: [
      '**/*.test.{ts,tsx}',
      '**/*.spec.ts',
      '**/*.config.{ts,js}',
      'scripts/**',
      'apps/web/e2e/**',
    ],
    rules: { 'no-console': 'off', 'boundaries/dependencies': 'off' },
  },
);
