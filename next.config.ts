import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Local imagery is optimised by Next; admin-entered remote image URLs are
    // rendered with `unoptimized` so any https image host can be used.
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    return [
      // There is no customer account area yet; send visitors to the catalogue.
      { source: "/account", destination: "/shop", permanent: false },
    ];
  },
};

export default nextConfig;
