import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["node:sqlite", "bcryptjs", "qrcode"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
