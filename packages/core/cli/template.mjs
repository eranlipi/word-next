import fs from 'node:fs'
import path from 'node:path'
import { findHardcoded } from './check.mjs'
import { readTemplate } from './template-rules.mjs'

/** wn template check <folder> */
export function checkTemplate(dir, log = console.log) {
  const { info, files, problems } = readTemplate(dir)
  for (const file of files.filter((f) => f.endsWith('.tsx'))) {
    for (const p of findHardcoded(fs.readFileSync(path.join(dir, file), 'utf8'), file)) problems.push(`${file}:${p.line} text in the code: "${p.text}"`)
  }
  for (const p of problems) log(`  ${p}`)
  log(problems.length ? `\n✖ ${problems.length} things to fix` : `✔ ${info.name} is a valid template (${files.length} files)`)
  return problems.length === 0
}

// What every site already has. Anything else a site uses, such as a font, goes with its template.
const OWN = /^(@word-next\/|@payloadcms\/|@tiptap\/|@fontsource-variable\/(assistant|heebo|rubik)$|(payload|next|react|react-dom|graphql|sharp)$)/

/** wn template export <folder>: turns the design of this site into a template others can start from. */
export function exportTemplate(root, target) {
  if (!target) throw new Error('Usage: wn template export <new folder>')
  const dir = path.resolve(root, target)
  const inside = path.relative(root, dir)
  if (!inside || (!inside.startsWith('..') && !path.isAbsolute(inside))) throw new Error('Choose a folder outside this site, such as ../my-template')
  if (fs.existsSync(dir) && fs.readdirSync(dir).length) throw new Error(`${dir} is not empty.`)
  const name = path.basename(dir).toLowerCase().replace(/^word-next-template-/, '').replace(/[^a-z0-9]+/g, '-').replace(/^[^a-z]+|-+$/g, '') || 'my-template'

  for (const part of ['blocks', 'theme', 'public', 'scripts/seed.ts']) {
    if (fs.existsSync(path.join(root, part))) fs.cpSync(path.join(root, part), path.join(dir, part), { recursive: true, filter: (f) => !/^registry[.\w]*$/.test(path.basename(f)) })
  }
  const lang = fs.existsSync(path.join(root, 'site.locale.ts')) ? fs.readFileSync(path.join(root, 'site.locale.ts'), 'utf8').match(/lang\b[^=]*= '(\w+)'/)?.[1] : undefined
  const site = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
  const write = (file, value) => fs.writeFileSync(path.join(dir, file), typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n')
  write('template.json', { name, description: '', languages: [lang ?? 'en'], author: '', demo: '' })
  write('package.json', {
    name: `word-next-template-${name}`, version: '0.1.0', keywords: ['word-next-template'], license: 'SEE LICENSE IN LICENSE',
    files: ['blocks', 'theme', 'public', 'scripts', 'template.json'],
    dependencies: Object.fromEntries(Object.entries(site.dependencies ?? {}).filter(([d]) => !OWN.test(d))),
  })
  write('README.md', `# ${name}\n\nA [word-next](https://github.com/eranlipi/word-next) template.\n\n\`\`\`bash\nnpm create word-next@latest my-site -- --template word-next-template-${name}\n\`\`\`\n`)
  console.log(`✔ Exported to ${dir}\n\nNext:\n  1. Fill in template.json\n  2. Write sample content in scripts/seed.ts. Leave out your client's name, texts and photos\n  3. Choose a license and add a LICENSE file\n  4. Run "wn template check ${target}"`)
}
