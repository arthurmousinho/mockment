---
name: commit-writing
description: Generate, review, and rewrite Git commit messages following Mockment's established commit conventions. Use when suggesting commit messages, reviewing staged changes, or creating commits.
---

# Commit Writing

## Format

Follow Mockment's Conventional Commits-based format:

`<type>(<scope>): <description>`

For repository-wide changes, omit the scope when appropriate:

`<type>: <description>`

## Types

- `feat`: Add new functionality or extend existing capabilities.
- `fix`: Correct incorrect or unexpected behavior.
- `refactor`: Restructure existing code without changing its intended behavior.
- `ui`: Improve visual presentation, layout, labels, or interface interactions without introducing new functionality.
- `docs`: Add or update documentation.
- `chore`: Perform repository maintenance or update development tooling.
- `style`: Change code formatting without affecting behavior.
- `test`: Add or update tests.
- `perf`: Improve performance.
- `build`: Modify build configuration or dependencies.
- `ci`: Modify continuous integration workflows.
- `revert`: Revert a previous change.

Preserve `ui` as a project-specific commit type. Do not replace it with `style`, which is reserved for source code formatting.

## Scopes

Prefer architectural scopes over domain-specific scopes:

- `api`: Backend implementation.
- `web`: Frontend implementation.
- `db`: Database models, relationships, and migrations.

Use the description to identify the affected domain or feature.

Avoid introducing new scopes unnecessarily.

Omit the scope for changes that affect the entire repository and do not belong to a specific application.

## Writing Guidelines

- Always write commit messages in English.
- Use the imperative mood.
- Start the description with a lowercase letter.
- Keep messages concise, specific, and focused.
- Prefer a single-line commit message.
- Keep the subject within 72 characters whenever practical.
- Do not end the description with a period.
- Do not use emojis or unnecessary punctuation.
- Describe the actual change, not the implementation process.
- Do not mention AI agents, prompts, or generated code.
- Avoid vague descriptions and unnecessary adjectives.
- Follow the terminology already used in the project.

Prefer precise action verbs such as:

`add`, `support`, `include`, `expose`, `remove`, `extract`, `reuse`, `update`, `refine`, `simplify`, `centralize`, `prevent`, `align`, and `emit`.

## Workflow

1. Inspect the staged changes using `git diff --cached`.
2. If no changes are staged, inspect the working tree when suggesting a message.
3. Identify the primary responsibility of the changes.
4. Select the appropriate commit type.
5. Identify the affected architectural scope.
6. Write a concise description using the project's terminology.
7. Verify that the message accurately represents the actual changes.

When changes contain multiple unrelated responsibilities, suggest separate atomic commits instead of generating a generic message.

Do not stage, commit, amend, or push changes unless explicitly requested.

## Examples

### Features

- `feat(api): support product-based checkouts`
- `feat(web): add subscription details skeleton`
- `feat(db): add checkout item model`
- `feat(api): expose product simulation steps`
- `feat(web): add checkout expiration countdown`

### Fixes

- `fix(api): emit checkout expiration events`
- `fix(api): align payment creation response schema`
- `fix(web): simplify payment creation flow`

### Refactoring

- `refactor(api): extract checkout input schemas`
- `refactor(api): centralize due task processing`
- `refactor(web): remove API key identifiers`

### User Interface

- `ui(web): refine checkout labels`
- `ui(web): improve webhook events selection`

### Repository Maintenance

- `chore: configure eslint and prettier`
- `docs: refine agent guidelines`
- `chore: add commit writing skill`

## Anti-patterns

Avoid:

- `update code`
- `fixed some bugs`
- `feat(api): Added checkout support`
- `feat(checkouts): add expiration support`
- `feat(web): add a new amazing checkout page.`
- `style(web): improve checkout layout`

## Output

When asked to generate a commit message, return only the proposed message.

Provide additional context only when requested or when recommending that changes be split into separate commits.
