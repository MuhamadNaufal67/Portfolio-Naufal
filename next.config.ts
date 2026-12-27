import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // One 404 for every unknown address; the language routes live under app/[lang].
  experimental: { globalNotFound: true },
  async rewrites() {
    // Indonesian is the default language and keeps the home address "/".
    return [{ source: "/", destination: "/id" }];
  },
  async redirects() {
    // "/id" is the same page as "/": one address per page.
    return [{ source: "/id", destination: "/", permanent: true }];
  },
};

export default nextConfig;
