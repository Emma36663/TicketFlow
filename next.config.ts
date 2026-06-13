import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  allowedDevOrigins: ["192.168.200.242", "localhost"],
  serverExternalPackages: ["mysql2"],
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
