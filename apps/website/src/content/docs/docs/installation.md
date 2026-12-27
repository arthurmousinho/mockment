---
title: Installation
description: Install and run Mockment locally from source.
---

## Prerequisites

Install the following tools:

- Node.js 24, matching the project's CI environment.
- pnpm 10.1.0, the version declared in the repository's `package.json`.
- Git.
- Docker with Docker Compose. Start the Docker daemon before running Mockment.

With the default configuration, ports 3306, 8080, and 4200 must be available. The first startup also needs access to the MySQL container image if it is not already available locally.

## Get the source and install dependencies

Clone the repository and install its workspace dependencies from the repository root:

```bash
git clone https://github.com/arthurmousinho/mockment.git
cd mockment
pnpm install
```

## Prepare the environment and start Mockment

From the repository root, run:

```bash
pnpm dev
```

The command prepares and starts the local environment:

1. Creates `apps/api/.env` and `apps/web/.env.local` from their example files if they do not already exist. Existing files are preserved.
2. Starts the MySQL container and waits for it to become healthy.
3. Generates the Prisma client and applies development database migrations.
4. Checks the virtual clock, then starts the API and web app.

:::note
If an existing virtual clock differs from system time, startup may ask you to keep it or reset it. This choice requires an interactive terminal.
:::

## Access and verify the application

Once startup completes, open these default local addresses:

| Interface             | URL                                                                          |
| --------------------- | ---------------------------------------------------------------------------- |
| Web app and guide     | [http://localhost:4200](http://localhost:4200)                               |
| Mockboard             | [http://localhost:4200/mockboard](http://localhost:4200/mockboard)           |
| REST API              | [http://localhost:8080/api/v1](http://localhost:8080/api/v1)                 |
| Scalar API reference  | [http://localhost:4200/scalar-api-doc](http://localhost:4200/scalar-api-doc) |
| Swagger API reference | [http://localhost:8080/api/v1/docs](http://localhost:8080/api/v1/docs)       |

To verify the setup, confirm that the terminal reports the development infrastructure is healthy and the API and web app have started. Open the web app and the Swagger reference, then use the web app's guide to create a local API key and make a request through an interactive reference.

:::caution
Use synthetic data only. Mockment does not process real payments and must not receive real customer or payment data.
:::
