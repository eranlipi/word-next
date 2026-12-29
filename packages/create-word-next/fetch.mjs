import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

/** Is this a template from somewhere else: an npm package, a GitHub repository, a folder or a .tgz file? */
export const isOutside = (spec) => /[/\\:@]|\.tgz$|^word-next-template-/.test(spec)

/** Brings a template to a temporary folder without running any of its code. */
export function fetchTemplate(spec) {
  if (/^(\.{1,2}|~|[a-zA-Z]:)?[/\\]/.test(spec) && fs.existsSync(spec) && fs.statSync(spec).isDirectory()) return path.resolve(spec)
  if (!/^[\w@.~][\w@./:#~^+-]*$/.test(spec)) throw new Error(`"${spec}" is not a template address.`)
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'word-next-'))
  // npm knows how to read all of these addresses, private ones included.
  const packed = spawnSync('npm', ['pack', spec, '--ignore-scripts', '--silent', '--pack-destination', work], { encoding: 'utf8', shell: process.platform === 'win32' })
  const file = fs.readdirSync(work).find((f) => f.endsWith('.tgz'))
  if (packed.status !== 0 || !file) throw new Error(`Could not get the template "${spec}". Check the name, and that you have access to it.`)
  if (spawnSync('tar', ['-xzf', file], { cwd: work }).status !== 0) throw new Error(`Could not open the template "${spec}".`)
  const folder = fs.readdirSync(work, { withFileTypes: true }).find((e) => e.isDirectory())
  if (!folder) throw new Error(`The template "${spec}" is empty.`)
  return path.join(work, folder.name)
}
