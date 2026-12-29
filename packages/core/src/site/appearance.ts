const FONTS: Record<string, string> = {
  heebo: "'Heebo Variable', system-ui, sans-serif",
  assistant: "'Assistant Variable', system-ui, sans-serif",
  rubik: "'Rubik Variable', system-ui, sans-serif",
  system: 'system-ui, sans-serif',
}
const RADIUS: Record<string, string> = { none: '0px', medium: '10px', large: '22px' }
const hex = (v: unknown, fallback: string) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback)

const luminance = (color: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Turns the Appearance screen into CSS variables. Values are checked, so nothing else can get into the stylesheet. */
export function appearanceCSS(a: Record<string, unknown>): string {
  const primary = hex(a.primary, '#1d4ed8')
  const vars = {
    '--color-primary': primary,
    // Whichever of black or white is easier to read on the main color.
    '--color-on-primary': luminance(primary) > 0.179 ? '#000000' : '#ffffff',
    '--color-text': hex(a.text, '#1c1f26'),
    '--color-background': hex(a.background, '#ffffff'),
    '--color-surface': hex(a.surface, '#f3f5f9'),
    '--font-base': FONTS[String(a.font)] ?? FONTS.heebo,
    '--radius': RADIUS[String(a.radius)] ?? RADIUS.medium,
  }
  return `:root{${Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(';')}}`
}
