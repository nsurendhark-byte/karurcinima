import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["bcryptjs", "qrcode", "pg"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
