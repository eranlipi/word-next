import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

/** Is this something from somewhere else: an npm package, a GitHub repository, a folder or a .tgz file? */
export const isOutside = (spec) => /[/\\:@]|\.tgz$|^word-next-(template|plugin)-/.test(spec)

/** Brings a template or a plugin to a temporary folder without running any of its code. */
export function fetchTemplate(spec) {
  const local = fs.existsSync(spec) ? fs.statSync(spec) : null
  if (local?.isDirectory()) return path.resolve(spec)
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'word-next-'))
  let file = 'package.tgz'
  if (local) fs.copyFileSync(spec, path.join(work, file))
  else {
    if (/\.tgz$/.test(spec) && !/^https:/.test(spec)) throw new Error(`There is no file "${spec}".`)
    if (!/^[\w@][\w@./:#~^+-]*$/.test(spec)) throw new Error(`"${spec}" is not an address of a template or a plugin.`)
    // npm knows how to read all of these addresses, private ones included.
    const packed = spawnSync('npm', ['pack', spec, '--ignore-scripts', '--silent', '--pack-destination', work], { encoding: 'utf8', shell: process.platform === 'win32' })
    file = fs.readdirSync(work).find((f) => f.endsWith('.tgz'))
    if (packed.status !== 0 || !file) throw new Error(`Could not get "${spec}". Check the name, and that you have access to it.`)
  }
  if (spawnSync('tar', ['-xzf', file], { cwd: work }).status !== 0) throw new Error(`Could not open "${spec}".`)
  const folder = fs.readdirSync(work, { withFileTypes: true }).find((e) => e.isDirectory())
  if (!folder) throw new Error(`"${spec}" is empty.`)
  return path.join(work, folder.name)
}
