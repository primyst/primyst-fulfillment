"use client";

import { FormEvent, useState } from "react";

export default function OwnerSetupPage() {
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setLoading(true);

    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/setup/owner", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-bootstrap-secret": String(form.get("bootstrapSecret") ?? ""),
        },
        body: JSON.stringify({
          firstName: form.get("firstName"),
          lastName: form.get("lastName"),
          email: form.get("email"),
          password: form.get("password"),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setStatus(result.error ?? "Unable to provision owner.");
        return;
      }

      setStatus("Owner created successfully. You can now sign in.");
      event.currentTarget.reset();
    } catch {
      setStatus("Unable to reach the setup endpoint.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 520, margin: "48px auto", padding: 24 }}>
      <h1>Owner setup</h1>
      <p>One-time provisioning for the Primyst Fulfilment owner account.</p>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16, marginTop: 24 }}>
        <label>
          First name
          <input name="firstName" required autoComplete="given-name" />
        </label>

        <label>
          Last name
          <input name="lastName" required autoComplete="family-name" />
        </label>

        <label>
          Email
          <input name="email" type="email" required autoComplete="email" />
        </label>

        <label>
          Password
          <input name="password" type="password" minLength={12} required autoComplete="new-password" />
        </label>

        <label>
          Bootstrap secret
          <input name="bootstrapSecret" type="password" required autoComplete="off" />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create Owner"}
        </button>
      </form>

      {status ? <p role="status" style={{ marginTop: 20 }}>{status}</p> : null}
    </main>
  );
}
