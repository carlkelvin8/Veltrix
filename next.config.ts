import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // 90 is for the team group photo: its faces are small, so the default 75 shows as blur.
    qualities: [75, 90],
  },
};

export default nextConfig;
