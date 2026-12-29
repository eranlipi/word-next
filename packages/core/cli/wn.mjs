#!/usr/bin/env node
import { add } from './add.mjs'
import { check } from './check.mjs'
import { setup } from './setup.mjs'
import { addPlugin, checkPlugin, exportPlugin, listPlugins, removePlugin, updatePlugin } from './plugin.mjs'
import { sync } from './sync.mjs'
import { checkTemplate, exportTemplate } from './template.mjs'

const [command, ...args] = process.argv.slice(2)
const help = `word-next

  wn setup                    First run: writes .env and creates the database
  wn add block <name>         New block: fields and component
  wn add content <name>       New content type with its own address
  wn add plugin <name>        Starts a new plugin of your own

  wn plugin add <package>     Installs a plugin: an npm package, github:user/repo, a folder or a .tgz file
  wn plugin update <name>     Brings its newest version. Add an address to update from somewhere else
  wn plugin remove <name>     Deletes a plugin's code from the site
  wn plugin list              Shows the installed plugins and where they came from
  wn plugin check <folder>    Checks a plugin before you share it
  wn plugin export <name> <folder>   Prepares a plugin of this site for sharing

  wn backup [folder]          Copies the database and the uploads, safely, while the site is running

  wn server <folder>          Packs a server that is ready to run, for hosts that cannot build the site.
                              --with-content adds this site's pages and uploads for the first start

  wn sync                     Rebuilds the registries from the folders (add does this for you)
  wn template export <folder> Turns this site's design into a template others can use
  wn template check <folder>  Checks a template before you share it
  wn check                    Fails if visitor-facing text is written in the code

Names are in English, lowercase, with dashes: "price-table".`

try {
  if (command === 'setup') await setup()
  else if (command === 'add') await add(args)
  else if (command === 'backup') {
    // Loaded only here: Node prints a notice about its SQLite module, which would otherwise show on every command.
    process.removeAllListeners('warning')
    const { backup } = await import('./backup.mjs')
    backup(process.cwd(), args[0])
  }
  else if (command === 'server') {
    process.removeAllListeners('warning')
    const { packServer } = await import('./server.mjs')
    packServer(process.cwd(), args)
  }
  else if (command === 'sync') sync(process.cwd())
  else if (command === 'check') process.exitCode = check(process.cwd()) ? 0 : 1
  else if (command === 'plugin' && args[0] === 'add') addPlugin(process.cwd(), args[1])
  else if (command === 'plugin' && args[0] === 'update') updatePlugin(process.cwd(), args[1], args.slice(2))
  else if (command === 'plugin' && args[0] === 'remove') removePlugin(process.cwd(), args[1])
  else if (command === 'plugin' && args[0] === 'list') listPlugins(process.cwd())
  else if (command === 'plugin' && args[0] === 'check') process.exitCode = checkPlugin(args[1] ?? '.') ? 0 : 1
  else if (command === 'plugin' && args[0] === 'export') exportPlugin(process.cwd(), args[1], args[2])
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
