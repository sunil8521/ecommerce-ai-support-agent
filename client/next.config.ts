import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${process.env.NEXT_PUBLIC_API_URL}/api/:path*`,
      },
      {
        source: "/llm/:path*",
        destination: `${process.env.NEXT_PUBLIC_API_URL}/llm/:path*`,
      },
    ];
  },
};

export default nextConfig;
