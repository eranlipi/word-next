import { Media } from '@word-next/core/render'
import { getContext, getMenu } from '@word-next/core/site'
import React from 'react'
import { strings } from '../strings'
import { MenuList } from './Menu'

export async function Header() {
  const { settings, appearance } = await getContext()
  const links = await getMenu('header')
  const name = String(settings.siteName ?? '')
  return (
    <header className="site-header">
      <div className="wrap">
        <a className="brand" href="/">{appearance.logo ? <Media media={{ ...(appearance.logo as { id: number }), alt: name }} sizes="200px" priority /> : name}</a>
        {links.length > 0 && (
          <>
            <nav className="menu" aria-label={strings.mainMenu}><MenuList links={links} /></nav>
            <details className="menu-mobile"><summary>{strings.menu}</summary><nav aria-label={strings.mainMenu}><MenuList links={links} /></nav></details>
          </>
        )}
      </div>
    </header>
  )
}
