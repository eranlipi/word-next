import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { test } from 'node:test'
import { backup } from '../../packages/core/cli/backup.mjs'
import { databaseKind, fileURL } from '../../packages/core/src/database'

test('the address decides the database, and a wrong one is explained without showing the password', () => {
  assert.equal(databaseKind('file:./data/site.db'), 'sqlite')
  assert.equal(databaseKind('libsql://a.turso.io'), 'sqlite')
  assert.equal(databaseKind('postgresql://u:p@h/db'), 'postgres')
  assert.throws(() => databaseKind('mysql://root:hunter2@h/db'), (e: Error) => /not a known kind/.test(e.message) && !e.message.includes('hunter2'))
})

test('a file address means the same file from any folder', () => {
  assert.equal(fileURL('file:./data/site.db', '/srv/site'), 'file:/srv/site/data/site.db')
  assert.equal(fileURL('file:data/site.db', '/srv/site'), 'file:/srv/site/data/site.db')
  assert.equal(fileURL('file:/var/x.db', '/srv/site'), 'file:/var/x.db')
  assert.equal(fileURL('file:///var/x.db', '/srv/site'), 'file:/var/x.db')
})

test('a backup holds what was just saved, and the uploads', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'wn-b-'))
  const before = { ...process.env }
  for (const k of ['DATABASE_URL', 'MEDIA_DIR', 'S3_BUCKET']) delete process.env[k]
  try {
    assert.throws(() => backup(root, undefined, () => {}), /no database/)
    fs.mkdirSync(path.join(root, 'data'))
    fs.mkdirSync(path.join(root, 'media'))
    fs.writeFileSync(path.join(root, 'media/a.jpg'), 'x')
    fs.writeFileSync(path.join(root, '.env'), 'DATABASE_URL="file:./data/site.db"\n')
    // The site is running: the connection is open and the new row is still in the file beside the database.
    const live = new DatabaseSync(path.join(root, 'data/site.db'))
    live.exec("PRAGMA journal_mode = WAL; CREATE TABLE t (v TEXT); INSERT INTO t VALUES ('new')")
    const dir = backup(root, undefined, () => {})
    live.close()
    const copy = new DatabaseSync(path.join(dir, 'site.db'), { readOnly: true })
    assert.equal(copy.prepare('SELECT v FROM t').get()?.v, 'new')
    copy.close()
    assert.ok(fs.existsSync(path.join(dir, 'media/a.jpg')))
    process.env.DATABASE_URL = 'postgres://u:hunter2@h/db'
    assert.throws(() => backup(root, undefined, () => {}), (e: Error) => /pg_dump/.test(e.message) && !e.message.includes('hunter2'))
  } finally {
    process.env = before
  }
})
