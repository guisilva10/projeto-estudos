import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Desabilitar React Compiler em dev para builds mais rápidos
  reactCompiler: process.env.NODE_ENV === "production",

  // Compilar apenas quando necessário
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },

  // Performance
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion", "recharts"],
  },
};

export default nextConfig;
