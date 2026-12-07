# @repo/ui

The design system for every workspace app: shadcn/Aceternity primitives, generic components, layout shell, hooks, tokens, and fonts. Consumed as source; there is no build step.

## Imports

Subpath imports only, for example `@repo/ui/components/button`. ESLint rejects the bare package and `@/` inside it.

## New workspace app

1. Add the dependency: `"@repo/ui": "workspace:*"`.
2. Import the package as source. It does not depend on Next.js.
3. In the app stylesheet, import the design system first. Add app-only rules after it:

   ```css
   @import '@repo/ui/styles.css';
   ```

4. In the root layout, apply the font and canvas, and wrap in the theme provider:

   ```tsx
   import { ThemeProvider } from '@repo/ui/components/theme-provider';
   import { geistMono } from '@repo/ui/lib/fonts';

   <html className={`${geistMono.className} antialiased`} suppressHydrationWarning>
     <body className="bg-app-dots">
       <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
         {children}
       </ThemeProvider>
     </body>
   </html>;
   ```

5. Copy `apps/www/components.json` so the shadcn CLI resolves `ui` and `utils` to this package.

`RouteViewTransition` uses React 19.3 `<ViewTransition>`.

## Add a primitive

```sh
pnpm ui:add <component>
```

## Test

```sh
pnpm --filter @repo/ui test
```

## Storybook

Stories live in `src/stories`, one file per reusable component. The preview loads the design-system stylesheet and defaults to the dark theme.

```sh
pnpm storybook
pnpm build-storybook
```
