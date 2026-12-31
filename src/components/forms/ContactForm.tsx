"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";

type State = "idle" | "submitting" | "success" | "unconfigured" | "error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const TOPICS = [
  "General question",
  "Product question",
  "Help with an order",
  "Returns or refunds",
  "Something else",
] as const;

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

/**
 * Contact form. Messages are only reported as sent when a real inbox/webhook is
 * configured on the server (CONTACT_WEBHOOK_URL). Otherwise the form says plainly
 * that nothing was sent.
 */
export function ContactForm() {
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const ids = {
    name: useId(),
    email: useId(),
    order: useId(),
    topic: useId(),
    message: useId(),
    nameErr: useId(),
    emailErr: useId(),
    messageErr: useId(),
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const orderNumber = String(data.get("orderNumber") ?? "").trim();
    const topic = String(data.get("topic") ?? TOPICS[0]);
    const body = String(data.get("message") ?? "").trim();

    const nextErrors: FieldErrors = {};
    if (name.length < 2) nextErrors.name = "Please tell us your name.";
    if (!EMAIL_PATTERN.test(email)) nextErrors.email = "Please enter a valid email address.";
    if (body.length < 10) nextErrors.message = "Please add a little more detail (at least 10 characters).";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setState("idle");
      setMessage("");
      return;
    }

    setState("submitting");
    setMessage("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, orderNumber, topic, message: body }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        configured?: boolean;
        message?: string;
      };
      if (response.ok && result.ok) {
        setState("success");
        setMessage(result.message || "Thanks — your message is on its way. We aim to reply within two business days.");
        form.reset();
      } else if (result.configured === false) {
        setState("unconfigured");
        setMessage(
          result.message ||
            "Our contact form isn't connected to an inbox yet, so your message was not sent or stored. Please check back soon.",
        );
      } else {
        setState("error");
        setMessage(result.message || "We couldn't send your message just now. Please try again in a moment.");
      }
    } catch {
      setState("error");
      setMessage("We couldn't reach the server. Check your connection and try again.");
    }
  }

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      <div className="form-row">
        <div className="field">
          <label htmlFor={ids.name} className="field__label">
            Name <span aria-hidden="true">*</span>
          </label>
          <input
            id={ids.name}
            name="name"
            type="text"
            className={`input ${errors.name ? "is-invalid" : ""}`}
            autoComplete="name"
            required
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? ids.nameErr : undefined}
          />
          {errors.name ? (
            <p id={ids.nameErr} className="field__error" role="alert">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor={ids.email} className="field__label">
            Email <span aria-hidden="true">*</span>
          </label>
          <input
            id={ids.email}
            name="email"
            type="email"
            className={`input ${errors.email ? "is-invalid" : ""}`}
            autoComplete="email"
            required
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? ids.emailErr : undefined}
          />
          {errors.email ? (
            <p id={ids.emailErr} className="field__error" role="alert">
              {errors.email}
            </p>
          ) : null}
        </div>
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor={ids.order} className="field__label">
            Order number <span className="field__optional">(if you have one)</span>
          </label>
          <input id={ids.order} name="orderNumber" type="text" className="input" autoComplete="off" maxLength={40} />
        </div>
        <div className="field">
          <label htmlFor={ids.topic} className="field__label">
            What is this about?
          </label>
          <div className="select-wrap">
            <select id={ids.topic} name="topic" className="select" defaultValue={TOPICS[0]}>
              {TOPICS.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="field">
        <label htmlFor={ids.message} className="field__label">
          Message <span aria-hidden="true">*</span>
        </label>
        <textarea
          id={ids.message}
          name="message"
          rows={6}
          className={`input textarea ${errors.message ? "is-invalid" : ""}`}
          required
          maxLength={4000}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? ids.messageErr : undefined}
        />
        {errors.message ? (
          <p id={ids.messageErr} className="field__error" role="alert">
            {errors.message}
          </p>
        ) : null}
      </div>

      <div className="contact-form__foot">
        <button type="submit" className="btn btn--primary btn--lg" disabled={state === "submitting"}>
          {state === "submitting" ? "Sending…" : "Send message"}
          {state !== "submitting" ? <ArrowRightIcon width={16} height={16} /> : null}
        </button>
        <p className="field__hint">
          We only use your details to reply. See our{" "}
          <Link href="/policies/privacy" className="text-link">
            Privacy Policy
          </Link>
          .
        </p>
      </div>

      {message ? (
        <p
          className={`form-msg ${state === "success" ? "form-msg--success" : state === "unconfigured" ? "form-msg--notice" : "form-msg--error"}`}
          role="status"
          aria-live="polite"
        >
          {message}
          {state === "unconfigured" && siteConfig.contact.supportEmail ? (
            <>
              {" "}
              You can also email us at{" "}
              <a className="text-link" href={`mailto:${siteConfig.contact.supportEmail}`}>
                {siteConfig.contact.supportEmail}
              </a>
              .
            </>
          ) : null}
        </p>
      ) : null}
    </form>
  );
}
