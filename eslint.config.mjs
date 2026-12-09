/**
 * ESLint Flat Configuration (TypeScript) - NetworkConnection
 *
 * Monolithic layout:
 *   client/  -> React + TypeScript (browser)
 *   server/  -> Node.js + Express + TypeScript
 */

import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import nodePlugin from 'eslint-plugin-n';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import eslintConfigPrettier from 'eslint-config-prettier';

// Rules shared by client and server (language-level, not environment-specific).
const sharedRules = {
  eqeqeq: ['error', 'always', { null: 'ignore' }],
  'no-eval': 'error',
  'no-new-func': 'error',
  'no-var': 'error',
  'prefer-const': ['error', { destructuring: 'all' }],
  curly: ['error', 'all'],
  'consistent-return': 'error',
  'object-shorthand': ['error', 'always'],
  'arrow-body-style': ['error', 'as-needed'],

  // Base rules replaced by their TypeScript-aware equivalents
  // (the base versions report false positives on TS code).
  'no-unused-vars': 'off',
  '@typescript-eslint/no-unused-vars': [
    'error',
    {
      vars: 'all',
      args: 'after-used',
      argsIgnorePattern: '^_',
      varsIgnorePattern: '^_',
      caughtErrors: 'all',
      caughtErrorsIgnorePattern: '^_',
    },
  ],
  'no-shadow': 'off',
  '@typescript-eslint/no-shadow': 'error',
  'no-implied-eval': 'off',
  '@typescript-eslint/no-implied-eval': 'error',
  'no-return-await': 'off', // deprecated in core ESLint
  '@typescript-eslint/return-await': ['error', 'in-try-catch'],
  'require-await': 'off',
  '@typescript-eslint/require-await': 'error',
  'prefer-destructuring': 'off',
  '@typescript-eslint/prefer-destructuring': [
    'warn',
    {
      VariableDeclarator: { array: false, object: true },
      AssignmentExpression: { array: false, object: false },
    },
  ],
};

export default defineConfig([
  // Global ignores
  globalIgnores([
    '**/node_modules/**',
    '**/dist/**',
    '**/dist-ssr/**',
    '**/build/**',
    '**/.next/**',
    '**/coverage/**',
    '**/*.min.js',
    '**/*.d.ts',
  ]),

  // Base for all TypeScript files (type-aware)
  {
    name: 'nc/typescript-base',
    files: ['**/*.{ts,tsx,mts,cts}'],
    extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        // Finds the nearest tsconfig.json automatically
        // (client/tsconfig.json or server/tsconfig.json). client/tsconfig.json is
        // a "solution" file; the project service follows its `references`.
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: sharedRules,
  },

  // Server - Node.js / Express
  {
    name: 'nc/server',
    files: ['server/**/*.{ts,mts,cts}'],
    extends: [nodePlugin.configs['flat/recommended-module']],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.es2027,
      },
    },
    rules: {
      'no-console': ['warn'],
      'n/no-process-exit': 'error',

      // TypeScript already verifies module resolution; eslint-plugin-n
      // cannot resolve .ts files, path aliases, or extensionless imports.
      'n/no-missing-import': 'off',
      'n/no-missing-require': 'off',

      // Allow async Express handlers (Express 5 handles rejected promises).
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { arguments: false } },
      ],
    },
  },

  // Client - React (browser)
  {
    name: 'nc/client',
    files: ['client/**/*.{ts,tsx}'],
    extends: [
      react.configs.flat.recommended,
      react.configs.flat['jsx-runtime'], // no `import React` needed
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite, // Fast Refresh safety (moved from client/eslint.config.js)
    ],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.es2027,
      },
    },
    settings: {
      react: { version: 'detect' },
    },
    rules: {
      'react/prop-types': 'off', // TypeScript types replace PropTypes
    },
  },

  // Tooling config files (eslint/prettier/vite/etc.): no type-aware linting,
  // since they are not part of client/ or server/ tsconfig projects.
  {
    name: 'nc/config-files',
    files: ['**/*.{js,cjs,mjs}', '*.config.ts'],
    extends: [js.configs.recommended, tseslint.configs.disableTypeChecked],
    languageOptions: {
      globals: globals.node,
    },
  },

  // Prettier compatibility - must always be LAST.
  eslintConfigPrettier,
]);
