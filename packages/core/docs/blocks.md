# Blocks

A block is one section of a page. The editor adds it from the list, clicks its text to change it, and sets the rest in the side panel.

```bash
npx wn add block price-table
```

This creates `blocks/price-table/` and connects it. Blocks are stored as JSON, so **no migration is needed**.

## fields.ts: what the editor can change

```ts
import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: 'price-table',
  label: 'Price list',      // shown in the block list
  icon: '₪',
  category: 'Content',      // any heading you like
  fields: [
    { name: 'title', label: 'Title', type: 'text', required: true, defaultValue: 'Prices' },
    {
      name: 'rows', label: 'Rows', type: 'array',
      fields: [
        { name: 'name', label: 'Service', type: 'text', required: true },
        { name: 'price', label: 'Price', type: 'text', required: true },
      ],
    },
  ],
})
```

The editor's side panel supports: `text`, `email`, `textarea`, `number`, `date`, `checkbox`, `select`, `radio`, `upload`, `relationship`, `group`, `array`, and `json` for rich text.
An `upload` field picks an image. Add `custom: { media: 'video' }` to pick a video (MP4) instead.
Give every field a `label`. Give text fields a `defaultValue`, so a new block does not look empty.

### Languages

The admin comes in English and Hebrew. A site's own labels can be plain text in the language its editors use. To cover both, write one per language:

```ts
{ name: 'title', label: { en: 'Title', he: 'כותרת' }, type: 'text', defaultValue: { en: 'Prices', he: 'מחירון' } }
```

A label follows the language each person picked for the admin. A default value follows the language of the site, set in `site.locale.ts`.

## index.tsx: how it looks

```tsx
import { editable } from '@word-next/core/render'

type Row = { id?: string; name?: string; price?: string }

export default function PriceTable({ title, rows }: { title?: string; rows?: Row[] }) {
  return (
    <section className="section narrow">
      <h2 {...editable('title')}>{title}</h2>
      <dl>
        {rows?.map((r, i) => (
          <div key={r.id ?? i}>
            <dt {...editable(`rows.${i}.name`)}>{r.name}</dt>
            <dd {...editable(`rows.${i}.price`)}>{r.price}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
```

- **`{...editable('field')}`** makes the text editable in place. Put it on the element whose only child is that text.
- **`<RichText field="content" value={content} />`** shows a `json` field and opens the rich-text toolbar when clicked.
- **`<Media media={image} sizes="..." />`** shows an image with its smaller sizes and alt text.
- **`safeHref(link)`** goes on every link that comes from a field.

The same component runs on the public page and inside the editor, so it must be a **plain component**: not `async`, and with no database access. Every value may be missing while someone is editing; handle that.

Styles go in a `.css` file next to the block. Use the theme's variables, not fixed colors: see `theme.md`.

## data.ts: blocks that load content

For a block that shows other content, such as the latest posts, add `data.ts`. Its result arrives as the `data` prop, on the page and in the editor.

```ts
import type { BlockLoader } from '@word-next/core'

const load: BlockLoader = async ({ block, payload }) => {
  const { docs } = await payload.find({ collection: 'posts' as never, limit: 3, where: { _status: { equals: 'published' } } })
  return docs.map((d: any) => ({ id: d.id, title: d.title, slug: d.slug }))
}
export default load
```

This code has full access to the database. **Always ask for published content only, and return only the fields you show.**

## Shared values

Text such as `{{base price}}` is replaced by the value from Settings before your component receives it. There is nothing to do in the block.
