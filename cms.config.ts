import { defineSite } from '@word-next/core'
import { blocks } from './blocks/registry.fields'
import { content } from './content/registry'
import { plugins } from './plugins/registry'
import { lang, timeZone } from './site.locale'

export default defineSite({
  name: 'word-next',
  lang,
  timeZone,
  blogPath: 'blog',
  blocks,
  content,
  plugins,
})
