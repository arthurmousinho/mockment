---
title: Introduction
description: Learn what Mockment simulates and how it supports local development and testing.
---

Mockment is an open-source, local-first payment gateway simulator for development, testing, and learning. It lets developers explore payment integrations without an external payment provider or real money.

Mockment exists to make payment workflows easier to experiment with locally. It helps developers building integrations test application behavior, reproduce workflows, and explore recurring billing without waiting for real billing dates. It is also a learning project for people who want to understand how payment systems work.

The API, web app, and database run locally. Once dependencies and the database image are available, local workflows do not require a provider account or an internet connection. The project is open source under the MIT License, and its APIs and behavior may evolve.

## Main capabilities

- Simulate payment lifecycles, refunds, and checkout sessions.
- Explore subscriptions and recurring billing with a virtual clock.
- Build and save simulation scenarios, then inspect their results and errors.
- Inspect events and test signed webhook deliveries and retries.
- Work with synthetic customers, products, and invoices, and explore the API through interactive references.

## What Mockment is not

Mockment is not a real payment gateway or a production payment processor. It does not process real financial transactions or transfer money. Transactions, invoices, and payment events are simulated.

:::caution
Do not provide real customer data, payment credentials, or sensitive financial information to Mockment. Use synthetic data only.
:::
