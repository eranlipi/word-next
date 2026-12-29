/** Turns a title into a URL segment. Keeps Hebrew and other letters; drops punctuation. */
export const slugify = (input: string): string =>
  input
    .normalize('NFC')
    .replace(/[\u0591-\u05C7]/g, '') // Hebrew niqqud
    .replace(/['"׳״`’]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '')
