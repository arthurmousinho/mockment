# Mockment Agent Guide

## Project Overview

Mockment is a local-first payment gateway simulator and learning project. Preserve its ability
to run and experiment locally;

## Repository Structure

- `apps/api` contains the API, persistence, and simulation logic.
- `apps/web` contains the React application.
- `apps/website` contains the Astro website, styled with Tailwind CSS and deployed to GitHub Pages.
- `scripts/` contains workspace development tooling; `infra/` contains the development and test MySQL Compose configurations.
- `pnpm-workspace.yaml` defines the workspace.

## Development Principles

- Favor simple, readable, maintainable solutions consistent with established architecture.
- Reuse existing code before introducing abstractions, and preserve existing contracts and
  stored scenario compatibility.
- Keep changes focused and preserve the local-first architecture.

## Agent Guidelines

- Inspect relevant implementations, callers, and both sides of changed contracts first.
- Understand existing architectural decisions before introducing patterns or dependencies;
  prefer existing utilities, components, and dependencies.
- Avoid speculative abstractions, premature optimization, unrelated refactoring, and
  architectural changes outside the requested scope.
- Preserve unrelated user changes. Never silently suppress errors or validation failures.

## Tooling and Validation

Use pnpm and the existing lockfile. From the repository root:

- `pnpm lint` and `pnpm lint:fix`: check and fix lint issues.
- `pnpm format:check` and `pnpm format`: check and apply formatting.
- `pnpm typecheck`: run the available workspace typechecks.
- `pnpm --filter @mockment/api build`, `pnpm --filter web build`, and
  `pnpm --filter website build`: run app builds.
- `pnpm website:dev`: run the website independently of the API and React app.

Follow the ESLint, Prettier, and TypeScript configurations. Scope automatic fixes and formatting
to avoid unrelated changes. `pnpm dev` performs database setup and migrations; do not use it as
a read-only validation command.

## Agent Skills

Discover and use relevant project-specific workflows in `.agents/skills/` when available.

## Completion Criteria

Ensure the implementation meets the request and fits the existing architecture. Run applicable
checks, inspect the diff for unintended changes, and report validation results and any existing
failures or blockers transparently.
