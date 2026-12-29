import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'gallery', label: { en: 'Gallery', he: 'גלריה' }, icon: '▤', category: { en: 'Content', he: 'תוכן' },
  fields: [
    { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text' },
    { name: 'images', label: { en: 'Images', he: 'תמונות' }, type: 'array', fields: [{ name: 'image', label: { en: 'Image', he: 'תמונה' }, type: 'upload', relationTo: 'media' as never }, { name: 'caption', label: { en: 'Caption', he: 'כיתוב' }, type: 'text' }] },
  ],
})
