---
name: simulation-development
description: Change Mockment simulation steps, scenario editing and serialization, execution, or run feedback across the API and web app.
---

# Simulation development

Trace changes across step definitions and registration in `apps/api/src/config/simulation/`, scenario schemas and services, the executor, and `apps/web/src/lib/simulation-editor.ts`. Inspect the related UI and HTTP clients when affected.

- Follow existing dotted step IDs, input/output definitions, and executor types. Reuse endpoint schema options where appropriate and keep step definitions aligned with the underlying API.
- Preserve saved ordered scenario steps and `input.__editor` metadata, including connection handles and legacy restoration. Changes to input shapes or handles must account for both editor restoration and execution; inspect existing `migrateInput` examples.
- Account for graph validation, dependency order, connected values, nested/array inputs, execution outcomes, and run updates where relevant. Do not assume the frontend is the only consumer of saved scenarios.
- For a changed scenario format or step, verify existing scenarios still restore and execute, as well as new scenarios saving and running correctly.

Run the affected app builds and relevant lint checks. Exercise representative manual inputs, connections, and compatibility paths when practical; report any unverified paths.
