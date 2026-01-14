/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [],
    unoptimized: false,
  },
  experimental: {
    serverComponentsExternalPackages: ['sharp', 'tesseract.js'],
  },
}

module.exports = nextConfig
