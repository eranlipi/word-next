import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'latest-posts', label: { en: 'Latest posts', he: 'פוסטים אחרונים' }, icon: '◷', category: { en: 'Content', he: 'תוכן' },
  fields: [
    { name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', defaultValue: { en: 'From the blog', he: 'מהבלוג' } },
    { name: 'count', label: { en: 'How many posts', he: 'כמה פוסטים' }, type: 'number', min: 1, max: 12, defaultValue: 3, required: true },
    { name: 'category', label: { en: 'Only from category', he: 'רק מקטגוריה' }, type: 'relationship', relationTo: 'categories' as never },
  ],
})
