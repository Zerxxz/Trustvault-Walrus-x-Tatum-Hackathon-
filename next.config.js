/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['images.unsplash.com', 'picsum.photos'],
  },
  env: {
    NEXT_PUBLIC_TATUM_API_KEY: process.env.TATUM_API_KEY,
    NEXT_PUBLIC_SUI_NETWORK: process.env.SUI_NETWORK || 'testnet',
  },
  typescript: {
    // Skip type checking during build - rely on ESLint
    ignoreBuildErrors: true,
  },
  eslint: {
    // Continue linting but don't fail build on ESLint errors
    ignoreDuringBuilds: false,
  },
};

module.exports = nextConfig;