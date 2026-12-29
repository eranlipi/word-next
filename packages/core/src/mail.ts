/** For plugins: await sendMail(req.payload, { to, subject, text, replyTo }). Use it on the server only. */
export { sendMail } from './lib/mail'
export type { Message } from './lib/mail'
