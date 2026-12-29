import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hides the round "N" button that Next.js shows during development. Errors still appear.
  devIndicators: false,
  turbopack: {
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
