/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Warning: This disables the ESLint check
    ignoreDuringBuilds: true,
  },
  images: {
    // fix image fetch
    unoptimized: true,
    domains: ["192.168.3.40"], // Add your local IP
    remotePatterns: [
      {
        protocol: "http",
        hostname: "192.168.3.40",
        port: "3002",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "192.168.3.115",
        port: "3000",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "202.77.5.200",
        port: "3000",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000",
      },
      {
        protocol: "http",
        hostname: "echargelink.hk",
      },
      {
        protocol: "https",
        hostname: "echargelink.hk",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "www.echargelink.hk",
        pathname: "/**",
      },
      // for local test of image upload
      {
        protocol: "http",
        hostname: "localhost",
        port: "3004",
        pathname: "/api/uploads/**",
      },
    ],
  },
  output: "standalone",
  async headers() {
    return [
      {
        source: "/temp_uploads/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/temp_uploads/:path*",
        destination: "/api/temp-uploads/:path*",
      },
      {
        source: "/uploads/:path*",
        destination: "/api/uploads/:path*",
      },
    ];
  },
};

export default nextConfig;
