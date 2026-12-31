import Link from "next/link";
import { ChevronDownIcon } from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";
import type { Product } from "@/types/commerce";

/** Native, keyboard-accessible disclosure sections on the product page. */
export function ProductDetails({ product }: { product: Product }) {
  const paragraphs = product.description.split("\n\n").filter(Boolean);
  const { commerce } = siteConfig;

  return (
    <div className="product-details">
      <details className="acc" open>
        <summary className="acc__summary">
          <span>The details</span>
          <ChevronDownIcon className="acc__chevron" width={18} height={18} />
        </summary>
        <div className="acc__body">
          {paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
          {product.specs.length > 0 ? (
            <dl className="spec-list">
              {product.specs.map((spec) => (
                <div key={spec.label} className="spec-list__row">
                  <dt>{spec.label}</dt>
                  <dd>{spec.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </details>

      {product.features.length > 0 ? (
        <details className="acc">
          <summary className="acc__summary">
            <span>Why you&apos;ll like it</span>
            <ChevronDownIcon className="acc__chevron" width={18} height={18} />
          </summary>
          <div className="acc__body">
            <ul className="feature-list">
              {product.features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </div>
        </details>
      ) : null}

      {product.careInstructions ? (
        <details className="acc">
          <summary className="acc__summary">
            <span>Care &amp; cleaning</span>
            <ChevronDownIcon className="acc__chevron" width={18} height={18} />
          </summary>
          <div className="acc__body">
            <p>{product.careInstructions}</p>
          </div>
        </details>
      ) : null}

      <details className="acc">
        <summary className="acc__summary">
          <span>Shipping &amp; returns</span>
          <ChevronDownIcon className="acc__chevron" width={18} height={18} />
        </summary>
        <div className="acc__body">
          <p>
            Orders ship within the {commerce.shipsTo} from our warehouse in {commerce.dispatchEstimate}. Standard delivery
            takes about {commerce.deliveryEstimate} after dispatch. Standard shipping is free when your merchandise
            subtotal reaches ${commerce.freeShippingThreshold.toFixed(2)}; below that a flat rate of $
            {commerce.flatShippingRate.toFixed(2)} applies.
          </p>
          <p>
            Payment is cash on delivery: pay the carrier when your parcel arrives. We do not collect card details online.
            You can follow your order on our{" "}
            <Link href="/track" className="text-link">
              Track Your Order
            </Link>{" "}
            page, and unused items can be returned within {commerce.returnWindowDays} days in their original packaging.
            Read our{" "}
            <Link href="/policies/shipping" className="text-link">
              Shipping Policy
            </Link>
            ,{" "}
            <Link href="/policies/returns" className="text-link">
              Returns &amp; Refunds Policy
            </Link>{" "}
            and{" "}
            <Link href="/faq" className="text-link">
              FAQ
            </Link>{" "}
            for details.
          </p>
        </div>
      </details>
    </div>
  );
}
