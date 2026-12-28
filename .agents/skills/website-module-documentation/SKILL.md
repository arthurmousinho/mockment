---
name: website-module-documentation
description: Create or maintain documentation for Mockment modules under the website's /docs section.
---

# Website module documentation

Inspect the module's actual implementation before writing, including its models, schemas, services, routes, and frontend. Check related modules and existing documentation for consistent terminology and current behavior.

## Page structure

Use the following order, including only sections relevant to the module:

1. **Purpose** — Explain the module's purpose and role within Mockment.
2. **Capabilities** — Describe supported features and operations.
3. **Lifecycle** — Explain states and transitions when applicable.
4. **Usage** — Provide practical instructions and examples.
5. **Limitations** — Describe relevant simulation constraints.

## Content and presentation

- Write concise, technical English using sentence case for headings and active voice where possible. Avoid unnecessary introductions, emojis, and marketing language.
- Use native Starlight components and follow the existing website's styling and navigation conventions. Use base-aware links, including links to related modules when appropriate.
- Use consistent terminology across module documentation and realistic, entirely fictional test data. Never use real customer or payment data.
- Document only implemented behavior and keep pages aligned with the current implementation. Focus on Mockment-specific behavior rather than general payment domain concepts.
- Do not duplicate the OpenAPI specification; link to relevant API reference pages when available and use examples to explain practical usage.

## Usage examples

When a module exposes an HTTP API, use native Starlight `Tabs` and `TabItem` components for representative practical request examples in the Usage section. Use cURL first, followed by JavaScript with native `fetch`, then Python with `requests`, and Java with the standard `java.net.http.HttpClient`. Use `syncKey="http-client"` for every set of HTTP client tabs across module documentation pages so the selected language stays consistent between examples. Write pages using these components in MDX.

Use this illustrative MDX structure:

```mdx
import { Tabs, TabItem } from "@astrojs/starlight/components";

<Tabs syncKey="http-client">
  <TabItem label="cURL">{/* cURL request example */}</TabItem>
  <TabItem label="JavaScript">{/* JavaScript fetch request example */}</TabItem>
  <TabItem label="Python">{/* Python requests example */}</TabItem>
  <TabItem label="Java">{/* Java HttpClient request example */}</TabItem>
</Tabs>
```

- Replace the placeholders with complete, valid code blocks and appropriate language identifiers for syntax highlighting.
- Show the same request and fictional, realistic test data in each language. Verify the endpoint, method, headers, payload, and any authentication against the implementation; include authentication only when the API requires it.
- Use a configurable base URL instead of hardcoding an environment-specific address. Keep examples concise, easy to copy, and idiomatic for each language.
- Avoid unnecessary dependencies and framework-specific abstractions. Do not generate SDK examples unless an official SDK exists.
- Provide response examples separately when useful; do not repeat the same response in every language tab.
- Do not use tabs for commands or content that are not language-specific. Use native Starlight components instead of custom components or additional dependencies.
- Cover representative workflows rather than duplicating every endpoint. Do not invent endpoints, parameters, authentication mechanisms, or response schemas; refer readers to the API reference for exhaustive specifications.

## Validation

Run `pnpm --filter website build` and applicable formatting checks. Verify links and examples against the implementation, inspect the diff, and report any limitations.
