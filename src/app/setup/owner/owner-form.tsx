"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function OwnerForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/setup/owner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          password: form.password,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error ?? "Unable to create owner.");
        return;
      }

      router.replace("/sign-in?setup=complete");
    } catch {
      setError("Unable to reach the server. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <label>
        First name
        <input
          required
          value={form.firstName}
          onChange={(event) => update("firstName", event.target.value)}
        />
      </label>

      <label>
        Last name
        <input
          required
          value={form.lastName}
          onChange={(event) => update("lastName", event.target.value)}
        />
      </label>

      <label>
        Email
        <input
          required
          type="email"
          value={form.email}
          onChange={(event) => update("email", event.target.value)}
        />
      </label>

      <label>
        Password
        <input
          required
          minLength={8}
          maxLength={128}
          type="password"
          value={form.password}
          onChange={(event) => update("password", event.target.value)}
        />
      </label>

      <label>
        Confirm password
        <input
          required
          minLength={8}
          maxLength={128}
          type="password"
          value={form.confirmPassword}
          onChange={(event) => update("confirmPassword", event.target.value)}
        />
      </label>

      {error ? <p role="alert">{error}</p> : null}

      <button type="submit" disabled={loading}>
        {loading ? "Creating account..." : "Create Owner account"}
      </button>
    </form>
  );
}
