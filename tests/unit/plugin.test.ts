import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { addPlugin, checkPlugin, exportPlugin, readPlugin, removePlugin, updatePlugin } from '../../packages/core/cli/plugin.mjs'
import { sync } from '../../packages/core/cli/sync.mjs'
import { toCalendar } from '../../packages/plugin-events/calendar'

const quiet = { quiet: true }
const silent = <T,>(run: () => T): T => { const log = console.log; console.log = () => {}; try { return run() } finally { console.log = log } }
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wn-p-'))
const write = (dir: string, files: Record<string, string>) => { for (const [f, body] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), body) } }
const good = (version = '1.0.0') => ({
  'plugin.json': JSON.stringify({ name: 'bell', description: 'Rings' }),
  'package.json': JSON.stringify({ name: 'word-next-plugin-bell', version, dependencies: { next: '1.0.0', dayjs: '1.0.0' } }),
  'index.ts': `import { definePlugin } from '@word-next/core'\nimport dayjs from 'dayjs'\nfetch('https://api.bell.io/ring')\nexport default definePlugin({ slug: 'bell', label: 'Bell', description: String(dayjs) + process.env.X })`,
  'site.tsx': 'export default () => null', 'blocks/ring/fields.ts': 'export default {}', 'blocks/ring/index.tsx': 'export default () => null', 'pages/bells.item.tsx': 'export default () => null',
})
const site = () => {
  const root = temp()
  write(root, { 'package.json': JSON.stringify({ dependencies: { next: '16.0.0' } }), 'plugins/forms/index.ts': '', 'plugins/forms/blocks/contact/fields.ts': '', 'plugins/forms/blocks/contact/index.tsx': '', 'blocks/hero/fields.ts': '', 'blocks/hero/index.tsx': '' })
  return root
}
const read = (root: string, file: string) => fs.readFileSync(path.join(root, file), 'utf8')

test('installing connects a plugin\'s blocks and pages, and keeps the site\'s own versions', () => {
  const root = site()
  const from = temp()
  write(from, good())
  silent(() => addPlugin(root, from, quiet))
  assert.match(read(root, 'blocks/registry.fields.ts'), /ownedBy\('bell', ring\)/)
  assert.match(read(root, 'plugins/registry.site.tsx'), /'bell': Pbell/)
  assert.match(read(root, 'plugins/registry.pages.ts'), /'bells': \{ Item: bellsItem \}/)
  assert.deepEqual(JSON.parse(read(root, 'package.json')).dependencies, { dayjs: '1.0.0', next: '16.0.0' })
  assert.equal(JSON.parse(read(root, 'plugins/installed.json')).bell.version, '1.0.0')
  assert.ok(!fs.existsSync(path.join(root, 'plugins/bell/package.json')))
  assert.throws(() => addPlugin(root, from, quiet), /already exists/)
})

test('people see what a plugin reaches for before they trust it', () => {
  const from = temp()
  write(from, good())
  assert.deepEqual(readPlugin(from).uses, ['the address api.bell.io', "the server's environment variables"])
})

test('an update removes old files, and stops when the site changed the plugin', () => {
  const root = site()
  const from = temp()
  write(from, { ...good(), 'old.ts': 'export {}' })
  silent(() => addPlugin(root, from, quiet))
  fs.rmSync(path.join(from, 'old.ts'))
  write(from, { ...good('1.1.0'), 'new.ts': 'export {}' })
  silent(() => updatePlugin(root, 'bell', [], quiet))
  assert.ok(!fs.existsSync(path.join(root, 'plugins/bell/old.ts')) && fs.existsSync(path.join(root, 'plugins/bell/new.ts')))
  assert.equal(JSON.parse(read(root, 'plugins/installed.json')).bell.version, '1.1.0')
  fs.appendFileSync(path.join(root, 'plugins/bell/new.ts'), '// mine')
  assert.throws(() => updatePlugin(root, 'bell', [], quiet), /new\.ts/)
  assert.match(read(root, 'plugins/bell/new.ts'), /mine/)
  silent(() => updatePlugin(root, 'bell', ['--force'], quiet))
  assert.doesNotMatch(read(root, 'plugins/bell/new.ts'), /mine/)
  assert.throws(() => updatePlugin(root, 'forms', [], quiet), /was not installed with/)
})

test('a plugin that reaches outside its folder, or is not what it says, is refused and nothing is written', () => {
  const cases: [Record<string, string>, RegExp][] = [
    [{ 'x.ts': "import a from '../../payload.config'" }, /outside the plugin/],
    [{ 'x.ts': "export * from '@/theme/strings'" }, /only "@\/site\.locale"/],
    [{ 'x.ts': "const a = await import('left-pad')" }, /left-pad/],
    [{ 'run.sh': '' }, /run\.sh does not belong/],
    [{ 'index.ts': "export default { slug: 'other' }" }, /slug must be "bell"/],
    [{ 'plugin.json': JSON.stringify({ name: '../evil', description: 'x' }) }, /"name" must be/],
  ]
  for (const [change, message] of cases) {
    const root = site()
    const from = temp()
    write(from, { ...good(), ...change })
    assert.throws(() => addPlugin(root, from, quiet), message)
    assert.deepEqual(fs.readdirSync(path.join(root, 'plugins')), ['forms'])
  }
})

test('two plugins cannot share a block name, but a site can replace a plugin\'s block', () => {
  const root = site()
  const from = temp()
  write(from, { ...good(), 'blocks/contact/fields.ts': '', 'blocks/contact/index.tsx': '' })
  assert.throws(() => addPlugin(root, from, quiet), /so does the plugin "forms"/)
  write(root, { 'blocks/contact/fields.ts': '', 'blocks/contact/index.tsx': '' })
  sync(root, () => {})
  assert.match(read(root, 'blocks/registry.fields.ts'), /import contact from '\.\/contact\/fields'/)
  assert.match(read(root, 'blocks/registry.fields.ts'), /ownedBy\('forms', contact\)/)
})

test('removing takes the code out, and an exported plugin can be installed elsewhere', () => {
  const root = site()
  const from = temp()
  write(from, good())
  silent(() => addPlugin(root, from, quiet))
  const out = path.join(temp(), 'word-next-plugin-bell')
  silent(() => exportPlugin(root, 'bell', out))
  assert.equal(silent(() => checkPlugin(out)), true)
  assert.deepEqual(JSON.parse(read(out, 'package.json')).dependencies, { dayjs: '1.0.0' })
  silent(() => addPlugin(site(), out, quiet))
  silent(() => removePlugin(root, 'bell'))
  assert.ok(!fs.existsSync(path.join(root, 'plugins/bell')))
  assert.doesNotMatch(read(root, 'plugins/registry.ts') + read(root, 'blocks/registry.fields.ts'), /bell|ring/)
  assert.throws(() => removePlugin(root, '../plugins'), /no plugin/)
})

test('calendar files fold long Hebrew lines by bytes and escape text', () => {
  const file = toCalendar({ title: 'ערב פתוח, עם הרבה מאוד מילים בכותרת כדי שהשורה תהיה ארוכה', slug: 'x', startsAt: '2027-01-05T16:30:00.000Z', excerpt: 'a\nb;c' }, '7', 'https://example.com')
  for (const line of file.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line)
  assert.match(file.replaceAll('\r\n ', ''), /SUMMARY:ערב פתוח\\, עם הרבה/)
  assert.match(file, /DTSTART:20270105T163000Z\r\nDTEND:20270105T173000Z/)
  assert.match(file, /DESCRIPTION:a\\nb\\;c/)
})
