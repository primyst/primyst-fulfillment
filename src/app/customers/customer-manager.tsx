"use client";

import { useState } from "react";

type Customer = {
  id: string;
  businessName: string;
  contactName: string;
  email: string | null;
  phone: string | null;
  city: string | null;
  postcode: string | null;
  country: string;
  status: "ACTIVE" | "INACTIVE";
  notes: string | null;
};

type Props = {
  initialCustomers: Customer[];
  canManage: boolean;
};

const emptyForm = {
  businessName: "",
  contactName: "",
  email: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  postcode: "",
  country: "United Kingdom",
  notes: "",
};

export function CustomerManager({ initialCustomers, canManage }: Props) {
  const [customers, setCustomers] = useState(initialCustomers);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function refresh() {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (status) params.set("status", status);
    const response = await fetch(`/api/customers?${params.toString()}`);
    if (!response.ok) return;
    setCustomers(await response.json());
  }

  async function createCustomer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);

    const response = await fetch("/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    setPending(false);

    if (!response.ok) {
      setError(data.error ?? "Unable to create customer.");
      return;
    }

    setForm(emptyForm);
    await refresh();
  }

  async function toggleStatus(customer: Customer) {
    setError("");
    const response = await fetch(`/api/customers/${customer.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: customer.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" }),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setError(data.error ?? "Unable to update customer.");
      return;
    }

    await refresh();
  }

  const visibleCustomers = customers.filter((customer) => {
    const term = search.trim().toLowerCase();
    const matchesSearch = !term ||
      customer.businessName.toLowerCase().includes(term) ||
      customer.contactName.toLowerCase().includes(term) ||
      (customer.email ?? "").toLowerCase().includes(term) ||
      (customer.phone ?? "").toLowerCase().includes(term);
    const matchesStatus = !status || customer.status === status;
    return matchesSearch && matchesStatus;
  });

  return (
    <section>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 16, marginBottom: 24 }}>
        <div>
          <p style={{ color: "#666", marginBottom: 6 }}>Customers</p>
          <h1 style={{ margin: 0 }}>Customer management</h1>
          <p style={{ color: "#666" }}>Manage the businesses that place wholesale orders.</p>
        </div>
      </div>

      {canManage ? (
        <form onSubmit={createCustomer} style={{ display: "grid", gap: 10, padding: 20, background: "#fff", border: "1px solid #e5e5e5", borderRadius: 10, marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Add customer</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
            <input placeholder="Business name" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} required />
            <input placeholder="Contact name" value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} required />
            <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <input placeholder="Address line 1" value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} />
            <input placeholder="Address line 2" value={form.addressLine2} onChange={(e) => setForm({ ...form, addressLine2: e.target.value })} />
            <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <input placeholder="Postcode" value={form.postcode} onChange={(e) => setForm({ ...form, postcode: e.target.value })} />
          </div>
          <textarea placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          {error ? <p role="alert">{error}</p> : null}
          <button type="submit" disabled={pending}>{pending ? "Creating..." : "Create customer"}</button>
        </form>
      ) : null}

      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        <input placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") refresh(); }} />
        <select value={status} onChange={(e) => { setStatus(e.target.value); }}>
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
        <button type="button" onClick={refresh}>Search</button>
      </div>

      {error && !canManage ? <p role="alert">{error}</p> : null}

      <div style={{ display: "grid", gap: 10 }}>
        {visibleCustomers.map((customer) => (
          <article key={customer.id} style={{ padding: 16, background: "#fff", border: "1px solid #e5e5e5", borderRadius: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
              <div>
                <strong>{customer.businessName}</strong>
                <div>{customer.contactName}</div>
                <div style={{ color: "#666", fontSize: 14 }}>{customer.email ?? "No email"} · {customer.phone ?? "No phone"}</div>
                <div style={{ color: "#666", fontSize: 14 }}>{customer.city ?? ""} {customer.postcode ?? ""}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div>{customer.status}</div>
                {canManage ? (
                  <button type="button" onClick={() => toggleStatus(customer)}>
                    {customer.status === "ACTIVE" ? "Deactivate" : "Activate"}
                  </button>
                ) : null}
              </div>
            </div>
          </article>
        ))}
        {visibleCustomers.length === 0 ? <p>No customers found.</p> : null}
      </div>
    </section>
  );
}
