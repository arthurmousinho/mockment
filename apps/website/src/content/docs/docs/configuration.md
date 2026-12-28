---
title: Configuration
description: Configure Mockment's local API, web app, and database.
---

Mockment reads API settings from `apps/api/.env` and web app settings from `apps/web/.env.local`. As described in [Installation](../installation/), `pnpm dev` creates these files from their corresponding `.env.example` files when they are missing; it does not overwrite existing files. The values below are the supplied example values, not fallback defaults in the API schema.

## Required configuration

The API validates all settings in the following tables at startup. The example files provide values for the standard local setup, so no manual edits are needed for that setup. The web app also needs `VITE_API_URL` to reach the API.

### API and web app

| Setting        | Purpose and accepted values                                                                                 | Supplied example value         |
| -------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `NODE_ENV`     | API environment: `development`, `test`, or `production`.                                                    | `development`                  |
| `HOST`         | Required string in the API configuration. The current server listens on `0.0.0.0` regardless of this value. | `0.0.0.0`                      |
| `PORT`         | API listening port; a positive integer.                                                                     | `8080`                         |
| `API_VERSION`  | String used in the API route prefix, `/api/<version>`.                                                      | `v1`                           |
| `WEB_URL`      | Valid web app URL used for CORS and generated checkout links and redirects.                                 | `http://localhost:4200`        |
| `VITE_API_URL` | API base URL used by the web app, including the versioned prefix. Set this in `apps/web/.env.local`.        | `http://localhost:8080/api/v1` |

### Database

Set these in `apps/api/.env`. The Prisma migration configuration uses `DATABASE_URL`; the running API uses the separate `DATABASE_*` connection fields. Keep both sets pointed at the same database.

| Setting             | Purpose and accepted values                       | Supplied example value                                                        |
| ------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------- |
| `DATABASE_URL`      | Valid MySQL connection URL for Prisma migrations. | Local `mockment` database on `localhost:3306`, using the Compose credentials. |
| `DATABASE_HOST`     | Database host string.                             | `localhost`                                                                   |
| `DATABASE_PORT`     | Database port; a positive integer.                | `3306`                                                                        |
| `DATABASE_USER`     | Database user string.                             | `root`                                                                        |
| `DATABASE_PASSWORD` | Database password string.                         | The local development password in `apps/api/.env.example`.                    |
| `DATABASE_NAME`     | Database name string.                             | `mockment`                                                                    |

The development Compose configuration starts MySQL 9.4 on host port `3306`, with database `mockment` and a persistent `mockment_mysql-data` volume. Its credentials are fixed in `infra/dev/compose.yaml`; changing the API environment alone does not reconfigure the container or its existing data.

:::caution
The supplied database credentials are for local development. Do not use real customer or payment data, and do not commit credentials or private environment files.
:::

## Optional customization

The settings above are required, but their supplied values can be customized for a local setup. For example, to run the API on a different port while keeping the default API version, change both files:

```dotenv title="apps/api/.env"
PORT=8081
```

```dotenv title="apps/web/.env.local"
VITE_API_URL="http://localhost:8081/api/v1"
```

These are excerpts; keep the other required settings in place. Restart the affected processes after editing. If you change `API_VERSION`, update `VITE_API_URL` to match; the generated OpenAPI server URL currently contains `/api/v1`, so its interactive requests may need adjustment for another version. The web development server is configured for port `4200` in `apps/web/vite.config.ts`; if its address changes, update `WEB_URL` to match.
