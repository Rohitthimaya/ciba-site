import { resolve } from "node:path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@ciba/shared"],
  turbopack: {
    root: resolve(import.meta.dirname, ".."),
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
    ],
  },
};

export default nextConfig;
