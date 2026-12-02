# Decisions

## Confirmed

- Next.js App Router, React Server Components by default, TypeScript strict mode, Tailwind CSS 4, and pnpm are retained.
- Application source is placed under `src/`, with `@/*` resolving to `src/*`.
- shadcn/ui is initialized with the Radix base and neutral CSS variables. No individual UI component is installed until it is needed.
- Prettier is used for formatting and `eslint-config-prettier` disables conflicting ESLint formatting rules.
- Planner frontend Mock Contracts live in `src/features/planner/mock-data.ts` and `types.ts`. They are explicitly labelled in the UI and must be replaced by the backend Contract adapter before production release.

## Open

- Product design tokens and visual direction.
- Backend, authentication, state management, validation, and data-fetching libraries.
- Environment variables; introduce `.env.example` with the first required variable.