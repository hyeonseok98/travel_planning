# Design system

## Foundations

All token values live in `src/styles/globals.css` as CSS custom properties. Tailwind CSS v4 aliases them through `@theme inline`; application components must use semantic utilities instead of literal color values or palette classes.

The color model is semantic: surface and page-background describe placement, text-primary through text-tertiary describe hierarchy, and accent describes the primary action. Feedback colors are reserved for their corresponding states. `accent-decorative` must not communicate state or be the only selection indicator.

Pretendard Variable is the global font. Typography utilities include `text-display`, `text-page-title`, `text-section-title`, `text-heading`, `text-body-large`, `text-body`, `text-label`, and `text-caption`. Use semantic headings for document structure independently of visual scale. Use `tabular-nums` where repeated numbers need alignment.

## Components

Use components from `@/components/ui` and layouts from `@/components/layouts`. The reusable primitives are Button, IconButton, Input, Textarea, Select, Checkbox, RadioGroup, Chip, Badge, SelectionCard, StepProgress, Card, PageContainer, and SectionHeading. Domain cards, itinerary timelines, payment summaries, and result views belong to their future feature scope.

Use a visible label for every input. IconButton requires `label`, Button keeps a minimum 44px default target, and selectable cards expose both a native input and a visible check state. Focus visibility and reduced-motion behavior are global defaults.

## Showcase

`/design-system` renders only in development and returns a 404 in production. Use it to review component states and keyboard focus before introducing a component into a product screen.