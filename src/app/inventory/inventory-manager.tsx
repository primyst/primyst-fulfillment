"use client";

import { useState } from "react";

type StockRow = {
  inventoryId: string; productId: string; sku: string; productName: string;
  categoryName: string | null; onHandQuantity: number; reservedQuantity: number;
};

export function InventoryManager({ initialInventory, canManage }: {
  initialInventory: StockRow[]; canManage: boolean;
}) {
  const [rows, setRows] = useState(initialInventory);
  const [search, setSearch] = useState("");
  const [productId, setProductId] = useState("");
  const [type, setType] = useState<"RECEIPT" | "ADJUSTMENT">("RECEIPT");
  const [quantity, setQuantity] = useState("");
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function refresh() {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    const response = await fetch(`/api/inventory?${params.toString()}`);
    if (response.ok) setRows(await response.json());
  }

  async function move(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const amount = Number(quantity);
    const response = await fetch("/api/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        type,
        quantityDelta: type === "RECEIPT" ? Math.abs(Math.trunc(amount)) : Math.trunc(amount),
        reference,
      }),
    });
    const data = await response.json().catch(() => ({}));
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Unable to update inventory.");
      return;
    }
    setQuantity("");
    setReference("");
    await refresh();
  }

  return (
    <section>
      <p style={{ color: "#666", marginBottom: 6 }}>Inventory</p>
      <h1 style={{ margin: 0 }}>Stock control</h1>
      <p style={{ color: "#666" }}>On-hand, reserved and available stock.</p>

      {canManage ? (
        <form onSubmit={move} style={{ display: "grid", gap: 10, padding: 20, background: "#fff", border: "1px solid #e5e5e5", borderRadius: 10, margin: "20px 0" }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Record stock movement</h2>
          <select value={productId} onChange={(e) => setProductId(e.target.value)} required>
            <option value="">Select product</option>
            {rows.map((row) => <option key={row.productId} value={row.productId}>{row.sku} — {row.productName}</option>)}
          </select>
          <select value={type} onChange={(e) => setType(e.target.value as "RECEIPT" | "ADJUSTMENT")}>
            <option value="RECEIPT">Stock receipt</option>
            <option value="ADJUSTMENT">Stock adjustment</option>
          </select>
          <input type="number" placeholder={type === "RECEIPT" ? "Quantity received" : "Adjustment (+/-)"} value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
          <input placeholder="Reason / reference" value={reference} onChange={(e) => setReference(e.target.value)} />
          {error ? <p role="alert">{error}</p> : null}
          <button type="submit" disabled={pending}>{pending ? "Saving..." : "Record movement"}</button>
        </form>
      ) : null}

      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        <input placeholder="Search SKU or product..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <button type="button" onClick={refresh}>Search</button>
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        {rows.map((row) => (
          <article key={row.productId} style={{ padding: 16, background: "#fff", border: "1px solid #e5e5e5", borderRadius: 10 }}>
            <strong>{row.productName}</strong>
            <div style={{ color: "#666", fontSize: 14 }}>{row.sku} · {row.categoryName ?? "Uncategorised"}</div>
            <div>On hand: {row.onHandQuantity}</div>
            <div>Reserved: {row.reservedQuantity}</div>
            <div>Available: {row.onHandQuantity - row.reservedQuantity}</div>
          </article>
        ))}
        {rows.length === 0 ? <p>No inventory found.</p> : null}
      </div>
    </section>
  );
}
