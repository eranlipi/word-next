import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'text', label: { en: 'Text', he: 'טקסט' }, icon: '¶', category: { en: 'Content', he: 'תוכן' },
  fields: [{ name: 'content', label: { en: 'Text', he: 'טקסט' }, type: 'json' }],
})
