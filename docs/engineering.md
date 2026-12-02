# Engineering conventions

Code is written in TypeScript with strict mode enabled. Do not use `any`; prefer a precise type, `unknown`, or a generic constraint. Use kebab-case for files and directories, PascalCase for React components, camelCase for functions and variables, and verb-led names for functions.

Use named exports by default. Allow default exports only when required by Next.js file conventions. Use `import type` for type-only imports and use the `@/*` alias for application-source imports instead of deep relative paths.

Keep React Server Components as the default. Add `"use client"` only to the smallest interactive boundary that needs browser APIs, state, effects, or event handlers. Before adding code, check for an existing component or utility that already serves the same purpose.

Avoid three or more levels of props drilling, duplicate behavior, premature abstractions, and speculative functionality. Add a dependency only with a documented, present use case.