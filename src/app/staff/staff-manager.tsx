"use client";

import { useState } from "react";

type Staff = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  status: string;
  authUserId: string | null;
};

type Props = { initialStaff: Staff[] };

const roles = [
  ["ADMINISTRATOR", "Administrator"],
  ["OPERATIONS_MANAGER", "Operations Manager"],
  ["WAREHOUSE_STAFF", "Warehouse Staff"],
  ["ACCOUNTANT", "Accountant"],
] as const;

function roleLabel(role: string) {
  return ({
    OWNER: "Owner",
    ADMINISTRATOR: "Administrator",
    OPERATIONS_MANAGER: "Operations Manager",
    WAREHOUSE_STAFF: "Warehouse Staff",
    ACCOUNTANT: "Accountant",
  } as Record<string, string>)[role] ?? role;
}

export function StaffManager({ initialStaff }: Props) {
  const [staff, setStaff] = useState(initialStaff);
  const [message, setMessage] = useState("");
  const [activationUrl, setActivationUrl] = useState("");
  const [pending, setPending] = useState<string | null>(null);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const form = new FormData(event.currentTarget);

    const response = await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: form.get("firstName"),
        lastName: form.get("lastName"),
        email: form.get("email"),
        role: form.get("role"),
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error ?? "Unable to create staff.");
      return;
    }

    setStaff((current) => [data, ...current]);
    event.currentTarget.reset();
    setMessage("Staff record created as inactive. Activate it to generate the password setup link.");
  }

  async function update(id: string, patch: Record<string, string>) {
    setPending(id);
    setMessage("");

    const response = await fetch(`/api/staff/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });

    const data = await response.json();
    setPending(null);

    if (!response.ok) {
      setMessage(data.error ?? "Unable to update staff.");
      return;
    }

    setStaff((current) => current.map((item) => item.id === id ? data : item));
  }

  async function activate(id: string) {
    setPending(id);
    setMessage("");
    setActivationUrl("");

    const response = await fetch(`/api/staff/${id}/activate`, { method: "POST" });
    const data = await response.json();
    setPending(null);

    if (!response.ok) {
      setMessage(data.error ?? "Unable to activate staff.");
      return;
    }

    setStaff((current) => current.map((item) => item.id === id ? data.staff : item));

    if (data.activationUrl) {
      setActivationUrl(data.activationUrl);
      setMessage("Activation link generated. Give it to the staff member through your controlled channel.");
    }
  }

  return (
    <div>
      <section style={{ background: "#fff", border: "1px solid #e5e5e5", borderRadius: 12, padding: 20 }}>
        <h2 style={{ marginTop: 0 }}>Create staff</h2>
        <form onSubmit={create} style={{ display: "grid", gap: 12, maxWidth: 700 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <input name="firstName" placeholder="First name" required />
            <input name="lastName" placeholder="Last name" required />
          </div>
          <input name="email" type="email" placeholder="Email" required />
          <select name="role" defaultValue="OPERATIONS_MANAGER">
            {roles.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <button type="submit">Create staff</button>
        </form>
      </section>

      {message ? <p role="status" style={{ marginTop: 16 }}>{message}</p> : null}

      {activationUrl ? (
        <section style={{ marginTop: 12, background: "#fff", border: "1px solid #e5e5e5", borderRadius: 12, padding: 16 }}>
          <strong>Controlled activation link</strong>
          <p style={{ wordBreak: "break-all", fontSize: 13 }}>{activationUrl}</p>
          <button type="button" onClick={() => navigator.clipboard.writeText(activationUrl)}>Copy link</button>
        </section>
      ) : null}

      <section style={{ marginTop: 24, background: "#fff", border: "1px solid #e5e5e5", borderRadius: 12, padding: 20 }}>
        <h2 style={{ marginTop: 0 }}>Staff</h2>
        <div style={{ display: "grid", gap: 12 }}>
          {staff.map((item) => (
            <article key={item.id} style={{ borderTop: "1px solid #eee", paddingTop: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                <div>
                  <strong>{item.firstName} {item.lastName}</strong>
                  <div style={{ color: "#666", fontSize: 13 }}>{item.email}</div>
                  <div style={{ color: "#666", fontSize: 13 }}>{roleLabel(item.role)} · {item.status}</div>
                </div>

                {item.role !== "OWNER" ? (
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <select
                      value={item.role}
                      disabled={pending === item.id}
                      onChange={(event) => update(item.id, { role: event.target.value })}
                    >
                      {roles.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                    </select>

                    {item.status === "ACTIVE" ? (
                      <button type="button" disabled={pending === item.id} onClick={() => update(item.id, { status: "INACTIVE" })}>
                        Deactivate
                      </button>
                    ) : (
                      <button type="button" disabled={pending === item.id} onClick={() => activate(item.id)}>
                        {item.authUserId ? "Activate" : "Activate & generate setup link"}
                      </button>
                    )}
                  </div>
                ) : <span>Protected Owner</span>}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
