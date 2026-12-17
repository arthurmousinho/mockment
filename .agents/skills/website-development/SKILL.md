---
name: website-development
description: Implement or change Mockment's public website, including pages, layouts, components, styling, content, and static site configuration.
---

# Website development

Keep `apps/website` as an independent static website for presenting Mockment. Inspect the existing pages, layouts, components, `apps/website/astro.config.mjs`, and `apps/website/src/styles/global.css` before making changes.

## Architecture

- Use Astro, TypeScript, and Tailwind CSS v4. Prefer native Astro components and static rendering.
- Keep pages responsible for composition, layouts for shared page structure, and components for reusable UI and website sections.
- Use typed component props, semantic HTML, and existing components before introducing abstractions.
- Minimize client-side JavaScript. Do not introduce React, server-side rendering, or additional frameworks without explicit approval.
- Keep the website independent of `apps/api`, `apps/web`, database infrastructure, and the Mockment runtime.

## Design system

- Use GitHub Primer Primitives as the source of truth for design tokens and Primer Brand as the reference for website composition and visual patterns.
- Map Primer semantic tokens to Tailwind CSS theme variables in the global stylesheet. Reuse existing tokens instead of hardcoding colors, spacing, typography, or other design values.
- Use official Primer Octicons for iconography.
- Follow Primer Brand patterns for navigation, typography, buttons, cards, feature sections, and product showcases.
- Maintain consistent responsive layouts, light and dark themes, accessible contrast, keyboard navigation, and visible focus states.
- Avoid generic SaaS layouts, unnecessary decorative elements, excessive gradients, and animations.

## Content

- Write concise, technical English targeted at software developers.
- Present Mockment as an open-source, local-first payment gateway simulator.
- Verify product capabilities against the current implementation and documentation before describing them.
- Use real product screenshots and synthetic demonstration data. Never imply that Mockment processes real payments.
- Keep installation instructions, repository links, documentation references, and release information accurate.

## Static deployment

- Preserve compatibility with GitHub Pages and Astro's configured `/mockment` base path.
- Use base-aware internal links and asset URLs. Avoid assumptions about deployment at the domain root.
- Keep content and assets available at build time. Do not introduce runtime backend dependencies.
- Preserve SEO metadata, semantic heading hierarchy, and descriptive image alternative text.
- Follow the workspace dependency policies and avoid unnecessary packages.

## Validation

Run `pnpm --filter website build` and applicable lint, formatting, and type-checking commands. Verify affected pages, responsive layouts, themes, accessibility, and generated asset paths when practical.

Do not start the Mockment API, database, or Docker infrastructure to validate the website. Inspect the diff for unrelated changes and report validation results and any limitations.
