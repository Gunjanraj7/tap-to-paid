import type { NextConfig } from "next";

// Baseline security headers for every route. No Content-Security-Policy:
// Next's inline scripts would need per-request nonces, which would stop the
// pages being served as static HTML. These four cost nothing.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Nothing on this site is meant to be framed by another site.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The story never needs device features; switch them off for good.
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
