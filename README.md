# Primyst Fulfilment

An internal business operations platform built around a realistic B2B wholesale workflow.

This is a simulated business case study by Primyst Solutions. It is designed to demonstrate how we approach software that supports real operational processes—not just individual screens or CRUD forms.

## What it does

The platform connects the core workflow of a wholesale operation:

**Customers → Orders → Payments → Inventory → Fulfilment → Delivery**

Staff can create customer orders, record externally received payments, reserve inventory, manage warehouse fulfilment, and track important operational activity from one system.

## Core workflow

1. Staff creates an order for a customer.
2. The order is submitted and moves to **Awaiting Payment**.
3. An authorized staff member records and confirms the external payment.
4. The system atomically:
   - confirms the payment
   - marks the order as paid
   - reserves the required inventory
   - creates the fulfilment record
5. Warehouse staff move the fulfilment through:
   **Pending → Picking → Packing → Dispatched → Delivered**
6. Dispatch updates physical inventory and records an inventory movement.
7. Important actions are recorded in the audit trail.

The system is intentionally designed around a B2B workflow where customers may pay through bank transfer, POS, cash, or agreed credit terms rather than checking out through an ecommerce payment page.

## Key capabilities

### Orders
- Customer-linked orders
- Multiple products per order
- Server-calculated totals
- Product name, SKU and price snapshots
- Order lifecycle management
- Customer and shipping information snapshots

### Payments
- Manual payment confirmation
- Bank transfer
- Card/POS
- Cash
- Credit terms
- Other payment methods
- Payment references and notes
- Authorized confirmation by staff

### Inventory
- On-hand and reserved quantities
- Available stock calculated from inventory state
- Stock receipts and adjustments
- Inventory movement history
- Reservation when payment is confirmed
- Physical stock reduction at dispatch
- Protection against invalid inventory states

### Fulfilment
- Pending
- Picking
- Packing
- Dispatched
- Delivered
- Staff assignment
- Tracking reference
- Dispatch and delivery timestamps

### Staff & access control
- Owner
- Administrator
- Operations Manager
- Warehouse Staff
- Accountant
- No public staff signup
- Controlled staff activation
- Staff deactivation
- Server-side role-based authorization
- Authenticated access through Better Auth

### Audit & reporting
- Append-only audit history
- Actor, action, entity and timestamps
- Dashboard operational metrics
- Order activity
- Order and fulfilment pipelines
- Recent activity
- Inventory and operational visibility

## Architecture

The application uses a deliberately simple production-shaped architecture:

**Next.js → Application services → PostgreSQL**

Business rules live in server-side services rather than UI components. API boundaries validate input before it reaches the business layer, authorization is enforced server-side, and PostgreSQL constraints protect important data invariants.

Critical multi-step operations use database transactions.

The system is a single internal application—not a collection of microservices. There is no public signup, customer portal, multi-tenant SaaS layer, or unnecessary external payment infrastructure in the current scope.

## Security principles

- Server-side authorization is authoritative.
- Client input is never trusted.
- Database constraints protect critical invariants.
- Critical operations are transactional.
- Payment confirmation is controlled by authorized staff.
- Staff access can be revoked through deactivation.
- Important business changes are audited.
- Secrets remain server-side.
- Historical operational records are preserved rather than casually deleted.

The URL is not treated as a security boundary. Authentication, authorization and database rules are.

## Tech stack

- Next.js App Router
- TypeScript
- React
- PostgreSQL
- Drizzle ORM
- Zod
- Better Auth
- Vercel
- Neon PostgreSQL
- Vitest
- Playwright

## Deployment

The web application is deployed through Vercel and uses PostgreSQL for persistent operational data.

The repository also contains a separate Remotion-based video project under `video/` for producing product walkthrough/commercial footage. It is intentionally excluded from the Next.js application build.

## Scope

This project deliberately does **not** attempt to be a full ERP.

Current scope focuses on:

- internal staff operations
- customer records
- order management
- manual payment confirmation
- inventory control
- warehouse fulfilment
- staff access control
- auditability
- operational dashboards

Out of scope for the current version:

- public customer checkout
- public signup
- multi-tenancy
- multi-warehouse operations
- procurement/supplier management
- complex accounting
- SaaS billing
- microservices
- Kubernetes
- AI chatbot functionality
- unnecessary third-party payment infrastructure

The goal is not to build the biggest system possible. It is to build a coherent system around a real business workflow, with the right level of engineering for the problem.

## Portfolio context

**Simulated business case study built by Primyst Solutions.**

The project demonstrates our approach to business software: understand how the operation works, model the important relationships and rules, then build the software around them.
