import { spawnSync } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { sync } from './sync.mjs'

const run = (cmd, args) => spawnSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' }).status === 0

export async function setup(root = process.cwd()) {
  const env = path.join(root, '.env')
  if (fs.existsSync(env)) console.log('✔ .env already exists, keeping it')
  else {
    const template = fs.readFileSync(path.join(root, '.env.example'), 'utf8')
    fs.writeFileSync(env, template.replace(/^PAYLOAD_SECRET=.*$/m, `PAYLOAD_SECRET=${crypto.randomBytes(32).toString('hex')}`), { mode: 0o600 })
    console.log('✔ Wrote .env with a new secret')
  }
  sync(root)
  const url = process.env.DATABASE_URL || fs.readFileSync(env, 'utf8').match(/^DATABASE_URL=(.*)$/m)?.[1] || ''
  // The Postgres in docker-compose.yml is only for this address; any other address is the site's own.
  if (url.includes('@localhost:5433/')) {
    console.log('Starting Postgres with Docker…')
    if (!run('docker', ['compose', 'up', '-d', '--wait', 'db'])) throw new Error('Docker could not start Postgres. Install Docker, put another address in DATABASE_URL in .env, or use file:./data/site.db, which needs nothing. Then run this again.')
  }
  if (!run('npx', ['payload', 'migrate'])) throw new Error('Creating the tables failed. Check DATABASE_URL in .env.')
  console.log('\n✔ Ready. Run "npm run dev", then open http://localhost:3000/admin and create the first user.')
}
