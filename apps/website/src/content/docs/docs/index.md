---
title: Getting started
description: Get Mockment running locally and explore its payment simulation tools.
---

Mockment is a local-first payment gateway simulator for development, testing, and learning.

## Prerequisites

Install Node.js 24, pnpm, Git, and Docker with Docker Compose. Make sure the Docker daemon is running.

## Run Mockment

```bash
git clone https://github.com/arthurmousinho/mockment.git
cd mockment
pnpm install
pnpm dev
```

The development command starts the local database, applies migrations, and starts the API and web app. It may ask whether to keep or reset the virtual clock.

Open the web app at [localhost:4200](http://localhost:4200) to follow its guide and create an API key. Explore the API using the [Scalar reference](http://localhost:4200/scalar-api-doc) or the [Swagger reference](http://localhost:8080/api/v1/docs).
