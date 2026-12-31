"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";

/** Email + password sign-in form. Posts to /api/admin/login. */
export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const ids = { email: useId(), password: useId(), error: useId() };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError("");
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        needsSetup?: boolean;
      };
      if (response.ok && data.ok) {
        router.replace("/admin");
        router.refresh();
        return;
      }
      if (data.needsSetup) {
        router.replace("/admin/setup");
        return;
      }
      setError(data.message || "We couldn't sign you in. Please try again.");
    } catch {
      setError("We couldn't reach the server. Check your connection and try again.");
    }
    setSubmitting(false);
  }

  return (
    <form className="admin-form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor={ids.email} className="field__label">
          Email
        </label>
        <input
          id={ids.email}
          name="email"
          type="email"
          className="input"
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          autoFocus
        />
      </div>

      <div className="field">
        <label htmlFor={ids.password} className="field__label">
          Password
        </label>
        <input
          id={ids.password}
          name="password"
          type="password"
          className="input"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </div>

      {error ? (
        <p id={ids.error} className="form-msg form-msg--error admin-form__msg" role="alert">
          {error}
        </p>
      ) : null}

      <button type="submit" className="btn btn--primary btn--lg btn--full" disabled={submitting}>
        {submitting ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
