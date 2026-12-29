import type { DocumentViewServerProps } from 'payload'
import React from 'react'
import { isEditor } from '../access'
import type { BlockData } from '../lib/editor-types'
import { getModuleState } from '../lib/modules'
import { getSite } from '../lib/registry'
import { blockSchemas, toSchema } from '../lib/schema'
import { say } from '../lib/words'
import { pathOf } from '../site/paths'
import { BlockEditor } from './BlockEditor'

/** The block editor screen. Reads the latest draft and hands plain data to the client. */
export async function EditorView(props: DocumentViewServerProps) {
  const { initPageResult, payload } = props
  const { req, collectionConfig } = initPageResult
  const site = getSite()
  const lang = req.i18n.language
  const config = collectionConfig!
  const id = props.doc?.id as number | string | undefined
  const base = { collection: config.slug as never, user: req.user, overrideAccess: false } as const
  const doc = id
    ? ((await payload.findByID({ ...base, id, draft: true, depth: 1, trash: true })) as unknown as Record<string, unknown>)
    : null
  const live = id ? ((await payload.findByID({ ...base, id, depth: 0, trash: true, disableErrors: true })) as unknown as { _status?: string; author?: unknown; slug?: string } | null) : null
  const published = live?._status === 'published'
  const editor = isEditor(req)
  const authorId = (doc?.author as { id?: unknown } | null)?.id ?? doc?.author
  const canEdit = !doc?.deletedAt && (editor || !id || (authorId === req.user?.id && !published))
  const { layout, ...rest } = doc ?? {}
  const hidden = ['title', 'layout', 'deletedAt', '_status', ...(editor ? [] : ['author'])]

  return (
    <BlockEditor
      key={String(id ?? 'new')}
      collection={config.slug}
      labels={{ singular: say(config.labels?.singular, lang), plural: say(config.labels?.plural, lang) }}
      id={id ?? null}
      doc={JSON.parse(JSON.stringify(rest))}
      layout={JSON.parse(JSON.stringify(layout ?? [])) as BlockData[]}
      fields={toSchema(config.fields, lang).filter((f) => !hidden.includes(f.name!))}
      blocks={blockSchemas(site.blocks, await getModuleState(payload), lang)}
      allLabels={Object.fromEntries(blockSchemas(site.blocks, Object.fromEntries((site.modules ?? []).map((m) => [m.slug, true])), lang).map((b) => [b.slug, b.label]))}
      published={published}
      liveURL={published && live?.slug ? pathOf(config.slug, live.slug, site) : null}
      pathPrefix={pathOf(config.slug, '', site)}
      timeZone={site.timeZone}
      canEdit={canEdit}
      canPublish={editor}
    />
  )
}
