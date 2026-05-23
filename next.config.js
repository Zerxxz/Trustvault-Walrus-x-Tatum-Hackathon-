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
};

module.exports = nextConfig;