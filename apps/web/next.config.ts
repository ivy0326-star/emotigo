import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  transpilePackages: [
    "@emotion-friend/api-contracts",
    "@emotion-friend/shared-types",
    "@emotion-friend/ui-tokens"
  ]
};

export default nextConfig;
