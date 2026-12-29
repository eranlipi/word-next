// Runs before packing. The template is the example site at the root of this repository, without what only the repository needs.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { readTemplate } from '../core/cli/template-rules.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../..')
const out = path.join(here, 'template')
const SKIP = /^(packages|templates|tests|docs|\.github)\/|^(README(\.he)?\.md|LICENSE|package-lock\.json|playwright\.config\.ts|scripts\/(reset-test-db|check-migrations|test-package|test-plugin|test-server)\.sh)$/

fs.rmSync(out, { recursive: true, force: true })
const files = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' }).split('\0').filter((f) => f && !SKIP.test(f))
for (const file of files) {
  // npm leaves .gitignore out of packages, so it travels under another name.
  const to = path.join(out, file === '.gitignore' ? '_gitignore' : file)
  fs.mkdirSync(path.dirname(to), { recursive: true })
  fs.copyFileSync(path.join(root, file), to)
}

const edit = (file, change) => {
  const at = path.join(out, file)
  const before = fs.readFileSync(at, 'utf8')
  const after = change(before)
  if (after === before) throw new Error(`Nothing changed in ${file}. Update build-template.mjs.`)
  fs.writeFileSync(at, after)
}

const { version } = JSON.parse(fs.readFileSync(path.join(root, 'packages/core/package.json'), 'utf8'))
edit('package.json', (s) => {
  const pkg = JSON.parse(s)
  delete pkg.workspaces
  delete pkg.license
  pkg.scripts.check = 'wn check'
  delete pkg.scripts.test
  delete pkg.scripts['test:e2e']
  delete pkg.devDependencies['@playwright/test']
  pkg.dependencies = Object.fromEntries(Object.entries({ ...pkg.dependencies, '@word-next/core': `^${version}` }).sort(([a], [b]) => a.localeCompare(b)))
  return JSON.stringify(pkg, null, 2) + '\n'
})
edit('Dockerfile', (s) => s.replace(/^COPY packages.*\n/gm, ''))
edit('tsconfig.json', (s) => s.replace(/"exclude": \[.*\]/, '"exclude": ["node_modules"]'))
edit('CLAUDE.md', (s) => s.replace(' && npm test', ''))
fs.writeFileSync(path.join(out, 'README.md'), `# __NAME__

A site built with [word-next](https://github.com/eranlipi/word-next).

\`\`\`bash
npm run setup     # first time: settings and database
npm run seed      # optional: sample pages to replace
npm run dev       # http://localhost:3000, admin at /admin
npm run backup    # copies the database and the uploads to backups/
\`\`\`

Fill in \`context.md\` before building with Claude Code. The guides are in \`node_modules/@word-next/core/docs\`.
`)
console.log(`Template ready: ${files.length + 1} files, @word-next/core ^${version}`)

// The other templates travel as they are, and are laid over the first one when a site is created.
const designs = path.join(here, 'templates')
fs.rmSync(designs, { recursive: true, force: true })
for (const { name } of fs.readdirSync(path.join(root, 'templates'), { withFileTypes: true }).filter((e) => e.isDirectory())) {
  const { problems } = readTemplate(path.join(root, 'templates', name))
  if (problems.length) throw new Error(`templates/${name}:\n${problems.join('\n')}`)
  fs.cpSync(path.join(root, 'templates', name), path.join(designs, name), { recursive: true })
}
// The creation tool runs before the core is installed, so it carries the files it needs.
fs.mkdirSync(path.join(here, 'lib'), { recursive: true })
for (const file of ['fetch.mjs', 'sync.mjs', 'template-rules.mjs']) fs.copyFileSync(path.join(here, '../core/cli', file), path.join(here, 'lib', file))
