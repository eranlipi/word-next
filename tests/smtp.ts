import net from 'node:net'

/** A mail server for the tests. It accepts one user and keeps what it receives. */
export async function fakeSmtp(port: number, user: string, pass: string) {
  const mails: string[] = []
  const wanted = Buffer.from(`\0${user}\0${pass}`).toString('base64')
  const server = net.createServer((socket) => {
    let body: string | null = null
    let rest = ''
    const say = (s: string) => socket.write(`${s}\r\n`)
    say('220 test ESMTP')
    socket.on('error', () => {})
    socket.on('data', (chunk) => {
      rest += chunk.toString('utf8')
      for (let at = rest.indexOf('\r\n'); at >= 0; at = rest.indexOf('\r\n')) {
        const line = rest.slice(0, at)
        rest = rest.slice(at + 2)
        if (body !== null) {
          if (line === '.') { mails.push(body); body = null; say('250 kept') } else body += `${line}\n`
        } else if (/^EHLO/i.test(line)) socket.write('250-test\r\n250 AUTH PLAIN\r\n')
        else if (/^AUTH PLAIN/i.test(line)) say(line.split(' ')[2] === wanted ? '235 ok' : '535 wrong user or password')
        else if (/^DATA/i.test(line)) { body = ''; say('354 go on') } else if (/^QUIT/i.test(line)) { say('221 bye'); socket.end() } else say('250 ok')
      }
    })
  })
  await new Promise<void>((done) => server.listen(port, 'localhost', done))
  /** Email bodies travel encoded, so each part is decoded before a test looks inside. */
  const read = () => mails.map((m) => {
    const [head, ...parts] = m.split('\n\n')
    const words = head.replace(/\?=\s+=\?/g, '?==?').replace(/=\?UTF-8\?B\?([^?]*)\?=/gi, (_, b) => Buffer.from(b, 'base64').toString()).replace(/=\?UTF-8\?Q\?([^?]*)\?=/gi, (_, q) => quoted(q.replaceAll('_', ' ')))
    const text = parts.join('\n\n')
    return `${words}\n\n${/transfer-encoding: base64/i.test(head) ? Buffer.from(text, 'base64').toString() : quoted(text)}`
  })
  return { read, close: () => server.close() }
}
const quoted = (s: string) => Buffer.from(s.replace(/=\n/g, '').replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))), 'latin1').toString('utf8')
