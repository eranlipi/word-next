#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import readline from 'node:readline/promises'
import { fileURLToPath } from 'node:url'
import { fetchTemplate, isOutside } from './lib/fetch.mjs'
import { sync } from './lib/sync.mjs'
import { applyTemplate, readTemplate } from './lib/template-rules.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const template = path.join(here, 'template')
const designs = path.join(here, 'templates')
const templates = [
  { name: 'starter', description: 'A plain start, to design from scratch' },
  ...(fs.existsSync(designs) ? fs.readdirSync(designs).map((f) => JSON.parse(fs.readFileSync(path.join(designs, f, 'template.json'), 'utf8'))) : []),
]
const args = process.argv.slice(2)
const run = (cmd, list, cwd, stdio = 'inherit') => spawnSync(cmd, list, { cwd, stdio, shell: process.platform === 'win32' }).status === 0

async function main() {
  if (args.includes('--help') || args.includes('-h')) return console.log('npm create word-next@latest <folder>\n\n  --lang en|he     Language of the site and its admin (default: en)\n  --template NAME  The design to start from (default: starter). Also takes an npm package,\n                   a GitHub repository (github:user/repo) or a folder (./my-template)\n  --skip-install   Create the files without installing packages\n\nTemplates:\n' + templates.map((t) => `  ${t.name.padEnd(10)} ${t.description}`).join('\n'))
  // Takes "--name value" or "--name=value" out of the arguments.
  const option = (flag) => {
    const at = args.findIndex((a) => a === flag || a.startsWith(`${flag}=`))
    return at < 0 ? undefined : args.splice(at, args[at] === flag ? 2 : 1).at(-1).replace(`${flag}=`, '')
  }
  let lang = option('--lang')
  let design = option('--template')
  const unknown = args.find((a) => a.startsWith('-') && a !== '--skip-install')
  if (unknown) throw new Error(`Unknown option ${unknown}. Try --help.`)

  let target = args.find((a) => !a.startsWith('-'))
  if (process.stdin.isTTY && (!target || !lang || !design)) {
    const ask = readline.createInterface({ input: process.stdin, output: process.stdout })
    target ??= (await ask.question('Folder name (my-site): ')).trim() || 'my-site'
    lang ??= (await ask.question('Site language, en or he (en): ')).trim().toLowerCase() || 'en'
    design ??= (await ask.question(`Template: ${templates.map((t) => t.name).join(', ')} (starter): `)).trim().toLowerCase() || 'starter'
    ask.close()
  }
  lang ??= 'en'
  if (!['en', 'he'].includes(lang)) throw new Error(`"${lang}" is not available. Choose en or he.`)
  design ??= 'starter'
  const outside = isOutside(design)
  if (!outside && !templates.some((t) => t.name === design)) throw new Error(`There is no template "${design}". Choose ${templates.map((t) => t.name).join(', ')}, or give an npm package, github:user/repo or a folder.`)
  if (!target) throw new Error('Give a folder name: npm create word-next@latest my-site')

  const dir = path.resolve(target)
  const name = path.basename(dir)
  if (!/^[a-z0-9][a-z0-9._-]*$/.test(name)) throw new Error(`"${name}" cannot be a project name. Use lowercase English letters, digits and dashes.`)
  if (fs.existsSync(dir) && fs.readdirSync(dir).some((f) => f !== '.git')) throw new Error(`${dir} is not empty. Choose a new folder.`)

  // Read and check the template before anything is written.
  const source = design === 'starter' ? null : outside ? fetchTemplate(design) : path.join(designs, design)
  const found = source && readTemplate(source)
  if (found?.problems.length) throw new Error(`The template "${design}" cannot be used:\n${found.problems.map((p) => `  ${p}`).join('\n')}`)
  if (found && !found.info.languages.includes(lang)) throw new Error(`The template "${design}" has no content in "${lang}". It has: ${found.info.languages.join(', ')}.`)

  fs.cpSync(template, dir, { recursive: true })
  if (found) applyTemplate(source, dir, found.files, sync)
  fs.renameSync(path.join(dir, '_gitignore'), path.join(dir, '.gitignore'))
  const pkgFile = path.join(dir, 'package.json')
  fs.writeFileSync(pkgFile, JSON.stringify({ ...JSON.parse(fs.readFileSync(pkgFile, 'utf8')), name, version: '0.1.0' }, null, 2) + '\n')
  const locale = path.join(dir, 'site.locale.ts')
  const timeZone = lang === 'he' ? 'Asia/Jerusalem' : Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  fs.writeFileSync(locale, fs.readFileSync(locale, 'utf8').replace(/= 'he'/, `= '${lang}'`).replace(/timeZone = '.*'/, `timeZone = '${timeZone}'`))
  const readme = path.join(dir, 'README.md')
  fs.writeFileSync(readme, fs.readFileSync(readme, 'utf8').replace('__NAME__', name))
  console.log(`✔ Created ${name}`)
  if (outside) console.log(`! "${design}" was not made or reviewed by word-next. Its code runs on your computer and on your site, so use it only if you trust its author.`)

  const skip = args.includes('--skip-install')
  if (!skip && !run('npm', ['install'], dir)) throw new Error(`The files are ready in ${dir}, but installing failed. Run "npm install" there.`)
  if (!fs.existsSync(path.join(dir, '.git'))) run('git', ['init', '-q'], dir, 'ignore')

  console.log(`\nNext:\n\n  cd ${path.relative(process.cwd(), dir) || '.'}\n${skip ? '  npm install\n' : ''}  npm run setup     settings, database and tables (needs Docker, or DATABASE_URL in .env)\n  npm run seed      sample pages to replace\n  npm run dev       then open http://localhost:3000/admin\n`)
}

main().catch((err) => {
  console.error(`✖ ${err.message}`)
  process.exitCode = 1
})
