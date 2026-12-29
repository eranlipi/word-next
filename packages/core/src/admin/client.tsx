'use client'
import { useAuth, useConfig, useTranslation } from '@payloadcms/ui'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { isRTL, LANGUAGES, type Lang } from '../lib/words'
import { useWords } from './useWords'

export type MenuEntry = { icon: string; label: string; href: string; separated?: boolean; children?: { label: string; href: string }[] }

const ICONS: Record<string, string> = {
  dashboard: 'M4 13a8 8 0 1 1 16 0M12 13l4-5M4 17h16',
  pin: 'M9 4h6l-1 6 4 3H6l4-3-1-6zM12 13v7',
  media: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',
  page: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6',
  stack: 'M4 8l8-4 8 4-8 4zM4 12l8 4 8-4M4 16l8 4 8-4',
  inbox: 'M4 5h16v14H4zM4 14h5l1 2h4l1-2h5',
  brush: 'M14 4l6 6-8 8H6v-6zM11 7l6 6',
  plug: 'M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0zM12 18v3',
  users: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M18 14a6 6 0 0 1 3 6',
  gear: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1',
}

const Glyph = ({ name }: { name: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name] ?? ICONS.stack} /></svg>
)

export function SideMenu({ entries }: { entries: MenuEntry[] }) {
  const _ = useWords()
  const pathname = usePathname()
  const [folded, setFolded] = useState(false)
  const [open, setOpen] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => { setReady(true); setFolded(window.localStorage.getItem('wn-menu') === 'folded') }, [])
  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => { document.documentElement.dataset.wnMenu = folded ? 'folded' : 'full' }, [folded])

  const matches = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(`${href}/`))
  const isActive = (e: MenuEntry) => matches(e.href) || Boolean(e.children?.some((c) => matches(c.href)))
  // "All posts" and "New post" both match /posts/create, so the longest match wins.
  const currentChild = (e: MenuEntry) => e.children?.filter((c) => matches(c.href)).sort((a, b) => b.href.length - a.href.length)[0]?.href

  return (
    <>
      {/* On phones the button sits in the top bar, outside the frame this menu lives in. */}
      {ready && createPortal(<button type="button" className="wn-burger" aria-expanded={open} aria-controls="wn-side" onClick={() => setOpen(!open)}>☰ {_('Menu')}</button>, document.body)}
      <nav id="wn-side" className="wn-side" data-open={open || undefined} aria-label={_('Site management')}>
        <ul>
          {entries.map((e) => {
            const active = isActive(e)
            return (
              <li key={e.href} data-active={active || undefined} data-separated={e.separated || undefined}>
                <Link href={e.href} aria-current={active ? 'page' : undefined} title={folded ? e.label : undefined}><Glyph name={e.icon} /><span>{e.label}</span></Link>
                {e.children && e.children.length > 1 && (
                  <ul className="wn-sub">
                    {e.children.map((c) => <li key={c.href}><Link href={c.href} data-current={currentChild(e) === c.href || undefined}>{c.label}</Link></li>)}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
        <button type="button" className="wn-fold" onClick={() => { const next = !folded; setFolded(next); window.localStorage.setItem('wn-menu', next ? 'folded' : 'full') }}>
          <span aria-hidden="true">{folded === isRTL(_.lang) ? '◂' : '▸'}</span><span>{folded ? _('Expand menu') : _('Collapse menu')}</span>
        </button>
      </nav>
    </>
  )
}

/** Switches the admin's language for this person only. The site itself does not change. */
export function LanguageLinks() {
  const { i18n, switchLanguage } = useTranslation()
  return Object.entries(LANGUAGES).filter(([code]) => code !== i18n.language).map(([code, name]) => (
    <button key={code} type="button" lang={code} onClick={async () => { await switchLanguage?.(code as Lang); window.location.reload() }}>{name}</button>
  ))
}

export function LogoutLink() {
  const _ = useWords()
  const { logOut } = useAuth()
  const { config } = useConfig()
  return <button type="button" onClick={async () => { await logOut(); window.location.assign(`${config.routes.admin}/login`) }}>{_('Log out')}</button>
}
