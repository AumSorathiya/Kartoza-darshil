import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Logo, Tagline } from "@/components/ui/Logo";
import { departments } from "@/data/departments";

export default function NotFound() {
  return (
    <section className="not-found" aria-labelledby="not-found-title">
      <div className="container not-found__inner">
        <Logo word="404" size={34} href={null} />
        <p className="eyebrow">Page not found</p>
        <h1 id="not-found-title" className="not-found__title">
          This path leads nowhere in particular.
        </h1>
        <p className="not-found__copy">
          The page you were looking for may have moved, or the link may be mistyped. Let&apos;s get you back to
          something worth exploring.
        </p>
        <div className="not-found__actions">
          <Link href="/" className="btn btn--primary btn--lg">
            Back to home
            <ArrowRightIcon width={16} height={16} />
          </Link>
          <Link href="/shop" className="btn btn--ghost btn--lg">
            Shop all pieces
          </Link>
        </div>
        <ul className="not-found__depts" aria-label="Browse departments">
          {departments.map((department) => (
            <li key={department.id}>
              <Link href={department.href} className="text-link">
                {department.name}
              </Link>
            </li>
          ))}
        </ul>
        <Tagline width={210} className="not-found__tagline" />
      </div>
    </section>
  );
}
