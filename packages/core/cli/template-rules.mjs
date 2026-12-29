import fs from 'node:fs'
import path from 'node:path'

// A template is a design: blocks, a theme and sample content. Features with data of their own belong in plugins,
// and nothing in a template may touch the admin, sign-in, settings of the server or the database structure.
const ALLOWED = [/^blocks\/[a-z][a-z0-9-]*\/[\w.-]+\.(tsx?|css)$/, /^theme\/([\w-]+\/)*[\w.-]+\.(tsx?|css|woff2)$/, /^scripts\/seed\.ts$/, /^public\/([\w-]+\/)*[\w.-]+\.(png|jpe?g|webp|avif|woff2)$/]
// Files about the template itself. They are read or skipped, and never reach the new site.
const ABOUT = /^(template\.json|package\.json|(README|LICEN[CS]E|CHANGELOG)[\w.-]*|screenshots?(\.\w+|\/.*)|\..*|blocks\/registry[\w.]*)$/i

export const walk = (dir, base = dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name)
    const name = path.relative(base, full).split(path.sep).join('/')
    if (['node_modules', '.git'].includes(e.name)) return []
    if (e.isSymbolicLink()) return [{ name, link: true }]
    return e.isDirectory() ? walk(full, base) : [{ name }]
  })

/** Reads a template folder. Returns the files to copy and everything that is wrong with it. */
export function readTemplate(dir) {
  const problems = []
  const files = []
  let info = {}
  try {
    info = JSON.parse(fs.readFileSync(path.join(dir, 'template.json'), 'utf8'))
  } catch {
    problems.push('template.json is missing or is not valid JSON')
  }
  if (!/^[a-z][a-z0-9-]*$/.test(info.name ?? '')) problems.push('template.json: "name" must be lowercase English with dashes')
  if (!info.description) problems.push('template.json: "description" is missing')
  if (!Array.isArray(info.languages) || !info.languages.length) problems.push('template.json: "languages" must list the languages of the sample content, such as ["en"]')
  if (fs.existsSync(dir)) {
    for (const { name, link } of walk(dir)) {
      if (link) problems.push(`${name} is a link. Templates may hold real files only`)
      else if (ABOUT.test(name)) continue
      else if (ALLOWED.some((rule) => rule.test(name))) files.push(name)
      else problems.push(`${name} does not belong in a template`)
    }
  }
  for (const block of new Set(files.filter((f) => f.startsWith('blocks/')).map((f) => f.split('/')[1]))) {
    for (const need of ['fields.ts', 'index.tsx']) if (!files.includes(`blocks/${block}/${need}`)) problems.push(`blocks/${block} has no ${need}`)
  }
  if (!files.includes('scripts/seed.ts')) problems.push('scripts/seed.ts is missing, so a new site would open empty')
  return { info, files, problems }
}

/** Lays a template over a new site. The caller has already checked it. */
export function applyTemplate(source, site, files, sync) {
  const read = (dir, file) => (fs.existsSync(path.join(dir, file)) ? fs.readFileSync(path.join(dir, file), 'utf8') : '')
  const css = { before: 'theme/theme.prepend.css', after: 'theme/theme.append.css' }
  for (const file of files) {
    if (Object.values(css).includes(file)) continue
    fs.mkdirSync(path.dirname(path.join(site, file)), { recursive: true })
    fs.copyFileSync(path.join(source, file), path.join(site, file))
  }
  fs.writeFileSync(path.join(site, 'theme/theme.css'), read(source, css.before) + read(site, 'theme/theme.css') + read(source, css.after))
  const pkgFile = path.join(site, 'package.json')
  const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'))
  const extra = JSON.parse(read(source, 'package.json') || '{}').dependencies ?? {}
  // The site's own versions win, so a template cannot swap Next.js, Payload or the core.
  pkg.dependencies = Object.fromEntries(Object.entries({ ...extra, ...pkg.dependencies }).sort(([a], [b]) => a.localeCompare(b)))
  fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + '\n')
  sync(site, () => {})
}
