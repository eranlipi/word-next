import { safeHref } from '@word-next/core/render'
import { getContext, getMenu } from '@word-next/core/site'
import React from 'react'
import { strings } from '../strings'
import { MenuList } from './Menu'

export async function Footer() {
  const { settings, appearance } = await getContext()
  const links = await getMenu('footer')
  const s = settings as { siteName?: string; phone?: string; email?: string; address?: string; social?: { label: string; url: string }[] }
  return (
    <footer className="site-footer">
      <div className="wrap">
        <strong>{s.siteName}</strong>
        {links.length > 0 && <nav className="menu" style={{ display: 'block' }} aria-label={strings.footerMenu}><MenuList links={links} /></nav>}
        {(s.phone || s.email || s.address || Boolean(s.social?.length)) && (
          <ul className="contact">
            {s.phone && <li><a href={`tel:${s.phone.replace(/[^\d+]/g, '')}`} dir="ltr">{s.phone}</a></li>}
            {s.email && <li><a href={`mailto:${s.email}`} dir="ltr">{s.email}</a></li>}
            {s.address && <li>{s.address}</li>}
            {s.social?.map((x) => <li key={x.url}><a href={safeHref(x.url)} target="_blank" rel="noopener noreferrer">{x.label}</a></li>)}
          </ul>
        )}
        {Boolean(appearance.footerText) && <p className="meta">{String(appearance.footerText)}</p>}
      </div>
    </footer>
  )
}
