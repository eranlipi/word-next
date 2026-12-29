import '@/theme/theme.css'
import { appearanceCSS, getContext } from '@word-next/core/site'
import React from 'react'
import { SiteEnds } from '@/modules/registry.site'
import { Footer } from '@/theme/parts/Footer'
import { Header } from '@/theme/parts/Header'
import { PreviewBar } from '@/theme/parts/PreviewBar'
import { strings } from '@/theme/strings'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { site, appearance, preview } = await getContext()
  return (
    <html lang={site.lang} dir={site.dir}>
      <head><style>{appearanceCSS(appearance)}</style></head>
      <body>
        <a className="skip" href="#content">{strings.skip}</a>
        {preview && <PreviewBar />}
        <Header />
        <main id="content">{children}</main>
        <Footer />
        {SiteEnds.map((End, i) => <End key={i} />)}
      </body>
    </html>
  )
}
