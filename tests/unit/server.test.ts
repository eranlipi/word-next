import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { packServer, runtimePackages, START } from '../../packages/core/cli/server.mjs'
import { maySetUp } from '../../packages/core/src/lib/setup-code'

test('only the owner\'s link can create the first manager', () => {
  const from = (cookie?: string) => new Headers(cookie ? { cookie } : {})
  assert.equal(maySetUp(from(), ''), true)
  assert.equal(maySetUp(from(), 'long-code'), false)
  assert.equal(maySetUp(undefined, 'long-code'), false)
  assert.equal(maySetUp(from('wn-setup=long'), 'long-code'), false)
  assert.equal(maySetUp(from('x-wn-setup=long-code'), 'long-code'), false)
  assert.equal(maySetUp(from('a=1; wn-setup=long-code'), 'long-code'), true)
})

test('a packed server lists exact versions and leaves out files made for this computer', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wn-s-'))
  for (const [name, version] of [['next', '16.0.0'], ['@libsql/client', '1.0.0'], ['@libsql/linux-x64-gnu', '1.0.0'], ['@img/sharp-linux-x64', '1.0.0'], ['@word-next/core', '0.1.0']]) {
    fs.mkdirSync(path.join(dir, name), { recursive: true })
    fs.writeFileSync(path.join(dir, name, 'package.json'), JSON.stringify({ version }))
  }
  assert.deepEqual(runtimePackages(dir), { '@libsql/client': '1.0.0', next: '16.0.0' })
  assert.throws(() => packServer(dir, ['./inside']), /outside this site/)
  assert.throws(() => packServer(dir, []), /Usage/)
})

test('the first file starts with node and with require(), and copies the content only once', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wn-s-'))
  const write = (file: string, body: string) => fs.writeFileSync(path.join(dir, file), body)
  fs.mkdirSync(path.join(dir, 'initial-content'))
  write('initial-content/site.db', 'first')
  write('package.json', '{"type":"module"}')
  write('start.js', START)
  write('server.js', "await null\nconsole.log('up')\n")
  write('host.cjs', "require('./start.js')\n")
  const run = (file: string) => spawnSync(process.execPath, [file], { cwd: dir, encoding: 'utf8', env: { ...process.env, DATABASE_URL: 'file:./data/site.db' } })
  assert.match(run('host.cjs').stdout, /up/)
  fs.writeFileSync(path.join(dir, 'data/site.db'), 'edited')
  assert.match(run('start.js').stdout, /up/)
  assert.equal(fs.readFileSync(path.join(dir, 'data/site.db'), 'utf8'), 'edited')
})
