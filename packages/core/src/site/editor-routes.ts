import 'server-only'
import config from '@payload-config'
import { draftMode, headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { getPayload } from 'payload'
import type { BlockLoader } from '../define'
import { getSite } from '../lib/registry'
import { deepTokens, toSharedValues } from '../lib/tokens'
import { words } from '../lib/words'
import { getContext } from './queries'

async function requireUser() {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  return { payload, user }
}

/** GET /preview?path=/about shows drafts to signed-in users. ?exit=1 goes back to the live site. */
export async function previewHandler(request: Request) {
  const params = new URL(request.url).searchParams
  const path = params.get('path') ?? '/'
  // Same-site paths only, so the link cannot be used to send someone elsewhere.
  const safe = /^\/(?![\/\\])/.test(path) ? path : '/'
  const draft = await draftMode()
  if (params.get('exit')) {
    draft.disable()
    redirect(encodeURI(safe))
  }
  const { user } = await requireUser()
  if (!user) return new Response(words(getSite().lang)('Sign in to the admin to see drafts'), { status: 401 })
  draft.enable()
  redirect(encodeURI(safe))
}

/** POST { block } returns the data a block loads by itself, for the editor's canvas. */
export const blockDataHandler = (loaders: Record<string, BlockLoader>) => async (request: Request) => {
  const { payload, user } = await requireUser()
  if (!user) return Response.json({ error: 'unauthorized' }, { status: 401 })
  const body = (await request.json().catch(() => null)) as { block?: Record<string, unknown> } | null
  const loader = loaders[String(body?.block?.blockType)]
  if (!body?.block || !loader) return Response.json({ data: null })
  const settings = (await payload.findGlobal({ slug: 'settings' as never })) as { values?: unknown }
  return Response.json({ data: await loader({ block: deepTokens(body.block, toSharedValues(settings.values)), payload, site: getSite() }) })
}

/** Props for the canvas page. Visitors get a 404. */
export async function canvasProps(loaders: Record<string, BlockLoader>) {
  const { user } = await requireUser()
  if (!user) notFound()
  const { values, appearance, site } = await getContext()
  return { values, appearance, lang: site.lang, dir: site.dir, loaderBlocks: Object.keys(loaders) }
}
