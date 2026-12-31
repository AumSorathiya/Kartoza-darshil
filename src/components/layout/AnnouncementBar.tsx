import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";

/** Configurable announcement strip. Edit siteConfig.announcement (or disable it). */
export function AnnouncementBar() {
  const { enabled, text, linkLabel, linkHref } = siteConfig.announcement;
  if (!enabled) return null;

  return (
    <div className="announcement" role="region" aria-label="Announcement">
      <div className="container announcement__inner">
        <p className="announcement__text">{text}</p>
        <Link href={linkHref} className="announcement__link">
          {linkLabel}
          <ArrowRightIcon width={13} height={13} />
        </Link>
      </div>
    </div>
  );
}
