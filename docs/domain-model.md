# Domain Model

## Business actors

### Owner

Full business visibility and control. Can manage staff, financial operations, products, orders, refunds and reporting.

### Administrator

Manages core operational records and staff accounts where permitted. Does not automatically receive financial or refund authority.

### Operations Manager

Owns day-to-day order, inventory and fulfilment operations and staff assignment.

### Warehouse Staff

Performs warehouse operations such as picking, packing and dispatch. Does not receive broad financial or staff-management access.

### Accountant

Handles payments, transaction records, reconciliation and authorized financial workflows.

## Core entities

### Customer

Represents a business buying from the distributor.

Important concepts:

- legal/business name
- contact details
- billing/shipping information
- account state
- order history
- payment history

### Product

Represents an item available for wholesale distribution.

Important concepts:

- SKU
- name
- category
- unit price
- availability
- inventory relationship

### Order

Represents a confirmed internal record of a customer's requested purchase.

An order contains:

- customer
- order number
- order items
- pricing snapshot
- order state
- payment relationship
- fulfilment relationship
- timestamps

### Order Item

Represents one product line within an order.

The order item stores the relevant price/quantity used for that order rather than depending on today's product price.

### Payment

Represents a financial transaction associated with an order.

Important concepts:

- internal payment ID
- provider reference
- amount
- currency
- status
- provider metadata
- timestamps

### Fulfilment

Represents the warehouse/dispatch lifecycle of an order.

Important concepts:

- order
- fulfilment status
- assigned staff member
- timestamps for operational transitions

### Inventory

Represents stock quantities and reservations.

The model should distinguish concepts such as:

- on hand
- reserved
- available

Inventory rules must prevent impossible states.

### Staff

Represents an authenticated internal user and their business role/permissions.

### Audit Event

Records important business changes.

Minimum conceptual data:

- actor
- action
- entity type
- entity ID
- timestamp
- previous state/value where appropriate
- new state/value where appropriate

## Key relationships

Customer 1 → many Orders

Order 1 → many Order Items

Product 1 → many Order Items

Order 1 → many Payment records

Order 1 → 0..1 active Fulfilment record

Product 1 → 1 Inventory record

Staff 1 → many Audit Events

Staff 1 → many Fulfilment assignments

## Important invariants

These are business rules, not UI conveniences.

- An order must belong to an existing customer.
- An order must contain at least one item before it can leave draft state.
- Order item quantities must be positive.
- Monetary values must use exact decimal/numeric representation, not floating-point arithmetic.
- An order's commercial price snapshot must not silently change because the product price changed later.
- A payment must not mark an unrelated order as paid.
- A successful payment must not be applied twice.
- A webhook may be delivered more than once without duplicating its business effect.
- Fulfilment cannot begin before the order is eligible for fulfilment.
- Warehouse staff cannot perform operations outside their authorization.
- A refund must be authorized and represented in the payment/order history.
- Audit records for critical changes must not be silently discarded.
