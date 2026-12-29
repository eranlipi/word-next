import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'gallery', label: 'גלריה', icon: '▤', category: 'תוכן',
  fields: [
    { name: 'title', label: 'כותרת', type: 'text' },
    { name: 'images', label: 'תמונות', type: 'array', fields: [{ name: 'image', label: 'תמונה', type: 'upload', relationTo: 'media' as never }, { name: 'caption', label: 'כיתוב', type: 'text' }] },
  ],
})
