import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'image', label: 'תמונה', icon: '▣', category: 'תוכן',
  fields: [
    { name: 'image', label: 'תמונה', type: 'upload', relationTo: 'media' as never, required: true },
    { name: 'caption', label: 'כיתוב', type: 'text' },
    { name: 'width', label: 'רוחב', type: 'select', required: true, defaultValue: 'text', options: [{ label: 'כמו הטקסט', value: 'text' }, { label: 'רחב', value: 'wide' }] },
  ],
})
