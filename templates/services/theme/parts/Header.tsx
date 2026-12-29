import { Media } from '@word-next/core/render'
import { getContext, getMenu } from '@word-next/core/site'
import React from 'react'
import { strings } from '../strings'
import { MenuList } from './Menu'

/** The number from Settings is always one tap away: in the header on wide screens, at the bottom of the screen on phones. */
export async function Header() {
  const { settings, appearance } = await getContext()
  const links = await getMenu('header')
  const name = String(settings.siteName ?? '')
  const phone = String(settings.phone ?? '')
  const tel = `tel:${phone.replace(/[^\d+]/g, '')}`
  return (
    <>
      <header className="site-header">
        <div className="wrap">
          <a className="brand" href="/">{appearance.logo ? <Media media={{ ...(appearance.logo as { id: number }), alt: name }} sizes="200px" priority /> : name}</a>
          <div className="head-end">
            {links.length > 0 && (
              <>
                <nav className="menu" aria-label={strings.mainMenu}><MenuList links={links} /></nav>
                <details className="menu-mobile"><summary>{strings.menu}</summary><nav aria-label={strings.mainMenu}><MenuList links={links} /></nav></details>
              </>
            )}
            {phone && <a className="call-small" href={tel} dir="ltr">{phone}</a>}
          </div>
        </div>
      </header>
      {phone && <a className="call-bar" href={tel}>{strings.call} <span dir="ltr">{phone}</span></a>}
    </>
  )
}
