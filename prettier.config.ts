/**
 * Prettier Configuration (TypeScript) - NetworkConnection
 */

import type { Config } from 'prettier';
import type { PluginOptions } from 'prettier-plugin-tailwindcss';

const config: Config & PluginOptions = {
  // PRINT WIDTH
  // Prettier will try to keep lines at or below this character count. This is a soft target, not a hard limit — Prettier will exceed it when breaking a line would make things less readable.
  printWidth: 80,

  // TAB WIDTH
  // Number of spaces per indentation level.
  tabWidth: 2,

  // TABS vs SPACES
  // false → use spaces (industry standard for JS/TS/Node ecosystems).
  useTabs: false,

  // SEMICOLONS
  // true → print semicolons at the ends of statements. Prevents ASI (Automatic Semicolon Insertion) edge-case bugs.
  semi: true,

  // QUOTES
  // true → prefer single quotes over double quotes where possible. Prettier will still use double quotes when the string itself contains a single quote to avoid escaping.
  singleQuote: true,

  // QUOTE PROPS
  // "as-needed" → only add quotes around object property names when required.
  quoteProps: 'as-needed',

  // TRAILING COMMAS
  // "all" → trailing commas wherever valid (objects, arrays, function parameters, type parameters). Produces cleaner diffs: adding a new parameter doesn't touch the previous line.
  trailingComma: 'all',

  // BRACKET SPACING
  // true → spaces inside object literal braces: { foo: bar }
  bracketSpacing: true,

  // BRACKET SAME LINE (JSX)
  // false → put the closing `>` of a multi-line JSX element on its own line. Applies to JSX/TSX only (client); irrelevant for server-side code.
  bracketSameLine: false,

  // ARROW FUNCTION PARENS
  // "always" → always include parens around arrow-function parameters, even when there is only one: (x) => x. Consistent and makes adding more params or TypeScript annotations easier.
  arrowParens: 'always',

  // END OF LINE
  // "lf" → Unix-style line endings (\n). Prevents Windows (\r\n) line endings from polluting git diffs when developers work across platforms.
  endOfLine: 'lf',

  // EMBEDDED LANGUAGE FORMATTING
  // "auto" → format embedded code blocks (e.g. SQL / HTML inside template literals) when Prettier can identify the language.
  embeddedLanguageFormatting: 'auto',

  plugins: ['prettier-plugin-tailwindcss'],

  // Tailwind v4: point at the CSS file that contains `@import "tailwindcss";`
  tailwindStylesheet: './client/src/index.css',

  // Also sort classes inside helper calls, e.g. clsx('...'), cn('...')
  tailwindFunctions: ['clsx', 'cn'],

  // PER-FILE OVERRIDES
  // Use `overrides` to apply different options to specific file patterns. These override only the keys listed; all other base options above continue to apply.
  overrides: [
    // ── JSON / config files
    // Wider print width is fine for configuration files since they aren't read
    // as narrative prose; deep nesting requires more horizontal space.
    {
      files: ['**/*.json', '**/*.json5', '**/*.jsonc'],
      options: {
        printWidth: 120,
        trailingComma: 'none', // JSON spec does not allow trailing commas.
      },
    },

    // ── Markdown
    // Disable prose wrapping so Markdown files aren't reflowed on every save.
    // GitHub / GitLab render Markdown with soft-wrap; line breaks in source
    // are therefore cosmetic and cause noisy diffs.
    {
      files: ['**/*.md', '**/*.mdx'],
      options: {
        proseWrap: 'preserve',
        printWidth: 120,
      },
    },

    // ── YAML
    // Single quotes are not idiomatic in YAML; double quotes are safer because
    // YAML has its own escape rules that differ from JavaScript.
    {
      files: ['**/*.yml', '**/*.yaml'],
      options: {
        singleQuote: false,
      },
    },
  ],
};

export default config;
