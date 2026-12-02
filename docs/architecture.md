# Architecture

`src/app` owns routes, layouts, route-specific metadata, and route files. `src/components/layouts` contains shared structural components. `src/components/ui` contains reusable UI primitives, including shadcn/ui components. `src/lib` is limited to external-library setup, adapters, and wrappers; the shadcn-required `utils.ts` is the sole shared-utility exception. It must not become a general utilities or business-logic directory. `src/styles` owns global styles, tokens, and local fonts.

Create `features`, `hooks`, `utils`, `types`, `constants`, `apis`, `queries`, and `providers` only when a concrete use case exists. Dependencies must point from routes and features to shared modules, not the reverse. Keep shared UI independent of route-specific and business concerns.