import { resolveRoute, routeMetadata } from '@word-next/core/site'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Archive } from '@/theme/templates/Archive'
import { Page } from '@/theme/templates/Page'
import { Post } from '@/theme/templates/Post'

type Args = { params: Promise<{ slug?: string[] }> }

// Pages are built on their first visit, then served from cache until something is published.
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
  if (route.kind === 'archive') return <Archive archive={route.archive} home={route.home} />
  if (route.kind === 'post') return <Post doc={route.doc} collection={route.collection} path={route.path} />
  return <Page doc={route.doc} />
}
