"use client";

import Link from "next/link";
import { useCommerce } from "@/components/providers/CommerceProvider";
import { ArrowRightIcon, CloseIcon } from "@/components/ui/Icons";

/** Bottom-centered confirmation messages (wishlist changes, unavailable items). */
export function ToastRegion() {
  const { toast, dismissToast } = useCommerce();

  return (
    <div className="toast-region" role="status" aria-live="polite" aria-atomic="true">
      {toast ? (
        <div className="toast" key={toast.id}>
          <span className="toast__text">{toast.message}</span>
          {toast.href && toast.linkLabel ? (
            <Link href={toast.href} className="toast__link" onClick={dismissToast}>
              {toast.linkLabel}
              <ArrowRightIcon width={14} height={14} />
            </Link>
          ) : null}
          <button type="button" className="toast__close" onClick={dismissToast} aria-label="Dismiss notification">
            <CloseIcon width={14} height={14} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
