import fs from 'node:fs'
import path from 'node:path'
import { sync } from './sync.mjs'

const pascal = (s) => s.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase())

// New files get their labels in the site's own language.
const TEXTS = {
  en: { category: 'Content', title: 'Title', text: 'Text', excerpt: 'Excerpt', image: 'Main image', describe: 'What the plugin does, in one sentence.', published: 'Published', shown: 'the name editors see', one: 'the name of one', many: 'the name of several' },
  he: { category: '${t.category}', title: 'כותרת', text: 'טקסט', excerpt: 'תקציר', image: 'תמונה ראשית', describe: 'מה התוסף עושה, במשפט אחד.', published: 'פורסם', shown: 'השם שהעורך רואה, בעברית', one: 'בעברית, ביחיד', many: 'בעברית, ברבים' },
}
const textsFor = (root) => {
  const file = path.join(root, 'site.locale.ts')
  const lang = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').match(/lang\b[^=]*= '(\w+)'/)?.[1] : undefined
  return TEXTS[lang] ?? TEXTS.en
}

const block = (name, t) => ({
  'fields.ts': `import { defineBlock } from '@word-next/core'

export default defineBlock({
  slug: '${name}',
  label: '${name}', // ${t.shown}
  icon: '▦',
  category: '${t.category}',
  fields: [
    { name: 'title', label: '${t.title}', type: 'text', required: true, defaultValue: '${t.title}' },
    { name: 'text', label: '${t.text}', type: 'textarea' },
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

const content = (name, t) => `import { defineContent } from '@word-next/core'

export default defineContent({
  slug: '${name}',
  singular: '${name}', // ${t.one}
  plural: '${name}', // ${t.many}
  path: '${name}',
  fields: [
    { name: 'excerpt', label: '${t.excerpt}', type: 'textarea' },
    { name: 'image', label: '${t.image}', type: 'upload', relationTo: 'media' as never },
  ],
})
`

const pluginFile = (name, t) => `import { definePlugin } from '@word-next/core'

export default definePlugin({
  slug: '${name}',
  label: '${name}', // ${t.shown}
  description: '${t.describe}',
  version: '0.1.0',
  defaultEnabled: false,
  on: {
    'content.published': ({ doc, req }) => {
      req.payload.logger.info(\`${t.published}: \${doc.title}\`)
    },
  },
})
`

const RESERVED = { block: ['registry'], content: ['registry', 'posts', 'pages', 'media', 'users', 'menus', 'categories', 'admin', 'api', 'preview', 'editor-canvas', 'blog'], plugin: ['registry', 'state', 'installed'] }

export async function add([kind, name], root = process.cwd()) {
  if (!RESERVED[kind] || !name) throw new Error('Usage: wn add block|content|plugin <name>')
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) throw new Error(`"${name}" is not a valid name. Use lowercase English with dashes, like "price-table".`)
  if (RESERVED[kind].includes(name)) throw new Error(`"${name}" is already used by the system.`)
  const target = path.join(root, kind === 'block' ? `blocks/${name}` : kind === 'content' ? `content/${name}.ts` : `plugins/${name}`)
  if (fs.existsSync(target)) throw new Error(`${path.relative(root, target)} already exists.`)

  const t = textsFor(root)
  if (kind === 'content') fs.writeFileSync(target, content(name, t))
  else {
    fs.mkdirSync(target, { recursive: true })
    for (const [file, body] of Object.entries(kind === 'block' ? block(name, t) : { 'index.ts': pluginFile(name, t) })) fs.writeFileSync(path.join(target, file), body)
  }
  console.log(`✔ Created ${path.relative(root, target)}`)
  sync(root)
  if (kind === 'block') console.log('\nNext: edit the fields and the component. No database change is needed for blocks.')
  if (kind === 'content') console.log('\nNext: set the names and fields, then:\n  npm run db:change -- add-' + name + '\n  npm run db:migrate')
  if (kind === 'plugin') console.log('\nNext: edit the plugin. If it has collections, content types or settings, run npm run db:change and npm run db:migrate.')
}
