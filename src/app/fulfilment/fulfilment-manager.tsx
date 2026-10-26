"use client";

import { useState } from "react";

type Row = {
  id: string; orderNumber: string; status: string; assignedTo: string | null; assignedName: string | null;
  trackingReference: string | null; dispatchedAt: string | null; deliveredAt: string | null; notes: string | null;
};
type Staff = { id: string; name: string; role: string };

const nextStatuses: Record<string, string[]> = {
  PENDING: ["PICKING", "CANCELLED"],
  PICKING: ["PACKING", "CANCELLED"],
  PACKING: ["DISPATCHED", "CANCELLED"],
  DISPATCHED: ["DELIVERED"],
};

export function FulfilmentManager({ initialRows, staff, canManage }: { initialRows: Row[]; staff: Staff[]; canManage: boolean }) {
  const [rows, setRows] = useState(initialRows);
  const [error, setError] = useState("");

  async function update(id: string, status: string, current: Row) {
    setError("");
    const response = await fetch(`/api/fulfilments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        assignedTo: current.assignedTo,
        trackingReference: current.trackingReference,
        notes: current.notes,
      }),
    });
    const data = await response.json();
    if (!response.ok) { setError(data.error ?? "Unable to update fulfilment."); return; }
    setRows(rows.map(row => row.id === id ? { ...row, ...data, dispatchedAt: data.dispatchedAt, deliveredAt: data.deliveredAt } : row));
  }

  async function assign(id: string, assignedTo: string | null, current: Row) {
    setError("");
    const response = await fetch(`/api/fulfilments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: current.status, assignedTo }),
    });
    const data = await response.json();
    if (!response.ok) { setError(data.error ?? "Unable to assign fulfilment."); return; }
    setRows(rows.map(row => row.id === id ? { ...row, ...data, assignedName: staff.find(s => s.id === assignedTo)?.name ?? null } : row));
  }

  return <section>
    <p style={{ color: "#666", marginBottom: 6 }}>Warehouse</p>
    <h1 style={{ margin: 0 }}>Fulfilment</h1>
    <p style={{ color: "#666" }}>Pick, pack, dispatch and deliver paid orders.</p>
    {error ? <p role="alert">{error}</p> : null}

    <div style={{ display: "grid", gap: 10, marginTop: 20 }}>
      {rows.map(row => <article key={row.id} style={{ padding: 16, background: "#fff", border: "1px solid #e5e5e5", borderRadius: 10 }}>
        <strong>{row.orderNumber}</strong>
        <div style={{ marginTop: 6 }}>Status: {row.status}</div>
        <div>Assigned: {row.assignedName ?? "Unassigned"}</div>
        {row.trackingReference ? <div>Tracking: {row.trackingReference}</div> : null}

        {canManage ? <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
          {row.status === "PENDING" || row.status === "PICKING" || row.status === "PACKING" ? (
            <select value={row.assignedTo ?? ""} onChange={e => assign(row.id, e.target.value || null, row)}>
              <option value="">Unassigned</option>
              {staff.map(member => <option key={member.id} value={member.id}>{member.name} — {member.role}</option>)}
            </select>
          ) : null}

          {(nextStatuses[row.status] ?? []).map(status => (
            <button key={status} type="button" onClick={() => update(row.id, status, row)}>
              {status === "PICKING" ? "Start picking" :
               status === "PACKING" ? "Start packing" :
               status === "DISPATCHED" ? "Dispatch" :
               status === "DELIVERED" ? "Mark delivered" : "Cancel"}
            </button>
          ))}
        </div> : null}
      </article>)}
      {rows.length === 0 ? <p>No fulfilments yet. Confirm a payment on a paid order to create one.</p> : null}
    </div>
  </section>;
}
