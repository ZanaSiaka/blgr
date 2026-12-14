import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sortie autonome pour Docker : .next/standalone/server.js
  output: "standalone",
};

export default nextConfig;
