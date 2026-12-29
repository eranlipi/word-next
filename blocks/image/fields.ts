import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'image', label: { en: 'Image', he: 'תמונה' }, icon: '▣', category: { en: 'Content', he: 'תוכן' },
  fields: [
    { name: 'image', label: { en: 'Image', he: 'תמונה' }, type: 'upload', relationTo: 'media' as never, required: true },
    { name: 'caption', label: { en: 'Caption', he: 'כיתוב' }, type: 'text' },
    { name: 'width', label: { en: 'Width', he: 'רוחב' }, type: 'select', required: true, defaultValue: 'text', options: [{ label: { en: 'Same as the text', he: 'כמו הטקסט' }, value: 'text' }, { label: { en: 'Wide', he: 'רחב' }, value: 'wide' }] },
  ],
})
