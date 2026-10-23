import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Uploaded files (avatars, résumés) come from the API host: see src/lib/media.ts.
  async rewrites() {
    const api = process.env.API_URL?.replace(/\/+$/, "");
    return api ? [{ source: "/media/:path*", destination: `${api}/media/:path*` }] : [];
  },
};

export default nextConfig;
