import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  experimental: {
    serverActions: {
      // CV uploads are capped at 5 MB in validation; leave headroom for the rest of the form.
      bodySizeLimit: "6mb",
    },
  },
  async redirects() {
    // "Our team" was renamed to "Consultants": keep old profile links working.
    return [{ source: "/team/:person", destination: "/consultants/:person", permanent: false }];
  },
  async rewrites() {
    // /team must NOT redirect: an earlier deploy permanently redirected /consultants -> /team and browsers
    // cache that, so redirecting back would loop. Serving the page at /team breaks the loop.
    return [{ source: "/team", destination: "/consultants" }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
