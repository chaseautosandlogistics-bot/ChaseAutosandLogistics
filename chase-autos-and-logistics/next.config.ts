import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "coresg-normal.trae.ai" },
      { protocol: "https", hostname: "**" },
    ],
  },
  eslint: {
    // Lint is run explicitly via `npm run lint`; do not fail production builds on style issues.
    ignoreDuringBuilds: true,
  },
  // The project lives inside a OneDrive-synced folder. OneDrive turns build
  // artifacts into reparse-point "placeholders", and Next.js' dist-dir cleaner
  // (lib/recursive-delete) calls fs.readlink on them, which fails with EINVAL on
  // such placeholders. Skipping the clean step avoids that crash on rebuilds.
  cleanDistDir: false,
  serverExternalPackages: ["mongoose", "bcryptjs", "cloudinary"],
};

export default nextConfig;
