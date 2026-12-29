#!/usr/bin/env node
import { add } from './add.mjs'
import { check } from './check.mjs'
import { setup } from './setup.mjs'
import { sync } from './sync.mjs'
import { checkTemplate, exportTemplate } from './template.mjs'

const [command, ...args] = process.argv.slice(2)
const help = `word-next

  wn setup                    First run: writes .env, starts the database and creates the tables
  wn add block <name>         New block: fields and component
  wn add content <name>       New content type with its own address
  wn add module <name>        New module
  wn sync                     Rebuilds the registries from the folders (add does this for you)
  wn template export <folder> Turns this site's design into a template others can use
  wn template check <folder>  Checks a template before you share it
  wn check                    Fails if visitor-facing text is written in the code

Names are in English, lowercase, with dashes: "price-table".`

try {
  if (command === 'setup') await setup()
  else if (command === 'add') await add(args)
  else if (command === 'sync') sync(process.cwd())
  else if (command === 'check') process.exitCode = check(process.cwd()) ? 0 : 1
  else if (command === 'template' && args[0] === 'export') exportTemplate(process.cwd(), args[1])
  else if (command === 'template' && args[0] === 'check') process.exitCode = checkTemplate(args[1] ?? '.') ? 0 : 1
  else {
    console.log(help)
    if (command && !['help', '--help', '-h'].includes(command)) process.exitCode = 1
  }
} catch (err) {
  console.error(`✖ ${err.message}`)
  process.exitCode = 1
}
