![Mockment](./.github/assets/banner.png)

# Mockment

> A local-first payment gateway simulator for development, testing, and learning.

## Overview

Mockment lets developers experiment with realistic payment integration workflows
without external payment providers or processing real money. Run the API, web app,
and database locally to explore payment lifecycles, checkout flows, recurring
billing, and webhook handling alongside your own application.

It is designed for developers building integrations, testing application behavior,
and learning how payment systems work. Saved scenarios help reproduce workflows,
and a virtual clock lets you explore billing over time without waiting for the
next billing date. Once dependencies and the database image are available locally,
no provider account or internet connection is needed for local workflows.

Mockment remains a learning project; its APIs and behavior may evolve.

## Features

- **Simulation scenarios:** Build and save visual workflows, connect step outputs
  to later inputs, and inspect live run progress, results, and errors.
- **Virtual clock:** Advance or set simulated time to generate due recurring
  payments and expire checkout sessions without waiting in real time.
- **Payments and refunds:** Exercise idempotent payment creation, processing,
  approval, decline, cancellation, and full refunds.
- **Checkout sessions:** Create standalone, product-based, or subscription
  checkouts with payment method selection, redirects, and optional expiration.
- **Subscriptions and recurring billing:** Configure billing intervals, pause or
  resume subscriptions, and generate payments as billing dates become due.
- **Customers and products:** Manage synthetic customer records and a product
  catalog for payment, checkout, and subscription experiments.
- **Invoices:** Create and manage invoices associated with payments and download
  simulated invoice PDFs.
- **Events and webhooks:** Inspect and replay events, configure signed webhook
  deliveries, and retry deliveries while reviewing their history.
- **Mockboard:** Monitor payment, subscription, and webhook metrics in one place.
- **API keys:** Create, rotate, and revoke local keys for authenticated API operations.
- **Interactive API reference:** Explore request schemas and try endpoints through
  the built-in Scalar and Swagger interfaces.

## Getting Started

Install these prerequisites:

- Node.js 24, matching the project's CI environment.
- pnpm, using the version declared in `package.json`.
- Docker with Docker Compose and a running Docker daemon.
- Git.

From a terminal:

```bash
git clone https://github.com/arthurmousinho/mockment.git
cd mockment
pnpm install
pnpm dev
```

`pnpm dev` creates missing environment files, starts MySQL and waits for it to be
healthy, generates the Prisma client, applies development migrations, checks the
virtual clock, and starts the API and web app. If an existing clock differs from
system time, startup may ask whether to keep it or reset it.

With the default configuration, ports 3306, 8080, and 4200 must be available.

| Application                     | URL                                  |
| ------------------------------- | ------------------------------------ |
| Web app and guide               | http://localhost:4200                |
| Mockboard                       | http://localhost:4200/mockboard      |
| REST API                        | http://localhost:8080/api/v1         |
| Interactive reference (Scalar)  | http://localhost:4200/scalar-api-doc |
| Interactive reference (Swagger) | http://localhost:8080/api/v1/docs    |

Start with the web app's guide, create a local API key, and use the interactive
reference to make your first request. For a reusable workflow, open Simulation
Scenarios and connect payment creation to processing and approval steps.
Use the interactive API reference for endpoint contracts, inputs, and responses.

The website in `apps/website` is a separate starter project and is not
included in `pnpm dev`. To run it independently:

```bash
pnpm website:dev
```

Astro serves the website at http://localhost:4321 by default.

## Tech Stack

| Responsibility             | Technologies                                            |
| -------------------------- | ------------------------------------------------------- |
| API and validation         | TypeScript, Node.js, Fastify, Zod                       |
| Persistence                | MySQL, Prisma                                           |
| Web application            | React, Vite, TanStack Query, Tailwind CSS, shadcn/ui    |
| Website                    | Astro, Starlight, GitHub Pages                          |
| Scenario editor and charts | React Flow, Recharts                                    |
| API reference              | OpenAPI, Swagger UI, Scalar                             |
| Development and testing    | pnpm workspaces, Docker Compose, Vitest, GitHub Actions |

## Contributing

Feedback, bug reports, and payment scenarios that are difficult to reproduce are
welcome through [GitHub issues](https://github.com/arthurmousinho/mockment/issues).
The project is not currently accepting direct code contributions; discuss proposed
changes first. For local experimentation, see the [development guide](./doc/development.md).

## Disclaimer

Mockment is intended for development, testing, and educational purposes. It does
not process real payments or transfer real money. All generated transactions,
invoices, and payment events are simulated.

Do not use real customer information, payment credentials, or sensitive financial data.

## License

[MIT License](./LICENSE) — Copyright (c) 2026 Arthur Mousinho.
