import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ["pdf-parse", "sharp"],
  outputFileTracingIncludes: {
    "/*": ["./data/**/*", "./public/uploads/**/*"],
  },
};

export default nextConfig;
