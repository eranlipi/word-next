import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { backup } from './backup.mjs'

// Picked by npm for the computer that runs the site, so they are never listed.
const NATIVE = /^(@img\/|@next\/swc-|@libsql\/(linux|darwin|win32|android))/

/** The packages the built server loads, with the exact versions it was built with. */
export function runtimePackages(modules) {
  const names = fs.readdirSync(modules).filter((n) => !n.startsWith('.')).flatMap((n) => (n.startsWith('@') ? fs.readdirSync(path.join(modules, n)).map((m) => `${n}/${m}`) : [n]))
  return Object.fromEntries(names.filter((n) => !NATIVE.test(n) && n !== '@word-next/core').sort().flatMap((n) => {
    const file = path.join(modules, n, 'package.json')
    return fs.existsSync(file) ? [[n, JSON.parse(fs.readFileSync(file, 'utf8')).version]] : []
  }))
}

// The server's first file. The content is copied once, and never over a site that already has a database.
export const START = `import fs from 'node:fs'
import path from 'node:path'

const here = import.meta.dirname
const url = process.env.DATABASE_URL || 'file:./data/site.db'
const initial = path.join(here, 'initial-content')
if (/^file:/i.test(url) && fs.existsSync(initial)) {
  const file = path.resolve(here, url.replace(/^file:(\\/\\/(?=\\/))?/i, ''))
  if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    if (fs.existsSync(path.join(initial, 'media'))) fs.cpSync(path.join(initial, 'media'), path.resolve(here, process.env.MEDIA_DIR || 'media'), { recursive: true, force: false })
    // The database comes last and in one step, so a start that was cut short is tried again.
    fs.copyFileSync(path.join(initial, 'site.db'), file + '.new')
    fs.renameSync(file + '.new', file)
    console.log('The first content is in place.')
  }
}
// Some hosts load this file with require(), which refuses a top-level await.
import('./server.js').catch((error) => {
  console.error(error)
  process.exit(1)
})
`

/** wn server <folder> [--with-content] */
export function packServer(root, args) {
  const withContent = args.includes('--with-content')
  const target = args.find((a) => !a.startsWith('--'))
  if (!target) throw new Error('Usage: wn server <new folder> [--with-content]')
  const out = path.resolve(root, target)
  const inside = path.relative(root, out)
  if (!inside || (!inside.startsWith('..') && !path.isAbsolute(inside))) throw new Error('Choose a folder outside this site, such as ../my-site-server')
  if (fs.existsSync(out) && fs.readdirSync(out).some((f) => f !== '.git')) throw new Error(`${out} is not empty.`)

  if (spawnSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit', env: { ...process.env, WN_SERVER: '1' }, shell: process.platform === 'win32' }).status !== 0) throw new Error('The build failed. Read the error above.')
  const built = path.join(root, '.next/standalone')
  if (!fs.existsSync(path.join(built, 'server.js'))) throw new Error('The build did not make a server. next.config.ts must have: output: process.env.WN_SERVER ? \'standalone\' : undefined')

  fs.mkdirSync(out, { recursive: true })
  // Only what runs. The tracing can also pick up settings, content and source files, and none of them may leave the site.
  for (const name of ['server.js', '.next']) fs.cpSync(path.join(built, name), path.join(out, name), { recursive: true, verbatimSymlinks: true })
  fs.cpSync(path.join(root, '.next/static'), path.join(out, '.next/static'), { recursive: true })
  if (fs.existsSync(path.join(root, 'public'))) fs.cpSync(path.join(root, 'public'), path.join(out, 'public'), { recursive: true })
  const site = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
  const write = (file, body) => fs.writeFileSync(path.join(out, file), body)
  write('start.js', START)
  write('package.json', `${JSON.stringify({ name: `${site.name}-server`, version: site.version ?? '0.1.0', private: true, type: 'module', scripts: { start: 'node start.js' }, engines: site.engines, dependencies: runtimePackages(path.join(built, 'node_modules')) }, null, 2)}\n`)
  // The versions are exact and were built together, so npm has nothing to argue about.
  write('.npmrc', 'legacy-peer-deps=true\n')
  write('.gitignore', '/node_modules\n.env\n/data\n/media\n')

  if (withContent) {
    const copy = backup(root, fs.mkdtempSync(path.join(os.tmpdir(), 'wn-content-')), () => {})
    const db = new DatabaseSync(path.join(copy, 'site.db'))
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((t) => t.name)
    // Accounts and messages from visitors stay behind: this folder often travels through Git.
    for (const t of ['users_sessions', 'users', 'payload_preferences', 'payload_preferences_rels', 'payload_locked_documents', 'payload_locked_documents_rels', 'form_submissions']) if (tables.includes(t)) db.exec(`DELETE FROM "${t}"`)
    // The mailbox belongs to this server, and its password cannot be read on another one.
    if (tables.includes('payload_kv')) db.exec("DELETE FROM payload_kv WHERE key LIKE 'word-next-mail%'")
    db.exec('VACUUM')
    db.close()
    fs.cpSync(copy, path.join(out, 'initial-content'), { recursive: true })
    fs.rmSync(path.dirname(copy), { recursive: true, force: true })
  }
  console.log(`\n✔ The server is in ${out}${withContent ? ', with the content but without users or messages' : ''}\n\nOn the host: run "npm install", then "npm start" (or set start.js as the entry file).\nSet PAYLOAD_SECRET, SITE_URL and SETUP_CODE. Put DATABASE_URL and MEDIA_DIR outside this folder, because the next version replaces it.`)
}
