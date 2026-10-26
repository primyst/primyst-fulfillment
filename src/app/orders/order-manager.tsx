"use client";

import { useState } from "react";

type Customer = { id: string; businessName: string; contactName: string };
type Product = { id: string; sku: string; name: string; unitPriceAmount: number };
type Order = { id: string; orderNumber: string; customerName: string; status: string; totalAmount: number; currency: string; createdAt: string };

export function OrderManager({ initialOrders, customers, products, canManage }: {
  initialOrders: Order[]; customers: Customer[]; products: Product[]; canManage: boolean;
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [customerId, setCustomerId] = useState("");
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [shipping, setShipping] = useState("0");
  const [discount, setDiscount] = useState("0");
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");

  async function refresh() {
    const r = await fetch("/api/orders");
    if (r.ok) setOrders(await r.json());
  }

  async function createOrder(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId,
        items: [{ productId, quantity: Number(quantity) }],
        shippingAmount: Math.round(Number(shipping) * 100),
        discountAmount: Math.round(Number(discount) * 100),
        customerReference: reference,
      }),
    });
    const data = await response.json();
    if (!response.ok) { setError(data.error ?? "Unable to create order."); return; }
    setCustomerId(""); setProductId(""); setQuantity("1"); setShipping("0"); setDiscount("0"); setReference("");
    await refresh();
  }

  async function action(id: string, path: string) {
    const response = await fetch(`/api/orders/${id}/${path}`, { method: "POST" });
    const data = await response.json();
    if (!response.ok) { setError(data.error ?? "Action failed."); return; }
    await refresh();
  }

  async function startPayment(id: string) {
    setError("");
    const response = await fetch(`/api/orders/${id}/payment`, { method: "POST" });
    const data = await response.json();
    if (!response.ok) { setError(data.error ?? "Unable to start payment."); return; }
    window.location.href = data.checkoutUrl;
  }

  return <section>
    <p style={{ color: "#666", marginBottom: 6 }}>Orders</p>
    <h1 style={{ margin: 0 }}>Order desk</h1>
    <p style={{ color: "#666" }}>Create customer orders and move drafts into payment.</p>

    {canManage ? <form onSubmit={createOrder} style={{ display: "grid", gap: 10, padding: 20, background: "#fff", border: "1px solid #e5e5e5", borderRadius: 10, margin: "20px 0" }}>
      <h2 style={{ margin: 0, fontSize: 18 }}>Create order</h2>
      <select value={customerId} onChange={e => setCustomerId(e.target.value)} required>
        <option value="">Select customer</option>
        {customers.map(c => <option key={c.id} value={c.id}>{c.businessName} — {c.contactName}</option>)}
      </select>
      <select value={productId} onChange={e => setProductId(e.target.value)} required>
        <option value="">Select product</option>
        {products.map(p => <option key={p.id} value={p.id}>{p.sku} — {p.name} (£{(p.unitPriceAmount / 100).toFixed(2)})</option>)}
      </select>
      <input type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)} placeholder="Quantity" required />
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
        {canManage && order.status === "AWAITING_PAYMENT" ? <div style={{ marginTop: 8 }}>
          <button type="button" onClick={() => startPayment(order.id)}>Pay with Stripe</button>
        </div> : null}
      </article>)}
      {orders.length === 0 ? <p>No orders yet.</p> : null}
    </div>
  </section>;
}
