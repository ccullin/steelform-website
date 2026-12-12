# AGENTS.md

## Stack (npm lockfile versions)
- Next.js 16.4.6 (App Router, Turbopack), React/React DOM 19.3.0, TypeScript 5.9.3 (`strict`).
- Tailwind CSS and `@tailwindcss/turbopack` 4.3.3; ESLint 9.39.5 with `eslint-config-next` 16.4.6.
- Sanity CMS/Studio 6.24.0 (GROQ), `next-sanity` 13.4.0, `@sanity/vision` 6.24.0, `@sanity/image-url` 2.2.0, and `styled-components` 6.6.0. Icons: `lucide-react` 1.78.0.

## Folders
- `src/app/`: `page.tsx` routes, `[slug]` dynamic segments, `layout.tsx` site shell, `api/**/route.ts` handlers, and embedded Studio at `/studio`.
- `src/components/`: shared PascalCase TSX components (Header, Footer, CallToAction); reserve `'use client'` for interactive components such as Header, ContactForm, and ProjectGallery.
- `src/lib/`: shared SEO and Sanity client, GROQ queries, types, and image helpers; `@/` resolves to `src/`.
- `sanity/`: Studio schemas, structure, and helpers; `sanity.config.ts` configures the Studio. `public/`: URL-served static assets, including `branding/` and `icons/`.

## Tailwind
- `src/app/globals.css` imports Tailwind and defines `@theme` tokens; the root layout loads it. Use JSX utilities and brand tokens (`bg-steelform-primary`, `text-steelform-secondary`, `bg-steelform-accent`, `bg-steelform-light`) over new hex values.
- Use mobile-first utilities (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`) and state variants (`hover:`, `group-hover:`, `focus-visible:`).
- Reuse `src/components/layout/` wrappers: `Container` (`max-w-7xl`), `WideContainer` (`max-w-6xl`), and `ContentContainer` (`max-w-4xl`). Reuse `CallToAction` for shared CTAs.

## Checks (from project root)
- Lint: `npm run lint`
- Typecheck: `npx next typegen && npx tsc --noEmit`
- Build: `npm run build` (requires `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
