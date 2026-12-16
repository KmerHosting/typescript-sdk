<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/KmerHosting/typescript-sdk/main/.github/assets/logo-inline-white.png">
  <img src="https://raw.githubusercontent.com/KmerHosting/typescript-sdk/main/.github/assets/logo-inline-blue.png" alt="KmerHosting" height="56">
</picture>

# KmerHosting TypeScript SDK

**Every operation of the KmerHosting API, from Node.js, Bun or Deno.**

[![CI](https://github.com/KmerHosting/typescript-sdk/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/KmerHosting/typescript-sdk/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@kmerhosting/sdk.svg?logo=npm)](https://www.npmjs.com/package/@kmerhosting/sdk)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![Node 18+](https://img.shields.io/badge/node-18%2B-339933.svg?logo=nodedotjs&logoColor=white)](https://nodejs.org)

[API reference](https://api.kmerhosting.com/docs) · [Changelog](CHANGELOG.md)

</div>

---

The official TypeScript client for the [KmerHosting API](https://api.kmerhosting.com/docs).
Everything a customer can do in the KmerHosting Dashboard for their own account: account, support,
billing, credit recharges and pending orders, Domains, Email Hosting, Shared Hosting, LXC and KVM
servers, the partner, reseller and affiliate programs. No dependencies, ESM, typed.

## Install

```bash
npm install @kmerhosting/sdk
```

## Use

Create an API key in the Dashboard (Settings, API keys) with the scopes you need, then:

```ts
import { KmerHostingClient } from "@kmerhosting/sdk";

const client = new KmerHostingClient(); // KMERHOSTING_API_KEY, or { apiKey }

const domains = await client.domains.list();
const orders = await client.billing.orders.list();
const ticket = await client.call("support.tickets.create", { body: { subject: "DNS", message: "Hello" } });
const instance = await client.call("lxc.instances.read", { params: { serviceId: "8c1f0d4e-..." } });
```

- **Typed methods:** `account`, `services`, `domains` (DNS, search), `email`, `hosting`, `lxc`,
  `kvm` and `billing`.
- **Every operation:** `client.call(name, { params, query, body })` runs any operation by its name
  or `operationId`; `operationsByTag("billing")` lists them. The full list, with fields and scopes,
  is in the [API reference](https://api.kmerhosting.com/docs).
- **Files:** `client.callRaw("billing.documents.pdf", { params: { documentId } })` returns the
  `Response` as it came.
- **Domain search:** `client.domains.search(["example.com", "example.cm"])` is public, needs no key,
  and takes up to 20 domains, 20 searches a minute per IP.

## Orders and recharges

- **Purchases:** anything paid from the account credit needs the `orders:write` scope, used only from
  the key's allowed IPv4 addresses. `spendsCredit(findOperation(name)!)` tells them apart.
- **Pending orders:** a Shared Hosting purchase or a domain registration or transfer made in the
  Dashboard without enough credit waits 14 days. `billing.orders.list()` gives each one with its
  payment link; `billing.orders.pay(token)` pays it from the credit.
- **Recharges:** `billing.recharges.create({ amountUsd: 10, gateway: "notchpay" })` returns the
  payment link. `retryOf: [id]` retries failed recharges, `billing.recharges.abandon([id])` drops them.

## Errors and retries

- **Errors:** `KmerHostingError` carries `status`, `code` (such as `insufficient_scope` or
  `insufficient_credit`), `message` and `requestId`. A missing path parameter or required field is
  refused before anything is sent.
- **Retries:** `429`, `502`, `503` and `504` are retried 3 times with backoff, honoring
  `Retry-After`; a change keeps the same `Idempotency-Key`. `RateLimitError` adds `retryAfter`.
  Tune with `{ retry: { maxAttempts: 5 } }` or turn off with `{ retry: false }`.
- **Keys:** use the SDK in a trusted server runtime. It never stores a key.

## Development

```bash
bun test && bun run typecheck && bun run build
python3 -I scripts/sync-operations.py openapi/openapi.json src/operations.ts
```

The second command regenerates the operation table from the OpenAPI copy; CI checks that it is up
to date.

## License

[Apache License 2.0](LICENSE). KmerHosting trademarks are not granted by the license.
