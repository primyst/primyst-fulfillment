"use client";

import { useState } from "react";

type Category = { id: string; name: string };
type Product = {
  id: string; sku: string; name: string; description: string | null;
  categoryId: string | null; categoryName: string | null;
  unitPriceAmount: number; currency: string; status: "ACTIVE" | "INACTIVE";
  onHandQuantity: number; reservedQuantity: number;
};

const emptyForm = { sku: "", name: "", description: "", categoryId: "", unitPrice: "" };

function money(amount: number) {
  return `£${(amount / 100).toFixed(2)}`;
}

export function ProductManager({ initialProducts, categories, canManage }: {
  initialProducts: Product[]; categories: Category[]; canManage: boolean;
}) {
  const [products, setProducts] = useState(initialProducts);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function refresh() {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    const response = await fetch(`/api/products?${params.toString()}`);
    if (!response.ok) return;
    const data = await response.json();
    setProducts(data.products);
  }

  async function createProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const unitPriceAmount = Math.round(Number(form.unitPrice) * 100);
    if (!Number.isFinite(unitPriceAmount) || unitPriceAmount < 0) {
      setError("Enter a valid price.");
      setPending(false);
      return;
    }

    const response = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sku: form.sku, name: form.name, description: form.description,
        categoryId: form.categoryId || null, unitPriceAmount,
      }),
    });
    const data = await response.json();
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Unable to create product.");
      return;
    }
    setForm(emptyForm);
    await refresh();
  }

  async function toggleStatus(product: Product) {
    setError("");
    const response = await fetch(`/api/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: product.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data.error ?? "Unable to update product.");
      return;
    }
    await refresh();
  }

  const visible = products.filter((p) => {
    const term = search.trim().toLowerCase();
    return (!term || p.sku.toLowerCase().includes(term) || p.name.toLowerCase().includes(term))
      && (!status || p.status === status);
  });

  return (
    <section>
      <p style={{ color: "#666", marginBottom: 6 }}>Products</p>
      <h1 style={{ margin: 0 }}>Product catalogue</h1>
      <p style={{ color: "#666" }}>Products, pricing and stock position.</p>

      {canManage ? (
        <form onSubmit={createProduct} style={{ display: "grid", gap: 10, padding: 20, background: "#fff", border: "1px solid #e5e5e5", borderRadius: 10, margin: "20px 0" }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Add product</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
            <input placeholder="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} required />
            <input placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input placeholder="Unit price (£)" type="number" min="0" step="0.01" value={form.unitPrice} onChange={(e) => setForm({ ...form, unitPrice: e.target.value })} required />
            <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
              <option value="">No category</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </div>
          <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          {error ? <p role="alert">{error}</p> : null}
          <button type="submit" disabled={pending}>{pending ? "Creating..." : "Create product"}</button>
        </form>
      ) : null}

      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        <input placeholder="Search SKU or product..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option>
        </select>
        <button type="button" onClick={refresh}>Search</button>
      </div>

      {error && !canManage ? <p role="alert">{error}</p> : null}

      <div style={{ display: "grid", gap: 10 }}>
        {visible.map((product) => (
          <article key={product.id} style={{ padding: 16, background: "#fff", border: "1px solid #e5e5e5", borderRadius: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
              <div>
                <strong>{product.name}</strong>
                <div style={{ color: "#666", fontSize: 14 }}>{product.sku} · {product.categoryName ?? "Uncategorised"}</div>
                <div>{money(product.unitPriceAmount)}</div>
                <div style={{ color: "#666", fontSize: 14 }}>Stock: {product.onHandQuantity} · Reserved: {product.reservedQuantity} · Available: {product.onHandQuantity - product.reservedQuantity}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div>{product.status}</div>
                {canManage ? <button type="button" onClick={() => toggleStatus(product)}>{product.status === "ACTIVE" ? "Deactivate" : "Activate"}</button> : null}
              </div>
            </div>
          </article>
        ))}
        {visible.length === 0 ? <p>No products found.</p> : null}
      </div>
    </section>
  );
}
