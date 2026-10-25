# Operational Workflow and State Rules

This document defines the business workflow before database implementation.

## 1. Order lifecycle

Customer request -> staff creates draft order -> staff adds customer and items -> server calculates totals -> order is submitted -> payment is requested -> customer pays -> Paystack webhook is received -> payment is verified and reconciled -> order becomes paid -> fulfilment is created -> warehouse picks -> warehouse packs -> order is dispatched -> delivery is confirmed.

### Order states

- draft
- awaiting_payment
- paid
- cancelled
- refunded

Order state describes the commercial lifecycle. It does not describe warehouse progress or payment processing.

### Allowed transitions

| From | To | Rule |
|---|---|---|
| draft | awaiting_payment | Customer, valid items and server-calculated pricing exist. |
| draft | cancelled | Authorized staff abandons the draft. |
| awaiting_payment | paid | A verified successful payment is reconciled to this exact order. |
| awaiting_payment | cancelled | Order is cancelled before successful payment, subject to payment rules. |
| paid | refunded | Authorized refund has been completed/recorded. |

Arbitrary state jumps are rejected. For example, draft -> paid and awaiting_payment -> delivered are invalid.

A paid order must not be changed to cancelled as a shortcut for hiding a financial transaction.

## 2. Order creation

A staff member must be authorized to create an order.

Draft orders may be incomplete.

Before payment submission:

- customer must exist and be eligible
- at least one item must exist
- every quantity must be positive
- every product must exist
- product/business availability rules must pass
- prices must be resolved server-side
- totals must be calculated server-side
- client-provided totals must never be trusted

### Price snapshot

The commercial price used by an order item is stored with that order item. Later product price changes do not silently change existing orders.

## 3. Payment lifecycle

Payment is a separate state machine.

States:

- pending
- successful
- failed
- refunded

A payment represents a transaction/attempt, not a boolean paid flag.

### Payment initiation

1. Authenticate staff.
2. Authorize the operation.
3. Confirm the order is eligible.
4. Calculate/confirm the amount on the server.
5. Create the internal payment record.
6. Initiate the Paystack transaction.
7. Store the provider reference.
8. Return only the information required for payment.

The Paystack amount must come from the trusted server-side order total.

## 4. Paystack webhook

The webhook is untrusted until authenticated.

### Required sequence

1. Receive the raw request body.
2. Verify the Paystack signature.
3. Reject invalid signatures.
4. Parse and validate the event.
5. Identify the provider transaction/reference.
6. Check whether the event/transaction was already processed.
7. Locate the internal payment.
8. Verify the payment belongs to the expected order.
9. Verify amount and applicable currency details.
10. In one database transaction:
   - mark payment successful
   - update order to paid
   - create fulfilment when appropriate
   - record audit event
   - record webhook idempotency/processing state
11. Return success.

### Duplicate webhook

Repeated delivery must be safe. It must not create a second payment, fulfilment, revenue entry, inventory reservation, or equivalent business effect.

### Dangerous webhook cases

Do not mark an order paid when the signature is invalid, the provider reference is unknown, the reference belongs to another order, the amount does not match, or the transaction has already been reconciled elsewhere.

Such cases should be recorded for investigation.

## 5. Fulfilment lifecycle

Fulfilment begins only after the order is eligible.

Normal path:

pending -> picking -> packing -> dispatched -> delivered

Fulfilment states:

- pending
- picking
- packing
- dispatched
- delivered
- cancelled

Fulfilment is independent from order/payment state. An order can be paid while its fulfilment is picking.

An authorized operations manager can assign work to warehouse staff. Warehouse staff can perform only permitted operational actions.

## 6. Inventory

Inventory needs to distinguish stock physically present from stock committed to orders.

Initial concepts:

available = on_hand - reserved

The exact reservation point must be decided before implementation because it affects payment failure, cancellation, concurrency and shortages.

Rules:

- available stock must not become negative unless an explicit backorder policy exists
- the same stock must not be reserved twice for the same order
- concurrent orders must not consume the same available stock
- cancellation releases applicable reservations
- fulfilment completion converts reservations into appropriate stock movements
- material inventory adjustments are auditable

## 7. Partial or unavailable fulfilment

If an item becomes unavailable after payment, staff must not silently edit the order.

The eventual system can support:

- full fulfilment
- substitution
- partial fulfilment
- affected-item cancellation/refund

The financial treatment of partial fulfilment will be designed before implementation. V1 should keep this deliberately narrow.

## 8. Cancellation

Cancellation is not available from every state.

- Draft: authorized user can cancel.
- Awaiting payment: can be cancelled subject to payment state.
- Paid: financial reversal/refund rules apply; payment history is never erased.
- Dispatched: normal cancellation is no longer appropriate; a delivery/return workflow is required.

## 9. Refunds

A refund is a financial operation, not merely an order-status change.

It must:

1. authenticate the staff member
2. authorize refund permission
3. determine refundable amount
4. verify payment/order relationship
5. prevent over-refunding
6. process the provider refund where applicable
7. record the refund transaction
8. update relevant payment/order state
9. create an audit event

Refund permission is intentionally more restricted than ordinary order management.

## 10. Audit

Important state-changing operations should create audit records.

Examples include customer changes, order creation/submission/cancellation, payment events, fulfilment assignment/state changes, inventory adjustments, staff/role changes and refunds.

An audit record identifies:

- actor
- action
- entity type
- entity ID
- timestamp
- previous value where relevant
- new value where relevant
- useful request/context metadata where appropriate

Audit history is append-oriented. Normal users cannot edit historical audit records.

## 11. Authorization

Permissions are based on what a staff member may do, not which buttons appear.

| Operation | Owner | Admin | Ops Manager | Warehouse | Accountant |
|---|---:|---:|---:|---:|---:|
| View customers | Yes | Yes | Yes | Limited | Limited |
| Create orders | Yes | Yes | Yes | No | Limited |
| Manage products | Yes | Yes | Yes | No | No |
| Manage inventory | Yes | Yes | Yes | Operational | No |
| Process fulfilment | Yes | Yes | Yes | Yes | No |
| View financial records | Yes | Limited | Limited | No | Yes |
| Process refunds | Yes | No by default | No by default | No | Yes |
| Manage staff/roles | Yes | Limited | No | No | No |
| View audit history | Yes | Limited | Operational | Own operational scope | Financial scope |

The final implementation will use explicit server-side permissions rather than scattered role checks.

## 12. Failure philosophy

A failure must not leave the system misleading.

### Provider succeeds, database update fails

The webhook can be retried. Idempotent processing allows eventual reconciliation.

### Database transaction fails

Atomic operations roll back together rather than leaving an order paid without the required related records.

### User double-submits

Critical mutations use appropriate server-side validation, uniqueness, idempotency and transaction logic.

### Two warehouse users act concurrently

The server re-checks current state and authorization. The second invalid transition fails safely.

### Product price changes during order creation

The final price is resolved and stored server-side. Browser values are informational only.

## 13. V1 scope controls

- one business
- GBP initially
- internal staff creates orders
- no customer portal
- no complex returns/RMA module
- no backorders initially
- no multi-warehouse support
- no advanced tax engine
- no AI
- no microservices

These are deliberate scope controls.

## 14. Next architecture checkpoint

Before the production schema, we must settle:

1. exact database entities and columns
2. primary and foreign keys
3. unique constraints
4. monetary representation
5. inventory reservation point
6. payment-to-order cardinality
7. webhook idempotency model
8. audit storage model
9. permission model
10. transaction boundaries

Only then should the PostgreSQL/Drizzle schema be implemented.
