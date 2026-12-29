import type { SiteDefinition } from '../define'

export const pathOf = (collection: string, slug: string, site: SiteDefinition): string => {
  if (collection === 'pages') return `/${slug}`
  if (collection === 'posts') return `/${site.blogPath}/${slug}`
  if (collection === 'categories') return `/${site.blogPath}/category/${slug}`
  const type = site.content?.find((c) => c.slug === collection)
  return type ? `/${type.path}/${slug}` : '/'
}
