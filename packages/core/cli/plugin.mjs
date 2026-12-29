import { spawnSync } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import { builtinModules } from 'node:module'
import path from 'node:path'
import ts from 'typescript'
import { findHardcoded } from './check.mjs'
import { fetchTemplate as fetchPackage } from './fetch.mjs'
import { sync } from './sync.mjs'
import { walk } from './template-rules.mjs'

// Like WordPress, a plugin is a folder of code inside the site: plugins/<name>. That way it shows up in Git,
// Claude Code can read it, and it keeps working even if its author disappears.
const CODE = /\.(tsx?)$/
const ALLOWED = /^([\w-]+\/)*[\w.-]+\.(tsx?|css|woff2|png|jpe?g|webp|avif)$/
const ABOUT = /^(package\.json|(README|LICEN[CS]E|CHANGELOG)[\w.-]*|screenshots?(\.\w+|\/.*)|\..*)$/i
const SHARED = /^(@word-next\/core|@payloadcms\/(ui|translations)|payload|next|react|react-dom|sharp|@tiptap\/(react|pm|starter-kit))(\/|$)/
const NAME = /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/
const LOCK = 'plugins/installed.json'

const readJSON = (file, fallback) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : fallback)
const writeJSON = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n')
const hash = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 16)
const packageOf = (spec) => spec.split('/').slice(0, spec.startsWith('@') ? 2 : 1).join('/')

/** Reads a plugin folder: its details, its files, what is wrong with it, and what its code reaches for. */
export function readPlugin(dir) {
  const problems = []
  const files = []
  const uses = new Set()
  let info = {}
  let pkg = {}
  try { info = JSON.parse(fs.readFileSync(path.join(dir, 'plugin.json'), 'utf8')) } catch { problems.push('plugin.json is missing or is not valid JSON') }
  try { pkg = readJSON(path.join(dir, 'package.json'), {}) } catch { problems.push('package.json is not valid JSON') }
  if (!NAME.test(info.name ?? '') || ['registry', 'installed', 'state'].includes(info.name)) problems.push('plugin.json: "name" must be lowercase English with dashes')
  if (!info.description) problems.push('plugin.json: "description" is missing')

  for (const { name, link } of walk(dir)) {
    if (link) problems.push(`${name} is a link. Plugins may hold real files only`)
    else if (ABOUT.test(name)) continue
    else if (name === 'plugin.json' || ALLOWED.test(name)) files.push(name)
    else problems.push(`${name} does not belong in a plugin`)
  }
  if (!files.includes('index.ts')) problems.push('index.ts is missing')
  for (const block of new Set(files.filter((f) => /^blocks\/[^/]+\//.test(f)).map((f) => f.split('/')[1]))) {
    for (const need of ['fields.ts', 'index.tsx']) if (!files.includes(`blocks/${block}/${need}`)) problems.push(`blocks/${block} has no ${need}`)
  }

  const root = path.resolve(dir)
  for (const file of files.filter((f) => CODE.test(f))) {
    const source = fs.readFileSync(path.join(dir, file), 'utf8')
    if (file === 'index.ts' && NAME.test(info.name ?? '') && !new RegExp(`slug:\\s*['"]${info.name}['"]`).test(source)) problems.push(`index.ts: the plugin's slug must be "${info.name}", as in plugin.json`)
    for (const { fileName: from } of ts.preProcessFile(source, true, true).importedFiles) {
      if (from.startsWith('.')) {
        const to = path.resolve(root, path.dirname(file), from)
        if (to !== root && !to.startsWith(root + path.sep)) problems.push(`${file} imports "${from}", which is outside the plugin`)
      } else if (from.startsWith('@/') || from === '@payload-config') {
        if (from !== '@/site.locale') problems.push(`${file} imports "${from}". A plugin may use only "@/site.locale" from the site`)
      } else if (from.startsWith('node:') || builtinModules.includes(from)) uses.add(`the server's own ${from.replace('node:', '')} module`)
      else if (!SHARED.test(from) && !pkg.dependencies?.[packageOf(from)]) problems.push(`${file} uses "${packageOf(from)}", which is not in the plugin's package.json`)
    }
    for (const [, host] of source.matchAll(/https?:\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)+)/gi)) if (!/^(www\.)?(example\.(com|org)|w3\.org|schema\.org)$/.test(host)) uses.add(`the address ${host}`)
    if (/\bprocess\.env\b/.test(source)) uses.add("the server's environment variables")
    if (/\b(eval|Function)\s*\(/.test(source)) uses.add('code created while running (eval)')
    if (/dangerouslySetInnerHTML/.test(source)) uses.add('raw HTML on the page')
    if (/\bendpoints\s*:/.test(source) && file === 'index.ts') uses.add('its own public addresses')
  }
  return { info, pkg, files, problems, uses: [...uses].sort() }
}

/** wn plugin check <folder> */
export function checkPlugin(dir, log = console.log) {
  const { info, files, problems, uses } = readPlugin(dir)
  for (const file of files.filter((f) => f.endsWith('.tsx'))) {
    for (const p of findHardcoded(fs.readFileSync(path.join(dir, file), 'utf8'), file)) problems.push(`${file}:${p.line} text in the code: "${p.text}"`)
  }
  for (const p of problems) log(`  ${p}`)
  log(problems.length ? `\n✖ ${problems.length} things to fix` : `✔ ${info.name} is a valid plugin (${files.length} files)${uses.length ? `. People who install it will see that it uses ${uses.join(', ')}` : ''}`)
  return problems.length === 0
}

const lockOf = (root) => readJSON(path.join(root, LOCK), {})
const run = (root, cmd, args) => spawnSync(cmd, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' }).status === 0

function install(root, spec, name, before) {
  const source = fetchPackage(spec)
  const { info, pkg, files, problems, uses } = readPlugin(source)
  if (problems.length) throw new Error(`"${spec}" cannot be installed:\n${problems.map((p) => `  ${p}`).join('\n')}`)
  if (name && info.name !== name) throw new Error(`"${spec}" is the plugin "${info.name}", not "${name}".`)
  const target = path.join(root, 'plugins', info.name)
  if (!before && fs.existsSync(target)) throw new Error(`plugins/${info.name} already exists. To bring a newer version, run: npx wn plugin update ${info.name}`)

  // Check for block names that are already taken before anything is written.
  for (const block of new Set(files.filter((f) => f.startsWith('blocks/')).map((f) => f.split('/')[1]))) {
    const other = fs.readdirSync(path.join(root, 'plugins'), { withFileTypes: true }).find((e) => e.isDirectory() && e.name !== info.name && fs.existsSync(path.join(root, 'plugins', e.name, 'blocks', block)))
    if (other) throw new Error(`"${info.name}" has a block named "${block}", and so does the plugin "${other.name}". They cannot be installed together.`)
  }
  for (const old of Object.keys(before?.files ?? {})) if (!files.includes(old)) fs.rmSync(path.join(target, old), { force: true })
  for (const file of files) {
    fs.mkdirSync(path.dirname(path.join(target, file)), { recursive: true })
    fs.copyFileSync(path.join(source, file), path.join(target, file))
  }
  const lock = lockOf(root)
  lock[info.name] = { from: spec, version: pkg.version ?? '', files: Object.fromEntries(files.map((f) => [f, hash(path.join(target, f))])) }
  writeJSON(path.join(root, LOCK), Object.fromEntries(Object.entries(lock).sort(([a], [b]) => (a < b ? -1 : 1))))
  sync(root, () => {})

  // The site's own versions win, so a plugin cannot swap Next.js, Payload or the core.
  const site = readJSON(path.join(root, 'package.json'), {})
  const missing = Object.entries(pkg.dependencies ?? {}).filter(([d]) => !site.dependencies?.[d])
  if (missing.length) {
    site.dependencies = Object.fromEntries([...Object.entries(site.dependencies ?? {}), ...missing].sort(([a], [b]) => a.localeCompare(b)))
    writeJSON(path.join(root, 'package.json'), site)
  }
  return { info, pkg, uses, missing: missing.map(([d]) => d) }
}

function finish(root, name, { info, pkg, uses, missing }, verb, { quiet } = {}) {
  console.log(`✔ ${verb} ${info.name}${pkg.version ? ` ${pkg.version}` : ''}${info.author ? ` by ${info.author}` : ''}\n  ${info.description}`)
  console.log(uses.length ? `\nIts code uses:\n${uses.map((u) => `  ${u}`).join('\n')}\n(Found by reading the code. A plugin can hide things, so this is not a guarantee.)` : '')
  if (quiet) return
  if (missing.length && !run(root, 'npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund'])) throw new Error('Installing its packages failed. Run "npm install" and then "npm run generate".')
  const ready = process.env.DATABASE_URL || fs.existsSync(path.join(root, '.env'))
  // Writes the migration file only. The database itself is not touched.
  if (ready && !(run(root, 'npx', ['payload', 'migrate:create', `plugin-${name}`, '--skip-empty']) && run(root, 'npm', ['run', '-s', 'generate']))) throw new Error('The plugin is in place, but preparing the database change failed. Read the error above.')
  console.log(`\nNext:\n  1. Read the plugin's code in plugins/${name}, or ask Claude Code to review it\n  2. ${ready ? '' : `npm run db:change -- plugin-${name} && `}npm run db:migrate\n  3. ${verb === 'Installed' ? 'Turn it on at /admin/plugins' : 'Check the site'}, then commit and deploy`)
}

export function addPlugin(root, spec, options) {
  if (!spec) throw new Error('Usage: wn plugin add <npm package, github:user/repo, folder or .tgz file>')
  const result = install(root, spec)
  finish(root, result.info.name, result, 'Installed', options)
}

export function updatePlugin(root, name, args = [], options) {
  if (!name) throw new Error('Usage: wn plugin update <name>')
  const force = args.includes('--force')
  const before = lockOf(root)[name]
  const spec = args.find((a) => !a.startsWith('-')) ?? before?.from
  if (!before || !spec) throw new Error(`"${name}" was not installed with "wn plugin add", so there is nowhere to update it from.`)
  const changed = Object.entries(before.files).filter(([f, h]) => { const at = path.join(root, 'plugins', name, f); return !fs.existsSync(at) || hash(at) !== h }).map(([f]) => f)
  if (changed.length && !force) throw new Error(`These files of "${name}" were changed in this site, and an update would replace them:\n${changed.map((f) => `  ${f}`).join('\n')}\nCommit first, then run again with --force and bring your changes back from Git.`)
  const result = install(root, spec, name, before)
  finish(root, name, result, result.pkg.version === before.version ? 'Reinstalled' : 'Updated', options)
}

export function removePlugin(root, name) {
  if (!name || !NAME.test(name) || !fs.existsSync(path.join(root, 'plugins', name))) throw new Error(`There is no plugin "${name ?? ''}" in this site.`)
  fs.rmSync(path.join(root, 'plugins', name), { recursive: true })
  const lock = lockOf(root)
  delete lock[name]
  if (fs.existsSync(path.join(root, LOCK))) writeJSON(path.join(root, LOCK), lock)
  sync(root, () => {})
  console.log(`✔ Removed the code of ${name}. Its data is still in the database.\n\nNext:\n  npm run generate\n  To delete its data too, back up the database, then run "npm run db:change -- remove-${name}" and "npm run db:migrate". This cannot be undone.\n  To keep the data for later, bring the plugin back instead and turn it off at /admin/plugins.`)
}

export function listPlugins(root) {
  const lock = lockOf(root)
  const names = fs.readdirSync(path.join(root, 'plugins'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort()
  for (const n of names) console.log(`${n.padEnd(20)} ${lock[n] ? `${lock[n].version.padEnd(9)} ${lock[n].from}` : "this site's own code"}`)
  if (!names.length) console.log('No plugins.')
}

/** wn plugin export <name> <folder>: a plugin of this site, ready to share. */
export function exportPlugin(root, name, target) {
  if (!name || !target) throw new Error('Usage: wn plugin export <name> <new folder>')
  const source = path.join(root, 'plugins', name)
  if (!NAME.test(name) || !fs.existsSync(path.join(source, 'index.ts'))) throw new Error(`There is no plugin "${name}" in this site.`)
  const dir = path.resolve(root, target)
  const inside = path.relative(root, dir)
  if (!inside || (!inside.startsWith('..') && !path.isAbsolute(inside))) throw new Error('Choose a folder outside this site, such as ../word-next-plugin-' + name)
  if (fs.existsSync(dir) && fs.readdirSync(dir).length) throw new Error(`${dir} is not empty.`)
  fs.cpSync(source, dir, { recursive: true })
  const site = readJSON(path.join(root, 'package.json'), {}).dependencies ?? {}
  const used = walk(dir).filter((f) => CODE.test(f.name)).flatMap((f) => ts.preProcessFile(fs.readFileSync(path.join(dir, f.name), 'utf8'), true, true).importedFiles.map((i) => i.fileName))
    .filter((f) => !f.startsWith('.') && !f.startsWith('@/') && !f.startsWith('node:') && !SHARED.test(f)).map(packageOf)
  if (!fs.existsSync(path.join(dir, 'plugin.json'))) writeJSON(path.join(dir, 'plugin.json'), { name, description: '', author: '' })
  writeJSON(path.join(dir, 'package.json'), {
    name: `word-next-plugin-${name}`, version: '0.1.0', keywords: ['word-next-plugin'], license: 'SEE LICENSE IN LICENSE',
    dependencies: Object.fromEntries([...new Set(used)].filter((d) => site[d]).map((d) => [d, site[d]])),
  })
  if (!fs.existsSync(path.join(dir, 'README.md'))) fs.writeFileSync(path.join(dir, 'README.md'), `# ${name}\n\nA [word-next](https://github.com/eranlipi/word-next) plugin.\n\n\`\`\`bash\nnpx wn plugin add word-next-plugin-${name}\n\`\`\`\n`)
  console.log(`✔ Exported to ${dir}\n\nNext:\n  1. Fill in plugin.json and the README\n  2. Choose a license and add a LICENSE file\n  3. Run "npx wn plugin check ${target}"`)
}
