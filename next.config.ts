import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  async redirects() {
    return [
      "apex",
      "summit",
      "heritage",
      "gallery",
      "legacy",
      "axis",
      "haven",
      "horizon",
    ].map((model) => ({
      source: `/featured/metro-${model}`,
      destination: `/featured/modern-${model}`,
      permanent: true,
    }));
  },
};

export default nextConfig;
