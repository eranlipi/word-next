import 'server-only'
import type { Metadata, MetadataRoute } from 'next'
import { liveContent } from '../lib/plugins'
import { applyTokens } from '../lib/tokens'
import { getContext, pathOf, type Doc, type Route } from './queries'

const abs = (path: string) => `${(process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '')}${path}`

export async function routeMetadata(route: Route | null, path: string): Promise<Metadata> {
  const { settings, values } = await getContext()
  const siteName = String(settings.siteName ?? '')
  if (!route) return { title: siteName }
  const doc = route.kind === 'archive' ? null : route.doc
  const seo = (doc?.seo ?? {}) as { title?: string; description?: string; image?: { url?: string }; noindex?: boolean }
  const plain = route.kind === 'archive' ? route.archive.title : String(doc?.title ?? '')
  const isHome = path === '/'
  const title = applyTokens(seo.title || (isHome ? siteName : `${plain} | ${siteName}`), values)
  const description = applyTokens(String(seo.description || doc?.excerpt || (isHome ? settings.tagline : '') || ''), values) || undefined
  const image = seo.image?.url || (doc?.image as { url?: string } | undefined)?.url
  return {
    title,
    description,
    alternates: { canonical: abs(encodeURI(path)) },
    robots: process.env.SITE_HIDDEN === 'true' || settings.searchVisible === false || seo.noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      title, description, siteName, url: abs(encodeURI(path)), type: route.kind === 'post' ? 'article' : 'website',
      images: image ? [image.startsWith('http') ? image : abs(image)] : undefined,
    },
  }
}

export async function sitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const { payload, site, settings, plugins } = await getContext()
  if (settings.searchVisible === false) return []
  const homeId = (settings.homepage as { id?: number } | null)?.id
  const lists = await Promise.all(
    ['pages', 'posts', ...liveContent(site, plugins).map((c) => c.slug)].map(async (slug) => {
      const res = await payload.find({ collection: slug as never, pagination: false, depth: 0, where: { _status: { equals: 'published' } }, select: { slug: true, updatedAt: true, seo: true } as never })
      return (res.docs as unknown as Doc[])
        .filter((d) => d.slug && !(d.seo as { noindex?: boolean } | undefined)?.noindex && !(slug === 'pages' && d.id === homeId))
        .map((d) => ({ url: abs(encodeURI(pathOf(slug, String(d.slug), site))), lastModified: d.updatedAt }))
    }),
  )
  return [{ url: abs('/') }, ...lists.flat()]
}
