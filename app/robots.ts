import type { MetadataRoute } from 'next'

export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  const url = (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
  return { rules: { userAgent: '*', allow: ['/', '/api/media/file/'], disallow: ['/admin', '/api/', '/preview', '/editor-canvas'] }, sitemap: `${url}/sitemap.xml` }
}
