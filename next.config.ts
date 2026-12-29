import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const security = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // The block editor shows the site in a frame, so framing is allowed from the same site only.
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
]

const nextConfig: NextConfig = {
  transpilePackages: ['@word-next/core'],
  poweredByHeader: false,
  headers: async () => [{ source: '/:path*', headers: security }],
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
