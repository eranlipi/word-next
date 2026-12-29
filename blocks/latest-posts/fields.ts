import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'latest-posts', label: 'פוסטים אחרונים', icon: '◷', category: 'תוכן',
  fields: [
    { name: 'title', label: 'כותרת', type: 'text', defaultValue: 'מהבלוג' },
    { name: 'count', label: 'כמה פוסטים', type: 'number', min: 1, max: 12, defaultValue: 3, required: true },
    { name: 'category', label: 'רק מקטגוריה', type: 'relationship', relationTo: 'categories' as never },
  ],
})
