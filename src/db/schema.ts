import {
  bigint,
  bigserial,
  boolean,
  char,
  check,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const customerStatus = pgEnum("customer_status", ["ACTIVE", "INACTIVE"]);
export const productStatus = pgEnum("product_status", ["ACTIVE", "INACTIVE"]);
export const orderStatus = pgEnum("order_status", ["DRAFT", "AWAITING_PAYMENT", "PAID", "CANCELLED", "REFUNDED"]);
export const paymentStatus = pgEnum("payment_status", ["PENDING", "CONFIRMED", "FAILED", "REFUNDED"]);
export const fulfilmentStatus = pgEnum("fulfilment_status", ["PENDING", "PICKING", "PACKING", "DISPATCHED", "DELIVERED", "CANCELLED"]);
export const staffRole = pgEnum("staff_role", ["OWNER", "ADMINISTRATOR", "OPERATIONS_MANAGER", "WAREHOUSE_STAFF", "ACCOUNTANT"]);
export const staffStatus = pgEnum("staff_status", ["ACTIVE", "INACTIVE"]);
export const inventoryMovementType = pgEnum("inventory_movement_type", ["RECEIPT", "DISPATCH", "ADJUSTMENT"]);

export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const customers = pgTable("customers", {
  id: uuid("id").defaultRandom().primaryKey(),
  businessName: text("business_name").notNull(),
  contactName: text("contact_name").notNull(),
  email: text("email"),
  phone: text("phone"),
  addressLine1: text("address_line_1"),
  addressLine2: text("address_line_2"),
  city: text("city"),
  postcode: text("postcode"),
  country: text("country").default("United Kingdom").notNull(),
  status: customerStatus("status").default("ACTIVE").notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const staff = pgTable("staff", {
  id: uuid("id").defaultRandom().primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull().unique(),
  role: staffRole("role").notNull(),
  status: staffStatus("status").default("ACTIVE").notNull(),
  authUserId: text("auth_user_id").unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const staffActivationTokens = pgTable("staff_activation_tokens", {
  id: uuid("id").defaultRandom().primaryKey(),
  staffId: uuid("staff_id").notNull().references(() => staff.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdBy: uuid("created_by").notNull().references(() => staff.id, { onDelete: "restrict" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  sku: text("sku").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  categoryId: uuid("category_id").references(() => categories.id, { onDelete: "restrict" }),
  unitPriceAmount: bigint("unit_price_amount", { mode: "number" }).notNull(),
  currency: char("currency", { length: 3 }).default("GBP").notNull(),
  status: productStatus("status").default("ACTIVE").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  check("products_unit_price_nonnegative", sql`${table.unitPriceAmount} >= 0`),
]);

export const inventory = pgTable("inventory", {
  id: uuid("id").defaultRandom().primaryKey(),
  productId: uuid("product_id").notNull().unique().references(() => products.id, { onDelete: "restrict" }),
  onHandQuantity: integer("on_hand_quantity").default(0).notNull(),
  reservedQuantity: integer("reserved_quantity").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  check("inventory_on_hand_nonnegative", sql`${table.onHandQuantity} >= 0`),
  check("inventory_reserved_valid", sql`${table.reservedQuantity} >= 0 AND ${table.reservedQuantity} <= ${table.onHandQuantity}`),
]);

export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  customerId: uuid("customer_id").notNull().references(() => customers.id, { onDelete: "restrict" }),
  status: orderStatus("status").default("DRAFT").notNull(),
  subtotalAmount: bigint("subtotal_amount", { mode: "number" }).default(0).notNull(),
  discountAmount: bigint("discount_amount", { mode: "number" }).default(0).notNull(),
  shippingAmount: bigint("shipping_amount", { mode: "number" }).default(0).notNull(),
  totalAmount: bigint("total_amount", { mode: "number" }).default(0).notNull(),
  currency: char("currency", { length: 3 }).default("GBP").notNull(),
  customerReference: text("customer_reference"),
  notes: text("notes"),
  shippingAddressLine1: text("shipping_address_line_1"),
  shippingAddressLine2: text("shipping_address_line_2"),
  shippingCity: text("shipping_city"),
  shippingPostcode: text("shipping_postcode"),
  shippingCountry: text("shipping_country"),
  createdBy: uuid("created_by").notNull().references(() => staff.id, { onDelete: "restrict" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  check("orders_total_valid", sql`${table.totalAmount} = ${table.subtotalAmount} - ${table.discountAmount} + ${table.shippingAmount}`),
  check("orders_discount_valid", sql`${table.discountAmount} <= ${table.subtotalAmount}`),
]);

export const orderItems = pgTable("order_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "restrict" }),
  productId: uuid("product_id").notNull().references(() => products.id, { onDelete: "restrict" }),
  productName: text("product_name").notNull(),
  productSku: text("product_sku").notNull(),
  quantity: integer("quantity").notNull(),
  unitPriceAmount: bigint("unit_price_amount", { mode: "number" }).notNull(),
  lineTotalAmount: bigint("line_total_amount", { mode: "number" }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  unique("order_items_order_product_unique").on(table.orderId, table.productId),
  check("order_items_quantity_positive", sql`${table.quantity} > 0`),
  check("order_items_price_nonnegative", sql`${table.unitPriceAmount} >= 0`),
  check("order_items_line_total_valid", sql`${table.lineTotalAmount} = ${table.quantity} * ${table.unitPriceAmount}`),
]);

export const payments = pgTable("payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").notNull().references(() => orders.id, { onDelete: "restrict" }),
  provider: text("provider").default("MANUAL").notNull(),
  providerReference: text("provider_reference").unique(),
  paymentMethod: text("payment_method").default("BANK_TRANSFER").notNull(),
  confirmedBy: uuid("confirmed_by").references(() => staff.id, { onDelete: "restrict" }),
  confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  amount: bigint("amount", { mode: "number" }).notNull(),
  currency: char("currency", { length: 3 }).default("GBP").notNull(),
  status: paymentStatus("status").default("PENDING").notNull(),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  failureReason: text("failure_reason"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  check("payments_amount_positive", sql`${table.amount} > 0`),
]);

export const fulfilments = pgTable("fulfilments", {
  id: uuid("id").defaultRandom().primaryKey(),
  orderId: uuid("order_id").notNull().unique().references(() => orders.id, { onDelete: "restrict" }),
  status: fulfilmentStatus("status").default("PENDING").notNull(),
  assignedTo: uuid("assigned_to").references(() => staff.id, { onDelete: "restrict" }),
  trackingReference: text("tracking_reference"),
  dispatchedAt: timestamp("dispatched_at", { withTimezone: true }),
  deliveredAt: timestamp("delivered_at", { withTimezone: true }),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const inventoryMovements = pgTable("inventory_movements", {
  id: uuid("id").defaultRandom().primaryKey(),
  inventoryId: uuid("inventory_id").notNull().references(() => inventory.id, { onDelete: "restrict" }),
  type: inventoryMovementType("type").notNull(),
  quantityDelta: integer("quantity_delta").notNull(),
  reference: text("reference"),
  createdBy: uuid("created_by").references(() => staff.id, { onDelete: "restrict" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
  check("inventory_movement_nonzero", sql`${table.quantityDelta} <> 0`),
]);

export const auditEvents = pgTable("audit_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  actorId: uuid("actor_id").references(() => staff.id, { onDelete: "restrict" }),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: uuid("entity_id").notNull(),
  previousData: jsonb("previous_data"),
  newData: jsonb("new_data"),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});