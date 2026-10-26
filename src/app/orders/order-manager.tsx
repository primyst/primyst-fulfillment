"use client";

import { useState } from "react";

type Customer = { id: string; businessName: string; contactName: string };
type Product = { id: string; sku: string; name: string; unitPriceAmount: number };
type Order = { id: string; orderNumber: string; customerName: string; status: string; totalAmount: number; currency: string; createdAt: string };
type OrderItemDraft = { productId: string; quantity: string };

const paymentMethods = [
  ["BANK_TRANSFER", "Bank transfer"],
  ["CARD_POS", "Card / POS"],
  ["CASH", "Cash"],
  ["CREDIT_TERMS", "Credit terms"],
  ["OTHER", "Other"],
] as const;

export function OrderManager({ initialOrders, customers, products, canManage }: {
  initialOrders: Order[]; customers: Customer[]; products: Product[]; canManage: boolean;
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState<OrderItemDraft[]>([{ productId: "", quantity: "1" }]);
  const [shipping, setShipping] = useState("0");
  const [discount, setDiscount] = useState("0");
  const [reference, setReference] = useState("");
  const [paymentOrderId, setPaymentOrderId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("BANK_TRANSFER");
  const [paymentReference, setPaymentReference] = useState("");
  const [paymentNotes, setPaymentNotes] = useState("");
  const [error, setError] = useState("");

  function updateItem(index: number, field: keyof OrderItemDraft, value: string) {
    setItems(current => current.map((item, i) => i === index ? { ...item, [field]: value } : item));
  }

  function addItem() {
    setItems(current => [...current, { productId: "", quantity: "1" }]);
  }

  function removeItem(index: number) {
    setItems(current => current.length === 1 ? current : current.filter((_, i) => i !== index));
  }

  async function refresh() {
    const r = await fetch("/api/orders");
    if (r.ok) setOrders(await r.json());
  }

  async function createOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const validItems = items.map(item => ({
      productId: item.productId,
      quantity: Number(item.quantity),
    }));

    if (validItems.some(item => !item.productId || !Number.isInteger(item.quantity) || item.quantity < 1)) {
      setError("Select a product and valid quantity for every line.");
      return;
    }

    if (new Set(validItems.map(item => item.productId)).size !== validItems.length) {
      setError("A product can only appear once in an order. Increase its quantity instead.");
      return;
    }

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId,
        items: validItems,
        shippingAmount: Math.round(Number(shipping) * 100),
        discountAmount: Math.round(Number(discount) * 100),
        customerReference: reference,
      }),
    });
    const data = await response.json();
    if (!response.ok) { setError(data.error ?? "Unable to create order."); return; }

    setCustomerId("");
    setItems([{ productId: "", quantity: "1" }]);
    setShipping("0");
    setDiscount("0");
    setReference("");
    await refresh();
  }

  async function action(id: string, path: string) {
    setError("");
    const response = await fetch(`/api/orders/${id}/${path}`, { method: "POST" });
    const data = await response.json();
    if (!response.ok) { setError(data.error ?? "Action failed."); return; }
    await refresh();
  }

  async function confirmPayment(id: string) {
    setError("");
    const response = await fetch(`/api/orders/${id}/payment`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        method: paymentMethod,
        reference: paymentReference,
        notes: paymentNotes,
      }),
    });
    const data = await response.json();
    if (!response.ok) { setError(data.error ?? "Unable to confirm payment."); return; }
    setPaymentOrderId(null);
    setPaymentReference("");
    setPaymentNotes("");
    await refresh();
  }

  return <section>
    <p style={{ color: "#666", marginBottom: 6 }}>Orders</p>
    <h1 style={{ margin: 0 }}>Order desk</h1>
    <p style={{ color: "#666" }}>Create customer orders, record payment and move confirmed orders into fulfilment.</p>

    {canManage ? <form onSubmit={createOrder} style={{ display: "grid", gap: 10, padding: 20, background: "#fff", border: "1px solid #e5e5e5", borderRadius: 10, margin: "20px 0" }}>
      <h2 style={{ margin: 0, fontSize: 18 }}>Create order</h2>

      <select value={customerId} onChange={e => setCustomerId(e.target.value)} required>
        <option value="">Select customer</option>
        {customers.map(c => <option key={c.id} value={c.id}>{c.businessName} — {c.contactName}</option>)}
      </select>

      <div style={{ display: "grid", gap: 8 }}>
        <strong>Products</strong>
        {items.map((item, index) => (
          <div key={index} style={{ display: "grid", gridTemplateColumns: "1fr 110px auto", gap: 8, alignItems: "center" }}>
            <select value={item.productId} onChange={e => updateItem(index, "productId", e.target.value)} required>
              <option value="">Select product</option>
              {products.map(p => (
                <option
                  key={p.id}
                  value={p.id}
                  disabled={items.some((other, otherIndex) => otherIndex !== index && other.productId === p.id)}
                >
                  {p.sku} — {p.name} (£{(p.unitPriceAmount / 100).toFixed(2)})
                </option>
              ))}
            </select>
            <input type="number" min="1" value={item.quantity} onChange={e => updateItem(index, "quantity", e.target.value)} placeholder="Qty" required />
            <button type="button" onClick={() => removeItem(index)} disabled={items.length === 1}>Remove</button>
          </div>
        ))}
        <button type="button" onClick={addItem}>+ Add product</button>
      </div>

      <input type="number" min="0" step="0.01" value={discount} onChange={e => setDiscount(e.target.value)} placeholder="Discount (£)" />
      <input type="number" min="0" step="0.01" value={shipping} onChange={e => setShipping(e.target.value)} placeholder="Shipping (£)" />
      <input value={reference} onChange={e => setReference(e.target.value)} placeholder="Customer reference (optional)" />
      {error ? <p role="alert">{error}</p> : null}
      <button type="submit">Create draft order</button>
    </form> : null}

    {error && !canManage ? <p role="alert">{error}</p> : null}

    <div style={{ display: "grid", gap: 10 }}>
      {orders.map(order => <article key={order.id} style={{ padding: 16, background: "#fff", border: "1px solid #e5e5e5", borderRadius: 10 }}>
        <strong>{order.orderNumber}</strong>
        <div>{order.customerName}</div>
        <div>£{(order.totalAmount / 100).toFixed(2)} · {order.status}</div>

        {canManage && order.status === "DRAFT" ? <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          <button type="button" onClick={() => action(order.id, "submit")}>Submit for payment</button>
          <button type="button" onClick={() => action(order.id, "cancel")}>Cancel</button>
        </div> : null}

        {canManage && order.status === "AWAITING_PAYMENT" ? (
          paymentOrderId === order.id ? (
            <div style={{ display: "grid", gap: 8, marginTop: 12, padding: 12, border: "1px solid #ddd", borderRadius: 8 }}>
              <strong>Confirm payment received</strong>
              <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                {paymentMethods.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
              <input value={paymentReference} onChange={e => setPaymentReference(e.target.value)} placeholder="Payment reference (optional)" />
              <input value={paymentNotes} onChange={e => setPaymentNotes(e.target.value)} placeholder="Notes (optional)" />
              <div style={{ display: "flex", gap: 8 }}>
                <button type="button" onClick={() => confirmPayment(order.id)}>Confirm payment</button>
                <button type="button" onClick={() => setPaymentOrderId(null)}>Cancel</button>
              </div>
            </div>
          ) : (
            <div style={{ marginTop: 8 }}>
              <button type="button" onClick={() => setPaymentOrderId(order.id)}>Record payment</button>
            </div>
          )
        ) : null}
      </article>)}
      {orders.length === 0 ? <p>No orders yet.</p> : null}
    </div>
  </section>;
}
