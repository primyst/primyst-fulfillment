# Primyst Fulfilment

Primyst Fulfilment is a simulated production-grade internal business operations platform for a UK wholesale distribution company.

## Purpose

The system centralises:

- customers
- products
- orders
- payments
- fulfilment
- inventory
- staff access
- audit history
- operational and management reporting

The portfolio objective is to demonstrate that Primyst Solutions can understand a business process and engineer software around it—not just build marketing websites.

## Core operational flow

Customer request  
→ staff creates order  
→ payment initiated  
→ Paystack payment  
→ verified webhook  
→ order marked paid  
→ fulfilment created  
→ picking  
→ packing  
→ dispatch  
→ delivery  
→ reporting and audit trail

## Engineering principles

1. Server-side authorization is authoritative.
2. Never trust client input.
3. Database constraints protect critical invariants.
4. Critical multi-step operations use transactions.
5. External callbacks are authenticated and idempotent.
6. Important operational changes are auditable.
7. Business logic lives outside UI components.
8. We build the engine before polishing the interface.
9. External services are introduced only when the requirement needs them.
10. Prefer a simple production-shaped architecture over unnecessary complexity.

## Initial stack

- Next.js App Router
- TypeScript
- Node.js
- PostgreSQL
- Drizzle ORM
- Zod
- Better Auth
- Paystack
- Vitest
- Playwright
- Vercel

## Current status

**Phase 0 — Discovery and architecture**

The repository is intentionally starting from an empty state. Domain rules, workflows, data relationships, authorization boundaries, and failure cases are being defined before substantial feature implementation.

## Development phases

1. Discovery and domain rules
2. Architecture and database model
3. First vertical slice: Customer → Order → Payment → Webhook → Paid Order → Fulfilment → Audit
4. Operations: products, inventory, staff and RBAC
5. Management: search, filtering, reporting and exports
6. Production hardening: validation, security, testing, observability and deployment
7. Advanced capabilities only where justified
