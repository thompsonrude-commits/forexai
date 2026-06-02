const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/.*\.alphavantage\.co\/.*/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'alphavantage-cache',
        expiration: { maxEntries: 50, maxAgeSeconds: 300 },
      },
    },
    {
      urlPattern: /\/api\/forex\/.*/i,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'forex-api-cache',
        expiration: { maxEntries: 100, maxAgeSeconds: 300 },
      },
    },
  ],
})

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/:path*`,
      },
    ]
  },
}

module.exports = withPWA(nextConfig)
