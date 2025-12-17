/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable standalone output for Docker deployment
  output: 'standalone',

  // Disable x-powered-by header for security
  poweredByHeader: false,

  // Enable React strict mode
  reactStrictMode: true,

  // Configure logging for production
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
};

export default nextConfig;
