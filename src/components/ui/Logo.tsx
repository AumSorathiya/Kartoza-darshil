import Image from "next/image";
import Link from "next/link";

interface LogoProps {
  /** "dark" = charcoal wordmark on light surfaces, "light" = ivory wordmark on dark. */
  tone?: "dark" | "light";
  /** Optional department word lockup, e.g. "PET" → KARTOZA PET. */
  word?: string;
  /** Link target; pass null to render the mark without a link. */
  href?: string | null;
  className?: string;
  /** Rendered pixel height of the supplied wordmark (default 28). */
  size?: number;
  priority?: boolean;
}

/**
 * The KARTOZA wordmark. Always uses the supplied mark (extracted pixel-for-pixel
 * from the brand sheet as /brand/kartoza-wordmark[-light].png) — never redrawn.
 * Department lockups pair the untouched wordmark with a typeset word.
 */
export function Logo({ tone = "dark", word, href = "/", className = "", size = 28, priority = false }: LogoProps) {
  const width = Math.round((743 / 121) * size);
  const img = (
    <Image
      src={tone === "light" ? "/brand/kartoza-wordmark-light.png" : "/brand/kartoza-wordmark.png"}
      alt={word ? `KARTOZA ${word}` : "KARTOZA"}
      width={width}
      height={size}
      priority={priority}
      className="logo__mark"
      style={{ height: size, width: "auto" }}
    />
  );

  const content = word ? (
    <span
      className={`logo logo--lockup ${tone === "light" ? "logo--light" : ""} ${className}`}
      style={{ fontSize: size }}
    >
      {img}
      <span className="logo__word" aria-hidden="true">
        {word}
      </span>
    </span>
  ) : (
    <span className={`logo ${tone === "light" ? "logo--light" : ""} ${className}`}>{img}</span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="logo-link" aria-label={word ? `KARTOZA ${word} — home` : "KARTOZA — home"}>
      {content}
    </Link>
  );
}

/** Standalone tagline script (supplied artwork, never retyped). */
export function Tagline({
  tone = "dark",
  width = 230,
  className = "",
}: {
  tone?: "dark" | "light";
  width?: number;
  className?: string;
}) {
  const height = Math.round((width * 48) / 627);
  return (
    <Image
      src={tone === "light" ? "/brand/kartoza-tagline-light.png" : "/brand/kartoza-tagline.png"}
      alt="More to Explore, More to Adore."
      width={width}
      height={height}
      className={className}
      style={{ width, height: "auto" }}
    />
  );
}
