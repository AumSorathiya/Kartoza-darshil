"use client";

import { useEffect, useId, useState } from "react";
import { MinusIcon, PlusIcon } from "@/components/ui/Icons";
import { clampQuantity } from "@/lib/cart";

interface QuantityStepperProps {
  value: number;
  max?: number;
  min?: number;
  /** Small variant used inside the bag drawer. */
  small?: boolean;
  /** Accessible context, e.g. the product name. */
  label: string;
  disabled?: boolean;
  onChange: (next: number) => void;
}

/** Accessible quantity stepper with a typeable input and +/- buttons. */
export function QuantityStepper({
  value,
  max = 10,
  min = 1,
  small = false,
  label,
  disabled = false,
  onChange,
}: QuantityStepperProps) {
  const id = useId();
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  function commit(raw: string) {
    const parsed = Number.parseInt(raw, 10);
    const next = Number.isFinite(parsed) ? clampQuantity(parsed, max) : value;
    const bounded = Math.max(min, next);
    setDraft(String(bounded));
    if (bounded !== value) onChange(bounded);
  }

  return (
    <div className={`qty ${small ? "qty--sm" : ""}`}>
      <button
        type="button"
        className="qty__btn"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label={`Decrease quantity of ${label}`}
      >
        <MinusIcon width={small ? 13 : 15} height={small ? 13 : 15} />
      </button>
      <input
        id={id}
        className="qty__input"
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        value={draft}
        disabled={disabled}
        aria-label={`Quantity of ${label}`}
        onChange={(event) => {
          const raw = event.target.value.replace(/[^0-9]/g, "");
          setDraft(raw);
          const parsed = Number.parseInt(raw, 10);
          if (Number.isFinite(parsed) && parsed >= min && parsed <= max) onChange(parsed);
        }}
        onBlur={(event) => commit(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            commit(event.currentTarget.value);
            event.currentTarget.blur();
          }
        }}
      />
      <button
        type="button"
        className="qty__btn"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label={`Increase quantity of ${label}`}
      >
        <PlusIcon width={small ? 13 : 15} height={small ? 13 : 15} />
      </button>
    </div>
  );
}
