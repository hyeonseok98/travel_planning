<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project workflow

Read [docs/engineering.md](docs/engineering.md) for code conventions, [docs/architecture.md](docs/architecture.md) for module boundaries, [docs/design-system.md](docs/design-system.md) for UI ownership, and [docs/decisions.md](docs/decisions.md) for accepted decisions.

Before implementation, inspect relevant existing code and keep changes scoped. Use pnpm. After a meaningful change, run `pnpm typecheck`, `pnpm lint`, and `pnpm build` when the change affects the relevant surface. Do not add UI, routes, data libraries, or environment variables before a concrete requirement exists.

## Commit handoff

After every completed task, provide a Conventional Commit-style commit title with a prefix (`feat`, `fix`, `refactor`, `docs`, `style`, `chore`, or `test`) and a concise commit body that explains the change and validation performed.
