"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
        callbackURL: "/",
      });
      if (result.error) {
        setError(result.error.message || "Unable to sign in. Check your details and try again.");
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Something went wrong while signing in. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-shell">
        <section className="auth-intro" aria-label="Primyst Fulfilment">
          <div className="auth-brand">
            <span className="auth-brand-mark" aria-hidden="true">P</span>
            <div>
              <strong>Primyst Fulfilment</strong>
              <span>Operations Control Centre</span>
            </div>
          </div>
          <div className="auth-intro-copy">
            <span className="auth-kicker">Internal operations</span>
            <h1>Keep the operation moving.</h1>
            <p>One controlled workspace for orders, payments, inventory and warehouse fulfilment.</p>
          </div>
          <div className="auth-meta">
            <span className="auth-status-dot" aria-hidden="true" />
            <span>Authorised staff access only</span>
          </div>
        </section>

        <section className="auth-panel">
          <div className="auth-panel-inner">
            <div className="auth-heading">
              <span className="auth-kicker">Secure access</span>
              <h2>Sign in to your workspace</h2>
              <p>Use the work details issued to you by an administrator.</p>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="auth-field">
                <label htmlFor="email">Work email</label>
                <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" autoFocus placeholder="name@company.com" />
              </div>

              <div className="auth-field">
                <label htmlFor="password">Password</label>
                <div className="auth-password">
                  <input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" placeholder="Enter your password" />
                  <button type="button" className="auth-password-toggle" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error ? <div className="alert alert-error auth-error" role="alert">{error}</div> : null}

              <button className="btn-primary auth-submit" type="submit" disabled={pending}>
                {pending ? "Authenticating…" : "Sign in"}
                {!pending ? <span aria-hidden="true">→</span> : null}
              </button>
            </form>

            <p className="auth-footer">Access is restricted to authorised Primyst Fulfilment personnel.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
