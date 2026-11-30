---
name: database-development
description: Change Mockment's Prisma schema, migrations, generated client usage, or persistence model.
---

# Database development

Use `apps/api/prisma/schema.prisma` as the schema source and inspect related models, services, and `apps/api/prisma/migrations/` before changing persistence. Prisma uses MySQL; services share `prismaSingleton` from `apps/api/src/config/prisma.ts`.

- Follow existing mappings, relationships, and ID generation patterns for the affected models. Consider existing local data and API or saved-scenario compatibility.
- For schema changes, use a descriptive lowercase snake_case migration name beginning with the operation, such as `add_checkout_item_table`, `alter_checkout_add_expires_at_and_completed_at_fields`, or `drop_api_key_relations`. Include the affected model and change; let Prisma prefix the migration directory with its timestamp. Regenerate the Prisma client and do not edit generated files.
- Review migration SQL for data loss and ordering. Do not apply migrations to a database merely as incidental validation; use a disposable database when migration execution is needed and authorized.
- Reuse generated Prisma types and existing pagination or search helpers where applicable. Handle database errors consistently with the affected service rather than introducing a global mapper.

Validate the schema and generated client as appropriate, inspect the migration and affected queries, and run `pnpm --filter @mockment/api build`. Report whether migration execution was verified.
