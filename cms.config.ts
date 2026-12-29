import { defineSite } from '@word-next/core'
import { blocks } from './blocks/registry.fields'
import { content } from './content/registry'
import { modules } from './modules/registry'

export default defineSite({
  name: 'word-next',
  lang: 'he',
  dir: 'rtl',
  blogPath: 'blog',
  blocks,
  content,
  modules,
})
