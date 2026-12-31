import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { images } from "@/config/images";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: "%s",
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  keywords: [
    "KARTOZA",
    "pet essentials",
    "car accessories",
    "car organization",
    "dog car seat cover",
    "travel essentials",
    "road trip organizers",
  ],
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: "/",
    siteName: siteConfig.name,
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [{ url: images.ogImage.src, width: images.ogImage.width, height: images.ogImage.height, alt: images.ogImage.alt }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [images.ogImage.src],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F7F5EF",
  colorScheme: "light",
};

/**
 * Root layout only owns <html>, fonts and metadata. The public storefront
 * chrome (header, footer, wishlist provider) lives in `(storefront)/layout.tsx`;
 * the admin portal has its own minimal shell in `admin/layout.tsx`.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-US">
      <head>
        <link rel="stylesheet" href="/fonts/kartoza-fonts.css" />
        <link
          rel="preload"
          href="/fonts/files/CormorantGaramond-Variable.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/files/Jost-Variable.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <noscript>
          {/* Content must be readable without JavaScript even before scroll reveals run. */}
          <style>{`.reveal{opacity:1 !important;transform:none !important}`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
