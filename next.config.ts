import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
