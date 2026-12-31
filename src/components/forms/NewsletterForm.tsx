"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";

type State = "idle" | "submitting" | "success" | "unconfigured" | "error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Newsletter sign-up. Honest by design: the success message only appears when
 * a real email service is configured (server env NEWSLETTER_WEBHOOK_URL) and
 * has accepted the address. Otherwise the form says so plainly.
 */
export function NewsletterForm({ tone = "light" }: { tone?: "light" | "dark" }) {
  const inputId = useId();
  const errorId = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");
  const [fieldError, setFieldError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL_PATTERN.test(value)) {
      setFieldError("Please enter a valid email address.");
      setState("idle");
      return;
    }
    setFieldError("");
    setState("submitting");
    setMessage("");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        configured?: boolean;
        message?: string;
      };
      if (response.ok && data.ok) {
        setState("success");
        setMessage(data.message || "You're on the list. Look out for the next KARTOZA Letter.");
        setEmail("");
      } else if (data.configured === false) {
        setState("unconfigured");
        setMessage(
          data.message ||
            "Newsletter sign-ups aren't connected yet, so your email was not saved. Please check back soon.",
        );
      } else {
        setState("error");
        setMessage(data.message || "We couldn't complete your sign-up just now. Please try again in a moment.");
      }
    } catch {
      setState("error");
      setMessage("We couldn't reach the server. Check your connection and try again.");
    }
  }

  return (
    <form className={`newsletter-form newsletter-form--${tone}`} onSubmit={onSubmit} noValidate>
      <label htmlFor={inputId} className="sr-only">
        Email address
      </label>
      <div className="newsletter-form__row">
        <input
          id={inputId}
          type="email"
          name="email"
          className="newsletter-form__input"
          placeholder="Your email address"
          autoComplete="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (fieldError) setFieldError("");
            if (state !== "idle" && state !== "submitting") {
              setState("idle");
              setMessage("");
            }
          }}
          aria-invalid={fieldError ? true : undefined}
          aria-describedby={fieldError ? errorId : undefined}
          disabled={state === "submitting"}
          required
        />
        <button type="submit" className="btn btn--primary newsletter-form__btn" disabled={state === "submitting"}>
          {state === "submitting" ? "Joining…" : "Join the list"}
          {state !== "submitting" ? <ArrowRightIcon width={16} height={16} /> : null}
        </button>
      </div>
      {fieldError ? (
        <p id={errorId} className="form-msg form-msg--error" role="alert">
          {fieldError}
        </p>
      ) : null}
      {message ? (
        <p
          className={`form-msg ${state === "success" ? "form-msg--success" : state === "unconfigured" ? "form-msg--notice" : "form-msg--error"}`}
          role="status"
        >
          {message}
        </p>
      ) : null}
      <p className="newsletter-form__note">{siteConfig.newsletter.note}</p>
    </form>
  );
}
