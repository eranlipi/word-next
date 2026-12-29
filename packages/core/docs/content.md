# Content types

Posts and pages are built in. Add a type for anything else with its own address and list, such as projects, recipes or team members.

```bash
npx wn add content projects
```

Edit `content/projects.ts`:

```ts
import { defineContent } from '@word-next/core'

export default defineContent({
  slug: 'projects',
  singular: 'פרויקט',
  plural: 'פרויקטים',
  path: 'projects',   // gives /projects and /projects/<slug>
  fields: [
    { name: 'excerpt', label: 'תקציר', type: 'textarea' },
    { name: 'image', label: 'תמונה ראשית', type: 'upload', relationTo: 'media' as never },
    { name: 'year', label: 'שנה', type: 'number' },
  ],
})
```

Then create its table:

```bash
npm run db:change -- add-projects
npm run db:migrate
npm run generate
```

It now has a place in the side menu, a list, the block editor, drafts, versions, trash, SEO fields and a spot in the sitemap.
`excerpt` and `image` are shown on cards. Show other fields by editing `theme/templates/Post.tsx`, where `collection` tells you which type it is.
