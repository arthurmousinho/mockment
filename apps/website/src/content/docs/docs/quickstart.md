---
title: Quickstart
description: Create and verify your first simulated payment in Mockment.
---

## 1. Open Mockment and create an API key

Open [http://localhost:4200](http://localhost:4200). Go to **API Keys**, select **New API Key**, enter a name such as `Quickstart`, and select **Save**. Copy the key before closing the dialog; it will not be shown again.

## 2. Create a payment

Go to **Payments** and select **New Payment**. Enter an amount of `10,00`, select **BRL** and **PIX**, paste your API key, and select **Save**. Leave the optional details empty.

The form sends a request to `POST /api/v1/payments` with your key as a bearer token and this JSON body:

```json
{
  "amountInCents": 1000,
  "currency": "BRL",
  "method": "PIX"
}
```

A successful creation returns HTTP `201`. The response includes these fields; the payment ID and timestamps are generated for your run:

```json
{
  "amountInCents": 1000,
  "currency": "BRL",
  "method": "PIX",
  "status": "CREATED"
}
```

## 3. Process and approve it

In the Payments list, find the new payment and open its **Actions** menu. Select **Process**, then open the same menu again and select **Approve**. The status moves from `CREATED` to `PROCESSING` and then to `APPROVED`.

## 4. Inspect and verify the result

From the payment's **Actions** menu, select **Details**. Confirm that the amount is BRL 10.00, the method is PIX, and the status is `APPROVED`. The **Events** section records the creation, processing, and approval events for this payment. This confirms the simulated workflow completed; no money was transferred.
