# Architecture

## System boundary

Primyst Fulfilment is a single-business internal operations application. It is not a multi-tenant SaaS product.

### Main layers

- Web/application layer — Next.js App Router routes, server actions/API endpoints, UI.
- Application/domain layer — use cases, business rules, authorization checks, state transitions.
- Data layer — PostgreSQL, Drizzle ORM, transactions, constraints and indexes.
- Integration layer — Paystack webhooks and payment API, with other integrations added only when justified.

The UI is a client of the application layer. It is never the security boundary.

## Module boundaries

The initial domain modules are:

- customers
- products
- orders
- payments
- fulfilment
- inventory
- staff
- audit
- reports

Modules may depend on lower-level shared infrastructure, but business rules should not be hidden inside React components.

## Request lifecycle

For a state-changing operation:

1. Authenticate the staff member.
2. Validate input with a schema.
3. Authorize the requested operation on the server.
4. Load the relevant domain records.
5. Apply business rules.
6. Execute required database changes atomically.
7. Record an audit event when the operation is auditable.
8. Return a safe result to the caller.

## External webhook lifecycle

1. Receive the raw webhook request.
2. Verify the Paystack signature.
3. Parse and validate the event.
4. Identify the transaction.
5. Check whether the event has already been processed.
6. Reconcile the payment against the expected order.
7. Apply the payment/order transition in a transaction.
8. Record the processing result.
9. Return a successful response only when the event is safely handled or intentionally recognized as already handled.

## State modelling

Order, payment and fulfilment are separate state dimensions.

An order must not use one giant status field to represent every operational concern.

Example states:

- Order: draft, awaiting_payment, paid, cancelled, refunded
- Payment: pending, successful, failed, refunded
- Fulfilment: pending, picking, packing, dispatched, delivered, cancelled

Exact states are subject to the domain model and may change before implementation.

## Security boundary

Security is layered:

- authentication proves identity
- server-side authorization proves permission
- Zod validates input shape and semantics
- PostgreSQL constraints protect data integrity
- transactions protect atomicity
- idempotency protects repeatable external operations
- audit logs provide accountability
- environment variables/secrets stay server-side

No UI control is considered a security mechanism.

## Deliberate non-goals

The first version will not introduce:

- microservices
- Kubernetes
- multi-tenancy
- unnecessary event infrastructure
- customer self-service ordering
- AI features
- a large design system
- unnecessary third-party integrations
