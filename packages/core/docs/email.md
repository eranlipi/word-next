# Email

A site sends three kinds of email: "forgot password", new messages from the contact form, and whatever plugins send. The manager sets it up at **Settings › Email**, without code.

## Two ways to send

| Way | Good for | What it needs |
| --- | --- | --- |
| **Through a mailbox** (recommended) | Every site. The email comes from a real address, so it arrives more reliably | The address and its password |
| **Through this server** | A start without setup, as in a new WordPress. It uses the server's `sendmail`, like PHP does | A host that has it, and a public address in `SITE_URL` |

A new site on a host with `sendmail` uses it right away. Many of those emails land in spam, so connect a mailbox before you hand the site over.

**Nothing is saved until a test email was accepted by the mail server.** That does not prove it reached the inbox, so open it there.

## How the server is found

The manager types an address and a password. The site asks DNS who receives the mail of that domain, and knows Google, Hostinger, Microsoft, Zoho, Yahoo, iCloud, GoDaddy and Namecheap. For any other host, such as cPanel, it uses the server the domain publishes (SRV records), or tries `mail.` and `smtp.` on the same domain.
The password is sent only over an encrypted connection, and only after a server was found. If none was, write the SMTP address from the hosting company under "Server details".

| What people see | What to do |
| --- | --- |
| The password was not accepted, with Gmail | Google needs an [app password](https://myaccount.google.com/apppasswords), which needs two-step sign-in on the account |
| Microsoft did not accept the sign-in | At the end of December 2026 Microsoft 365 turned this way off by default. An administrator can still allow SMTP AUTH. Another service is simpler |
| The mail server calls itself another name | Usual on shared hosting. If the name belongs to the hosting company, write it as the server |
| The mail server did not answer | The host may block outgoing mail. Ask it to open port 465 or 587, or use a sending service on port 2525 |

Sending services such as Brevo, Resend, SendGrid or Amazon SES work too: write their SMTP server and user name under "Server details", and an address they approved as the sender.

## Arriving in the inbox

The domain of the sender needs SPF and DKIM records that allow the server to send for it. The company that runs the mailbox explains which ones. Without them even a correct setup ends in spam.

## For developers

- **Set it on the host instead.** With `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` and `SMTP_FROM`, the screen shows the connection and does not let anyone change it.
- **The password is encrypted** with `PAYLOAD_SECRET`. On a server with another secret it has to be entered again. `wn server --with-content` leaves the email settings out.
- **On a developer's computer** the server way is off, so nothing goes out by accident. A mailbox works there too.
- `SENDMAIL_PATH` names the program when it is not in `/usr/sbin` or `/usr/lib`.

From a plugin:

```ts
import { sendMail } from '@word-next/core/mail'

await sendMail(req.payload, { subject: 'New order', text: '…', replyTo: customer.email })
```

Without `to`, it goes to the address in the Email screen, or else the site's email from Settings, or else the first manager. It throws when the email could not be sent. Do not make visitors wait for it: save first, then send without `await`, and catch the error.
