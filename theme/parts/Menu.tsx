import type { MenuLink } from '@word-next/core/site'
import { safeHref } from '@word-next/core/render'
import React from 'react'

export const MenuList = ({ links }: { links: MenuLink[] }) => (
  <ul>
    {links.map((l, i) => (
      <li key={i}>
        <a href={safeHref(l.href)} {...(l.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{l.label}</a>
        {l.children.length > 0 && <MenuList links={l.children} />}
      </li>
    ))}
  </ul>
)
