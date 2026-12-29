import 'server-only'
import React from 'react'
import type { BlockLoader } from '../define'
import { deepTokens } from '../lib/tokens'
import { getContext } from './queries'

export type BlockComponent = React.ComponentType<Record<string, unknown> & { data?: unknown }>
export type Registry = { components: Record<string, BlockComponent>; loaders: Record<string, BlockLoader> }

export const blockModule = (site: { blocks: { slug: string; custom?: Record<string, unknown> }[] }, slug: string) =>
  (site.blocks.find((b) => b.slug === slug)?.custom?.wn as { module?: string } | undefined)?.module

/** Renders a page's blocks in the order the editor chose. */
export async function RenderBlocks({ blocks, registry }: { blocks: unknown; registry: Registry }) {
  const { payload, site, modules, values } = await getContext()
  const list = (Array.isArray(blocks) ? blocks : []) as (Record<string, unknown> & { blockType: string; id?: string })[]
  const rendered = await Promise.all(
    list.map(async (raw, i) => {
      const Component = registry.components[raw.blockType]
      const owner = blockModule(site, raw.blockType)
      if (!Component || (owner && !modules[owner])) return null
      const block = deepTokens(raw, values)
      const loader = registry.loaders[raw.blockType]
      const data = loader ? await loader({ block, payload, site }) : undefined
      return <Component key={raw.id ?? i} {...block} data={data} />
    }),
  )
  return <>{rendered}</>
}
