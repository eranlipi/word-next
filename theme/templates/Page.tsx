import { RenderBlocks, type Doc } from '@word-next/core/site'
import React from 'react'
import { registry } from '@/blocks/registry'

/** A page. If it does not open with a hero, its title is shown at the top. */
export function Page({ doc }: { doc: Doc }) {
  const hasHero = doc.layout?.[0]?.blockType === 'hero'
  return (
    <article>
      {!hasHero && <header className="narrow post-head"><h1>{doc.title}</h1></header>}
      <RenderBlocks blocks={doc.layout} registry={registry} />
    </article>
  )
}
