import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const fromEnv = (root, name) => process.env[name] || (fs.existsSync(path.join(root, '.env')) && fs.readFileSync(path.join(root, '.env'), 'utf8').match(new RegExp(`^${name}=(.*)$`, 'm'))?.[1].trim().replace(/^(['"])(.*)\1$/, '$2')) || ''

/** wn backup [folder]: a full copy of the database file and the uploads. Returns the folder it wrote. */
export function backup(root, target = 'backups', log = console.log) {
  const url = fromEnv(root, 'DATABASE_URL') || 'file:./data/site.db'
  if (!/^file:/i.test(url)) throw new Error('This site\'s database is on a server, so back it up there (for Postgres: pg_dump). "wn backup" copies a database file.')
  const file = path.resolve(root, url.replace(/^file:(\/\/(?=\/))?/i, ''))
  if (!fs.existsSync(file)) throw new Error(`There is no database at ${file}. Run "npm run setup" first.`)
  const dir = path.resolve(root, target, new Date().toISOString().slice(0, 19).replace('T', '_').replaceAll(':', '-'))
  fs.mkdirSync(dir, { recursive: true })

  // Copying the file by hand while someone saves can give a broken copy. SQLite writes a whole one.
  const db = new DatabaseSync(file, { readOnly: true })
  const copy = path.join(dir, 'site.db')
  try {
    db.exec('PRAGMA busy_timeout = 10000')
    db.prepare('VACUUM INTO ?').run(copy)
  } finally {
    db.close()
  }
  const check = new DatabaseSync(copy, { readOnly: true })
  const { integrity_check: state } = check.prepare('PRAGMA integrity_check').get()
  check.close()
  if (state !== 'ok') throw new Error(`The copy of the database is damaged: ${state}`)

  const media = path.resolve(root, fromEnv(root, 'MEDIA_DIR') || 'media')
  const inS3 = Boolean(fromEnv(root, 'S3_BUCKET'))
  if (!inS3 && fs.existsSync(media)) fs.cpSync(media, path.join(dir, 'media'), { recursive: true })
  log(`✔ Backup in ${dir}\n  It is on the same computer as the site, so copy it somewhere else too.${inS3 ? '\n  The uploads are in S3 and are not part of it.' : ''}`)
  return dir
}
