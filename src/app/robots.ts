import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // The admin portal, APIs, cart/checkout and personal pages stay out of search results.
        disallow: ["/admin", "/api/", "/cart", "/checkout", "/order", "/track", "/wishlist", "/search"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/"),
  };
}
