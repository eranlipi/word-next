#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import readline from 'node:readline/promises'
import { fileURLToPath } from 'node:url'

const template = path.join(path.dirname(fileURLToPath(import.meta.url)), 'template')
const args = process.argv.slice(2)
const run = (cmd, list, cwd, stdio = 'inherit') => spawnSync(cmd, list, { cwd, stdio, shell: process.platform === 'win32' }).status === 0

async function main() {
  if (args.includes('--help') || args.includes('-h')) return console.log('npm create word-next@latest <folder>\n\n  --skip-install   Create the files without installing packages')
  const unknown = args.find((a) => a.startsWith('-') && a !== '--skip-install')
  if (unknown) throw new Error(`Unknown option ${unknown}. Try --help.`)

  let target = args.find((a) => !a.startsWith('-'))
  if (!target && process.stdin.isTTY) {
    const ask = readline.createInterface({ input: process.stdin, output: process.stdout })
    target = (await ask.question('Folder name (my-site): ')).trim() || 'my-site'
    ask.close()
  }
  if (!target) throw new Error('Give a folder name: npm create word-next@latest my-site')

  const dir = path.resolve(target)
  const name = path.basename(dir)
  if (!/^[a-z0-9][a-z0-9._-]*$/.test(name)) throw new Error(`"${name}" cannot be a project name. Use lowercase English letters, digits and dashes.`)
  if (fs.existsSync(dir) && fs.readdirSync(dir).some((f) => f !== '.git')) throw new Error(`${dir} is not empty. Choose a new folder.`)

  fs.cpSync(template, dir, { recursive: true })
  fs.renameSync(path.join(dir, '_gitignore'), path.join(dir, '.gitignore'))
  const pkgFile = path.join(dir, 'package.json')
  fs.writeFileSync(pkgFile, JSON.stringify({ ...JSON.parse(fs.readFileSync(pkgFile, 'utf8')), name, version: '0.1.0' }, null, 2) + '\n')
  const readme = path.join(dir, 'README.md')
  fs.writeFileSync(readme, fs.readFileSync(readme, 'utf8').replace('__NAME__', name))
  console.log(`✔ Created ${name}`)

  const skip = args.includes('--skip-install')
  if (!skip && !run('npm', ['install'], dir)) throw new Error(`The files are ready in ${dir}, but installing failed. Run "npm install" there.`)
  if (!fs.existsSync(path.join(dir, '.git'))) run('git', ['init', '-q'], dir, 'ignore')

  console.log(`\nNext:\n\n  cd ${path.relative(process.cwd(), dir) || '.'}\n${skip ? '  npm install\n' : ''}  npm run setup     settings, database and tables (needs Docker, or DATABASE_URL in .env)\n  npm run dev       then open http://localhost:3000/admin\n`)
}

main().catch((err) => {
  console.error(`✖ ${err.message}`)
  process.exitCode = 1
})
