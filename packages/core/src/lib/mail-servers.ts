import dns from 'node:dns/promises'

export type Server = { host: string; port: number }
type Known = Server & { name: string; at: RegExp; hint?: 'app-password' | 'microsoft' }

// Where the address's mail is received tells who runs it, also when the address is on the client's own domain.
const KNOWN: Known[] = [
  { name: 'Google', at: /(^|\.)(google|googlemail|gmail)\.com$/, host: 'smtp.gmail.com', port: 465, hint: 'app-password' },
  { name: 'Hostinger', at: /(^|\.)hostinger\.com$/, host: 'smtp.hostinger.com', port: 465 },
  { name: 'Microsoft 365', at: /\.mail\.protection\.outlook\.com$|\.mx\.microsoft$/, host: 'smtp.office365.com', port: 587, hint: 'microsoft' },
  { name: 'Outlook', at: /(^|\.)(outlook|hotmail|live)\.com$/, host: 'smtp-mail.outlook.com', port: 587, hint: 'microsoft' },
  { name: 'Zoho', at: /(^|\.)zoho\.com$/, host: 'smtp.zoho.com', port: 465, hint: 'app-password' },
  { name: 'Zoho', at: /(^|\.)zoho\.eu$/, host: 'smtp.zoho.eu', port: 465, hint: 'app-password' },
  { name: 'Yahoo', at: /(^|\.)(yahoodns\.net|yahoo\.com)$/, host: 'smtp.mail.yahoo.com', port: 465, hint: 'app-password' },
  { name: 'iCloud', at: /(^|\.)(icloud|me|mac)\.com$/, host: 'smtp.mail.me.com', port: 587, hint: 'app-password' },
  { name: 'GoDaddy', at: /(^|\.)secureserver\.net$/, host: 'smtpout.secureserver.net', port: 465 },
  { name: 'Namecheap', at: /(^|\.)privateemail\.com$/, host: 'mail.privateemail.com', port: 465 },
]

export const knownServer = (names: string[]): Known | undefined => {
  for (const n of names) {
    const found = KNOWN.find((k) => k.at.test(n.toLowerCase().replace(/\.$/, '')))
    if (found) return found
  }
}
export const hintFor = (host: string) => KNOWN.find((k) => k.host === host)?.hint

type Lookup = { mx: (d: string) => Promise<string[]>; srv: (d: string) => Promise<Server[]> }
const lookup: Lookup = {
  mx: async (d) => (await dns.resolveMx(d).catch(() => [])).sort((a, b) => a.priority - b.priority).map((r) => r.exchange),
  srv: async (d) => (await dns.resolveSrv(d).catch(() => [])).filter((r) => r.name).map((r) => ({ host: r.name, port: r.port })),
}

/** The servers that may send for this address, the likeliest first. No password is involved here. */
export async function possibleServers(address: string, look: Lookup = lookup): Promise<Server[]> {
  const domain = address.split('@').pop()!.toLowerCase()
  const known = knownServer([domain]) ?? knownServer(await look.mx(domain))
  if (known) return [{ host: known.host, port: known.port }]
  const published = [...(await look.srv(`_submissions._tcp.${domain}`)), ...(await look.srv(`_submission._tcp.${domain}`))]
  // Only names on the address's own domain are guessed, so its password never reaches a stranger.
  return [...published.filter((s) => PORTS.includes(s.port)), ...[`mail.${domain}`, `smtp.${domain}`].flatMap((host) => [{ host, port: 465 }, { host, port: 587 }])]
}

export const PORTS = [465, 587, 2525, 25]
