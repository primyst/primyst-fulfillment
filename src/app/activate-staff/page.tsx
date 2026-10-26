"use client";

import { Suspense } from "react";

"use client";

import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

function ActivateStaffForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);

    const response = await fetch("/api/staff/activation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });

    const data = await response.json();
    setPending(false);

    if (!response.ok) {
      setError(data.error ?? "Unable to activate account.");
      return;
    }

    setDone(true);
    setTimeout(() => router.replace("/sign-in"), 900);
  }

  if (!token) {
    return <main style={{ maxWidth: 480, margin: "80px auto", padding: 24 }}>Invalid activation link.</main>;
  }

  if (done) {
    return <main style={{ maxWidth: 480, margin: "80px auto", padding: 24 }}><h1>Account activated</h1><p>Redirecting to sign in...</p></main>;
  }

  return (
    <main style={{ maxWidth: 480, margin: "80px auto", padding: 24 }}>
      <p style={{ color: "#666" }}>Primyst Fulfilment</p>
      <h1>Set your password</h1>
      <p>Create the password you will use to access the internal system.</p>

      <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
        <input
          type="password"
          placeholder="Password"
          minLength={8}
          maxLength={128}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          autoComplete="new-password"
        />
        <input
          type="password"
          placeholder="Confirm password"
          minLength={8}
          maxLength={128}
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          required
          autoComplete="new-password"
        />
        {error ? <p role="alert">{error}</p> : null}
        <button type="submit" disabled={pending}>{pending ? "Activating..." : "Set password & activate"}</button>
      </form>
    </main>
  );
}


export default function ActivateStaffPage() {
  return (
    <Suspense fallback={<main style={{ maxWidth: 480, margin: "80px auto", padding: 24 }}>Loading activation...</main>}>
      <ActivateStaffForm />
    </Suspense>
  );
}
