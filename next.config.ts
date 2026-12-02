import type { NextConfig } from "next";

const isStaticExport = process.env.STATIC_EXPORT === '1';

const nextConfig: NextConfig = {
  // STATIC_EXPORT=1 → pure static site for hosts without Node.js (e.g. Beget).
  // API routes are not exported; the frontend must use NEXT_PUBLIC_API_BASE
  // pointing at the Laravel backend.
  output: isStaticExport ? "export" : "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
