import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Uploads (src/lib/media.ts) and bundled imports only. Task files stay
    // unoptimized: they are private, behind signed links that expire.
    // Uploads get new file names on every change, so a resized copy can
    // live for a month.
    localPatterns: [
      { pathname: "/media/**", search: "" },
      { pathname: "/_next/static/media/**", search: "" },
    ],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 31,
    qualities: [75],
  },
  // Uploaded files (avatars, résumés, task files) come from the API host: see src/lib/media.ts.
  async rewrites() {
    const api = process.env.API_URL?.replace(/\/+$/, "");
    if (!api) return [];
    return [
      { source: "/media/:path*", destination: `${api}/media/:path*` },
      // Django wants the trailing slash that Next strips from our URLs.
      { source: "/api/:lang(ru|en)/task-files/:signature", destination: `${api}/api/:lang/task-files/:signature/` },
    ];
  },
};

export default nextConfig;
