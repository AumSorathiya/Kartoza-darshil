"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface SetupFormProps {
  minPasswordLength: number;
}

interface FieldErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
}

/**
 * First-run "create admin account" form. Posts to /api/admin/setup, which
 * only succeeds while no admin exists. On success the admin is signed in.
 */
export function SetupForm({ minPasswordLength }: SetupFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const ids = {
    email: useId(),
    password: useId(),
    confirm: useId(),
    emailErr: useId(),
    passwordErr: useId(),
    confirmErr: useId(),
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    const nextErrors: FieldErrors = {};
    const cleanEmail = email.trim();
    if (!EMAIL_PATTERN.test(cleanEmail)) nextErrors.email = "Enter a valid email address.";
    if (password.length < minPasswordLength) {
      nextErrors.password = `Use at least ${minPasswordLength} characters.`;
    }
    if (confirmPassword !== password) nextErrors.confirmPassword = "The two passwords do not match.";
    setErrors(nextErrors);
    setMessage("");
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const response = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password, confirmPassword }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        alreadyConfigured?: boolean;
        errors?: Record<string, string>;
      };
      if (response.ok && data.ok) {
        router.replace("/admin");
        router.refresh();
        return;
      }
      if (data.alreadyConfigured) {
        router.replace("/admin/login");
        return;
      }
      if (data.errors) {
        setErrors({
          email: data.errors.email,
          password: data.errors.password,
          confirmPassword: data.errors.confirmPassword,
        });
      }
      setMessage(data.message || "We couldn't create the account. Please try again.");
    } catch {
      setMessage("We couldn't reach the server. Check your connection and try again.");
    }
    setSubmitting(false);
  }

  return (
    <form className="admin-form" onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor={ids.email} className="field__label">
          Admin email
        </label>
        <input
          id={ids.email}
          name="email"
          type="email"
          className={`input ${errors.email ? "is-invalid" : ""}`}
          autoComplete="username"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? ids.emailErr : undefined}
          required
          autoFocus
        />
        {errors.email ? (
          <p id={ids.emailErr} className="field__error" role="alert">
            {errors.email}
          </p>
        ) : (
          <p className="field__hint">Used only to sign in to this portal.</p>
        )}
      </div>

      <div className="field">
        <label htmlFor={ids.password} className="field__label">
          Password
        </label>
        <input
          id={ids.password}
          name="password"
          type="password"
          className={`input ${errors.password ? "is-invalid" : ""}`}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={errors.password ? ids.passwordErr : undefined}
          required
        />
        {errors.password ? (
          <p id={ids.passwordErr} className="field__error" role="alert">
            {errors.password}
          </p>
        ) : (
          <p className="field__hint">At least {minPasswordLength} characters. A passphrase you don&apos;t use elsewhere works well.</p>
        )}
      </div>

      <div className="field">
        <label htmlFor={ids.confirm} className="field__label">
          Confirm password
        </label>
        <input
          id={ids.confirm}
          name="confirmPassword"
          type="password"
          className={`input ${errors.confirmPassword ? "is-invalid" : ""}`}
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          aria-invalid={errors.confirmPassword ? true : undefined}
          aria-describedby={errors.confirmPassword ? ids.confirmErr : undefined}
          required
        />
        {errors.confirmPassword ? (
          <p id={ids.confirmErr} className="field__error" role="alert">
            {errors.confirmPassword}
          </p>
        ) : null}
      </div>

      {message ? (
        <p className="form-msg form-msg--error admin-form__msg" role="alert">
          {message}
        </p>
      ) : null}

      <button type="submit" className="btn btn--primary btn--lg btn--full" disabled={submitting}>
        {submitting ? "Creating account…" : "Create admin account"}
      </button>
    </form>
  );
}
