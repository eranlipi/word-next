import { RenderBlocks, resolveRoute, routeMetadata } from '@word-next/core/site'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { registry } from '@/blocks/registry'
import { pages } from '@/plugins/registry.pages'
import { Archive } from '@/theme/templates/Archive'
import { Page } from '@/theme/templates/Page'
import { Post } from '@/theme/templates/Post'

type Args = { params: Promise<{ slug?: string[] }> }

// Pages are built on their first visit, then served from cache until something is published.
// Once an hour they are also refreshed in the background, for content that depends on the date.
export const revalidate = 3600
export const generateStaticParams = () => []

const pathFrom = async (params: Args['params']) => {
  const { slug = [] } = await params
  try {
    return slug.map((s) => decodeURIComponent(s).normalize('NFC')).join('/')
  } catch {
    return notFound()
  }
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const path = await pathFrom(params)
  return routeMetadata(await resolveRoute(path), `/${path}`)
}

export default async function SitePage({ params }: Args) {
  const route = await resolveRoute(await pathFrom(params))
  if (!route) notFound()
  // A plugin may bring its own design for its content type.
  const own = route.kind === 'page' ? undefined : pages[route.kind === 'post' ? route.collection : route.archive.collection]
  if (route.kind === 'archive' && own?.Archive) return <own.Archive archive={route.archive} />
  if (route.kind === 'post' && own?.Item) {
    return <own.Item doc={route.doc} collection={route.collection} path={route.path}><RenderBlocks blocks={route.doc.layout} registry={registry} /></own.Item>
  }
  if (route.kind === 'archive') return <Archive archive={route.archive} home={route.home} />
  if (route.kind === 'post') return <Post doc={route.doc} collection={route.collection} path={route.path} />
  return <Page doc={route.doc} />
}
