import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: {
        ecmaVersion: 'latest',
        ecmaFeatures: { jsx: true },
        sourceType: 'module',
      },
    },
    rules: {
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', ignoreRestSiblings: true }],
      // These two rules are new "recommended" additions in eslint-plugin-react-hooks v7.
      // They flag many valid patterns already used throughout this codebase — mount-only
      // data loads, prop→draft-state sync, and ref access inside ref-callbacks / event
      // handlers (reported as false positives). Disabled pending a dedicated migration;
      // rules-of-hooks and exhaustive-deps remain active.
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/refs': 'off',
      // Static look belongs in CSS (docs/ui-system.md). Inline style is for runtime
      // values and CSS variables ('--tone': color), which this doesn't flag.
      'no-restricted-syntax': ['warn', {
        selector: "JSXAttribute[name.name='style'] > JSXExpressionContainer > ObjectExpression > Property[value.type='Literal']:not([key.value=/^--/])",
        message: 'Static inline style: use a ui- class, a token or a CSS Module (docs/ui-system.md).',
      }],
    },
  },
  {
    // Out of scope for the CSS migration: Konva editors and html-to-image snapshots.
    files: ['src/components/{menuCanvas,floor}/**', 'src/components/**/{TicketImage,FlyingReceipt}.jsx'],
    rules: { 'no-restricted-syntax': 'off' },
  },
])
