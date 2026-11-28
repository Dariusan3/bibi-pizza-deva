import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // www.bibi-pizza-deva.ro -> bibi-pizza-deva.ro (one canonical host for SEO)
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.bibi-pizza-deva.ro" }],
        destination: "https://bibi-pizza-deva.ro/:path*",
        permanent: true,
      },
    ];
  },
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
};

export default nextConfig;
