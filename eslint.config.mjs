import js from '@eslint/js';
import reactPlugin from 'eslint-plugin-react';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const nextImports = {
  paths: [
    {
      name: 'next',
      message:
        'Use AppLink from @repo/ui/lib/app-link, Image from @/components/image, and @tanstack/react-router. Flags come from @/lib/flag.',
    },
    { name: 'flags/next', message: 'Declare flags with @/lib/flag.' },
  ],
  patterns: [
    {
      group: ['next/*'],
      message:
        'Use AppLink from @repo/ui/lib/app-link, Image from @/components/image, and @tanstack/react-router. Flags come from @/lib/flag.',
    },
  ],
};

const noEnum = {
  selector: 'TSEnumDeclaration',
  message: 'Use an `as const` object or a union instead of an enum.',
};

// House design rules a regex can see in a className string.
const bannedClass =
  /(^|\s)(hover:text-yellow-\S+|tracking-\[0\.1\d*em\]|backdrop-blur\S*|bg-gradient-\S+|bg-linear-\S+|font-serif|font-sans|rounded-[23]xl)(\s|$)/;
const appDesign = [
  noEnum,
  {
    selector: 'JSXOpeningElement[name.name="table"]',
    message:
      'Catalogs are list rows, not tables. Copy the row in apps/www/src/components/apps-block.tsx.',
  },
  {
    selector: `JSXAttribute[name.name="className"] Literal[value=${bannedClass}]`,
    message:
      'Off-brand class: hover is underline not yellow text, no uppercase tracked labels, glass, gradients, second font, or large radius.',
  },
  {
    selector: `JSXAttribute[name.name="className"] TemplateElement[value.raw=${bannedClass}]`,
    message:
      'Off-brand class: hover is underline not yellow text, no uppercase tracked labels, glass, gradients, second font, or large radius.',
  },
  {
    selector: 'JSXOpeningElement[name.name="img"]',
    message: 'Use Image from @/components/image.',
  },
  {
    selector:
      'JSXOpeningElement[name.name="a"] > JSXAttribute[name.name="href"] > Literal[value=/^\\//]',
    message: 'An in-app path uses AppLink from @repo/ui/lib/app-link.',
  },
];

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx,js,jsx,mjs,cjs}'],
    plugins: {
      react: reactPlugin,
      'react-hooks': reactHooksPlugin,
    },
    languageOptions: {
      globals: {
        React: 'readonly',
        JSX: 'readonly',
        console: 'readonly',
        process: 'readonly',
        module: 'readonly',
        require: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
        URL: 'readonly',
        Response: 'readonly',
        Request: 'readonly',
        fetch: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
        Buffer: 'readonly',
        global: 'readonly',
        exports: 'readonly',
        document: 'readonly',
        window: 'readonly',
        navigator: 'readonly',
        HTMLElement: 'readonly',
        HTMLDivElement: 'readonly',
        HTMLButtonElement: 'readonly',
        HTMLInputElement: 'readonly',
        HTMLTextAreaElement: 'readonly',
        HTMLFormElement: 'readonly',
        HTMLAnchorElement: 'readonly',
        HTMLImageElement: 'readonly',
        MouseEvent: 'readonly',
        KeyboardEvent: 'readonly',
        Event: 'readonly',
        Element: 'readonly',
        Node: 'readonly',
        NodeJS: 'readonly',
        ResizeObserver: 'readonly',
        IntersectionObserver: 'readonly',
        MutationObserver: 'readonly',
        requestAnimationFrame: 'readonly',
        cancelAnimationFrame: 'readonly',
        getComputedStyle: 'readonly',
      },
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-empty-object-type': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-require-imports': 'off',
      'prefer-const': 'warn',
      'no-undef': 'off',
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'no-restricted-imports': ['error', nextImports],
      'no-restricted-syntax': ['error', noEnum],
      '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
    },
  },
  {
    files: ['apps/*/src/**/*.tsx'],
    rules: {
      'no-restricted-syntax': ['error', ...appDesign],
      'no-restricted-imports': [
        'error',
        {
          paths: [
            ...nextImports.paths,
            {
              name: '@tanstack/react-router',
              importNames: ['Link'],
              message: 'Use AppLink from @repo/ui/lib/app-link.',
            },
            { name: '@repo/ui', message: 'Import a subpath: @repo/ui/components/<name>.' },
          ],
          patterns: [
            ...nextImports.patterns,
            {
              group: ['@radix-ui/*', 'radix-ui', '@base-ui-components/*'],
              message: 'Primitives live in @repo/ui. Add one with `pnpm ui:add <name>`.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['packages/ui/src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          ...nextImports,
          patterns: [
            ...nextImports.patterns,
            {
              group: ['@/*'],
              message:
                '@/ resolves against the consuming app. Use a relative or @repo/ui/... import.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        noEnum,
        {
          selector:
            'CallExpression[callee.object.name="vi"][callee.property.name=/^(mock|doMock)$/] > Literal[value=/^(@\\/|@repo\\/|\\.)/]',
          message: 'Mock system boundaries (fetch, clipboard, flags SDK) only, not modules we own.',
        },
      ],
    },
  },
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/.output/**',
      '**/out/**',
      '**/build/**',
      '**/.turbo/**',
      '**/coverage/**',
      '**/storybook-static/**',
      '**/.source/**',
      '**/tools/**',
      '.claude/**',
    ],
  },
);
