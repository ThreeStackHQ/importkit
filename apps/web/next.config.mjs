/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@importkit/db'],
  experimental: {
    serverComponentsExternalPackages: ['bcryptjs'],
  },
};

export default nextConfig;
