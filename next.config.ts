import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // The section was briefly published as /guides before being renamed.
      { source: "/guides", destination: "/columns", permanent: true },
      { source: "/guides/:slug", destination: "/columns/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
