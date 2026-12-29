import '@/theme/theme.css'
import '@word-next/core/canvas.css'
import { appearanceCSS, canvasProps } from '@word-next/core/site'
import React from 'react'
import { loaders } from '@/blocks/registry.loaders'

export const metadata = { robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'

/** The page shown inside the block editor. It uses the site's own styles, so editing looks like the site. */
export default async function CanvasLayout({ children }: { children: React.ReactNode }) {
  const { appearance, lang, dir } = await canvasProps(loaders)
  return (
    <html lang={lang} dir={dir}>
      <head><style>{appearanceCSS(appearance)}</style></head>
      <body>{children}</body>
    </html>
  )
}
