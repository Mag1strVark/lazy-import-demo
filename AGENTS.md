# Repository Guidelines

Vite + React 19 + TypeScript demo of on-demand module loading. Preserve the existing Russian UI copy.

## Project Structure & Module Organization

- `index.html` and `src/main.tsx`: browser entry point and React root.
- `src/App.tsx`: interactive demo, statistics, and error handling.
- `src/lib/index.ts`: public barrel and lazy-import registry. Add new lazy exports here and to `LibAPI`.
- `src/lib/lazy.ts`: Promise cache. Successful modules stay cached; failed loads are evicted so they can be retried.
- `src/lib/components/`: React components (`Button.tsx`, `Chart.tsx`).
- `src/lib/utils/`: pure utilities (`format.ts`, `date.ts`).
- `src/styles.css`: shared application and library styles.
- `dist/`: generated output; do not edit or commit.

## Build, Test, and Development Commands

- `npm install` - install dependencies from the lockfile.
- `npm run dev` - start the Vite development server with HMR.
- `npm run typecheck` - run a strict TypeScript check with no emit.
- `npm run build` - typecheck, then create the production bundle in `dist/`.
- `npm run preview` - serve the production build.

Use npm for consistency with the committed lockfile.

## Coding Style & Naming Conventions

Use two-space indentation, single quotes, semicolons, and trailing commas. Prefer `import type` and extensionless local imports. TypeScript is strict; unused locals and parameters fail.

Name React components and `.tsx` files in PascalCase (`Button.tsx`), functions and variables in camelCase, constants in `UPPER_SNAKE_CASE`, and CSS classes in kebab-case (`lib-button`). Export library components and utilities by name; keep imports flowing through `src/lib/index.ts`.

No formatter or linter is configured. Match surrounding code and run `npm run typecheck` after edits.

## Testing Guidelines

No test runner or coverage threshold is configured. Required checks are `npm run typecheck` and `npm run build`. For loading changes, verify in DevTools -> Network that each module fetches its chunk once and repeated calls use the cached Promise. If tests are added, colocate `*.test.ts(x)` files and add the test script to `package.json`.

## Commit & Pull Request Guidelines

This checkout has no Git history. Use imperative Conventional Commit subjects such as `feat: add lazy date formatter` or `fix: evict failed module loads`, under 72 characters. Pull requests should include a summary, linked issue when applicable, verification commands, and screenshots for UI changes. Do not commit `node_modules/` or `dist/`; both are ignored.
