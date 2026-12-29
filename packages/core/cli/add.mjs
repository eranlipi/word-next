import fs from 'node:fs'
import path from 'node:path'
import { sync } from './sync.mjs'

const pascal = (s) => s.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())

const block = (name) => ({
  'fields.ts': `import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: '${name}',
  label: '${name}', // השם שהעורך רואה, בעברית
  icon: '▦',
  category: 'תוכן',
  fields: [
    { name: 'title', label: 'כותרת', type: 'text', required: true, defaultValue: 'כותרת' },
    { name: 'text', label: 'טקסט', type: 'textarea' },
  ],
})
`,
  'index.tsx': `import { editable } from '@word-next/core/render'

export default function ${pascal(name)}({ title, text }: { title?: string; text?: string }) {
  return (
    <section className="section narrow">
      <h2 {...editable('title')}>{title}</h2>
      <p {...editable('text')}>{text}</p>
    </section>
  )
}
`,
})

const content = (name) => `import { defineContent } from '@word-next/core'

export default defineContent({
  slug: '${name}',
  singular: '${name}', // בעברית, ביחיד
  plural: '${name}', // בעברית, ברבים
  path: '${name}',
  fields: [
    { name: 'excerpt', label: 'תקציר', type: 'textarea' },
    { name: 'image', label: 'תמונה ראשית', type: 'upload', relationTo: 'media' as never },
  ],
})
`

const moduleFile = (name) => `import { defineModule } from '@word-next/core'

export default defineModule({
  slug: '${name}',
  label: '${name}', // בעברית
  description: 'מה המודול עושה, במשפט אחד.',
  version: '0.1.0',
  defaultEnabled: false,
  on: {
    'content.published': ({ doc, req }) => {
      req.payload.logger.info(\`פורסם: \${doc.title}\`)
    },
  },
})
`

const RESERVED = { block: ['registry'], content: ['registry', 'posts', 'pages', 'media', 'users', 'menus', 'categories', 'admin', 'api', 'preview', 'editor-canvas', 'blog'], module: ['registry', 'state'] }

export async function add([kind, name], root = process.cwd()) {
  if (!RESERVED[kind] || !name) throw new Error('Usage: wn add block|content|module <name>')
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) throw new Error(`"${name}" is not a valid name. Use lowercase English with dashes, like "price-table".`)
  if (RESERVED[kind].includes(name)) throw new Error(`"${name}" is already used by the system.`)
  const target = path.join(root, kind === 'block' ? `blocks/${name}` : kind === 'content' ? `content/${name}.ts` : `modules/${name}`)
  if (fs.existsSync(target)) throw new Error(`${path.relative(root, target)} already exists.`)

  if (kind === 'content') fs.writeFileSync(target, content(name))
  else {
    fs.mkdirSync(target, { recursive: true })
    for (const [file, body] of Object.entries(kind === 'block' ? block(name) : { 'index.ts': moduleFile(name) })) fs.writeFileSync(path.join(target, file), body)
  }
  console.log(`✔ Created ${path.relative(root, target)}`)
  sync(root)
  if (kind === 'block') console.log('\nNext: edit the fields and the component. No database change is needed for blocks.')
  if (kind === 'content') console.log('\nNext: set the Hebrew names and fields, then:\n  npm run db:change -- add-' + name + '\n  npm run db:migrate')
  if (kind === 'module') console.log('\nNext: edit the module. If it has collections or settings, run npm run db:change and npm run db:migrate.')
}
