import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { before, test } from 'node:test'
import { checkTemplate, exportTemplate } from '../../packages/core/cli/template.mjs'
import { readTemplate } from '../../packages/core/cli/template-rules.mjs'

const repo = path.resolve(import.meta.dirname, '../..')
const create = (cwd: string, ...args: string[]) => {
  const r = spawnSync(process.execPath, [path.join(repo, 'packages/create-word-next/index.mjs'), ...args, '--skip-install'], { cwd, encoding: 'utf8' })
  return { ok: r.status === 0, text: r.stdout + r.stderr }
}
const quiet = <T,>(run: () => T): T => { const log = console.log; console.log = () => {}; try { return run() } finally { console.log = log } }
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'wn-t-'))
const write = (dir: string, files: Record<string, string>) => { for (const [f, body] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), body) } }
const good = {
  'template.json': JSON.stringify({ name: 'bakery', description: 'x', languages: ['en'] }),
  'package.json': JSON.stringify({ name: 'word-next-template-bakery', version: '1.0.0', scripts: { prepack: 'touch RAN', prepare: 'touch RAN' }, dependencies: { next: '1.0.0', '@fontsource/lora': '5.0.0' } }),
  'blocks/oven/fields.ts': 'export default {}', 'blocks/oven/index.tsx': 'export default () => null', 'theme/theme.append.css': '.oven{}', 'scripts/seed.ts': '// bakery',
}
before(() => assert.equal(spawnSync(process.execPath, [path.join(repo, 'packages/create-word-next/build-template.mjs')]).status, 0))

test('someone else\'s template works from a folder and from a file, and cannot change the versions a site has', () => {
  const dir = temp()
  write(path.join(dir, 'bakery'), good)
  assert.equal(spawnSync('tar', ['-czf', 'bakery.tgz', '-C', dir, 'bakery'], { cwd: dir }).status, 0)
  for (const [name, from] of [['a', './bakery'], ['b', './bakery.tgz'], ['c', path.join(dir, 'bakery.tgz')]]) {
    const r = create(dir, name, '--template', from)
    assert.ok(r.ok, r.text)
    assert.match(r.text, /only if you trust its author/)
    const read = (f: string) => fs.readFileSync(path.join(dir, name, f), 'utf8')
    assert.match(read('theme/theme.css'), /\.oven\{\}$/)
    assert.match(read('blocks/registry.ts') + read('blocks/registry.fields.ts'), /oven\/fields/)
    const { dependencies } = JSON.parse(read('package.json'))
    assert.equal(dependencies['@fontsource/lora'], '5.0.0')
    assert.notEqual(dependencies.next, '1.0.0')
    assert.ok(!fs.existsSync(path.join(dir, 'bakery/RAN')) && !fs.existsSync(path.join(dir, name, 'template.json')))
  }
})

test('files that are not part of a design are refused, and nothing is created', () => {
  for (const bad of ['proxy.ts', 'app/api/x/route.ts', 'payload.config.ts', 'migrations/1.ts', 'plugins/x/index.ts', 'theme/run.sh', 'public/x.html', 'public/x.svg']) {
    const dir = temp()
    write(path.join(dir, 't'), { ...good, [bad]: 'x' })
    const r = create(dir, 'site', '--template', './t')
    assert.ok(!r.ok && r.text.includes(`${bad} does not belong`), bad)
    assert.ok(!fs.existsSync(path.join(dir, 'site')))
  }
  const dir = temp()
  write(dir, good)
  fs.symlinkSync('/etc/passwd', path.join(dir, 'theme/a.css'))
  assert.ok(readTemplate(dir).problems.some((p: string) => p.includes('is a link')))
})

test('a missing language, a missing template and an unsafe address are explained', () => {
  const dir = temp()
  write(path.join(dir, 't'), good)
  assert.match(create(dir, 's', '--lang', 'he', '--template', './t').text, /no content in "he"/)
  assert.match(create(dir, 's', '--template', 'nope').text, /There is no template/)
  assert.match(create(dir, 's', '--template', './nope.tgz').text, /There is no file/)
  assert.match(create(dir, 's', '--template', 'a/b;touch x').text, /not an address/)
})

test('a site can be exported to a template, without its registries and private files', () => {
  const dir = temp()
  assert.ok(create(dir, 'site', '--template', 'clinic').ok)
  const site = path.join(dir, 'site')
  write(site, { '.env': 'SECRET=1' })
  const out = path.join(dir, 'word-next-template-my-clinic')
  quiet(() => exportTemplate(site, '../word-next-template-my-clinic'))
  const pkg = JSON.parse(fs.readFileSync(path.join(out, 'package.json'), 'utf8'))
  assert.equal(pkg.name, 'word-next-template-my-clinic')
  assert.deepEqual(pkg.dependencies, { '@fontsource-variable/frank-ruhl-libre': '6.0.0' })
  assert.ok(!fs.existsSync(path.join(out, '.env')) && !fs.existsSync(path.join(out, 'blocks/registry.ts')) && !fs.existsSync(path.join(out, 'context.md')))
  assert.equal(quiet(() => checkTemplate(out)), false) // the description is still empty
  const info = JSON.parse(fs.readFileSync(path.join(out, 'template.json'), 'utf8'))
  fs.writeFileSync(path.join(out, 'template.json'), JSON.stringify({ ...info, description: 'A clinic' }))
  assert.equal(quiet(() => checkTemplate(out)), true)
  const again = create(dir, 'again', '--template', './word-next-template-my-clinic')
  assert.ok(again.ok, again.text)
  assert.equal(fs.readFileSync(path.join(dir, 'again/theme/theme.css'), 'utf8'), fs.readFileSync(path.join(site, 'theme/theme.css'), 'utf8'))
  assert.throws(() => exportTemplate(site, 'inside'), /outside this site/)
})
