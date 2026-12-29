import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'text', label: 'טקסט', icon: '¶', category: 'תוכן',
  fields: [{ name: 'content', label: 'טקסט', type: 'json' }],
})
