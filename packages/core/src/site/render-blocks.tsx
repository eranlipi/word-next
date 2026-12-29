import 'server-only'
import React from 'react'
import type { BlockLoader } from '../define'
import { deepTokens } from '../lib/tokens'
import { getContext, type Archive, type Doc } from './queries'

export type BlockComponent = React.ComponentType<Record<string, unknown> & { data?: unknown }>
/** A plugin's pages for one content type: one item, and the list. */
export type ContentPages = { Item?: React.ComponentType<{ doc: Doc; collection: string; path: string; children?: React.ReactNode }>; Archive?: React.ComponentType<{ archive: Archive }> }
export type Registry = { components: Record<string, BlockComponent>; loaders: Record<string, BlockLoader> }

export const blockPlugin = (site: { blocks: { slug: string; custom?: Record<string, unknown> }[] }, slug: string) =>
  (site.blocks.find((b) => b.slug === slug)?.custom?.wn as { plugin?: string } | undefined)?.plugin

/** Renders a page's blocks in the order the editor chose. */
export async function RenderBlocks({ blocks, registry }: { blocks: unknown; registry: Registry }) {
  const { payload, site, plugins, values } = await getContext()
  const list = (Array.isArray(blocks) ? blocks : []) as (Record<string, unknown> & { blockType: string; id?: string })[]
  const rendered = await Promise.all(
    list.map(async (raw, i) => {
      const Component = registry.components[raw.blockType]
      const owner = blockPlugin(site, raw.blockType)
      if (!Component || (owner && !plugins[owner])) return null
      const block = deepTokens(raw, values)
      const loader = registry.loaders[raw.blockType]
      let data: unknown
      try {
        data = loader ? await loader({ block, payload, site }) : undefined
      } catch (err) {
        if (!owner) throw err
        // A plugin that fails loses its own block, not the whole page.
        payload.logger.error({ err, msg: `Plugin "${owner}" failed in the block "${raw.blockType}"` })
        return null
      }
      return <Component key={raw.id ?? i} {...block} data={data} />
    }),
  )
  return <>{rendered}</>
}

/** What plugins add at the end of every page. A plugin that fails is logged and left out. */
export async function PluginEnds({ ends }: { ends: Record<string, React.ComponentType> }) {
  const { payload } = await getContext()
  return <>{await Promise.all(Object.entries(ends).map(async ([plugin, End]) => {
    // Browser components cannot be called on the server; React renders those itself.
    if ((End as { $$typeof?: symbol }).$$typeof === Symbol.for('react.client.reference')) return <End key={plugin} />
    try {
      return <React.Fragment key={plugin}>{await (End as () => React.ReactNode | Promise<React.ReactNode>)()}</React.Fragment>
    } catch (err) {
      payload.logger.error({ err, msg: `Plugin "${plugin}" failed at the end of the page` })
      return null
    }
  }))}</>
}
