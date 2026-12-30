export interface RgbaColor {
  r: number
  g: number
  b: number
  a: number
}

const hexPattern = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
const rgbPattern =
  /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i

export function parseCssColor(raw: string): RgbaColor | undefined {
  const value = raw.trim()
  const hexMatch = hexPattern.exec(value)

  if (hexMatch) {
    const hex = hexMatch[1]
    const full =
      hex.length === 3
        ? hex
            .split('')
            .map((ch) => `${ch}${ch}`)
            .join('')
        : hex

    return {
      r: Number.parseInt(full.slice(0, 2), 16),
      g: Number.parseInt(full.slice(2, 4), 16),
      b: Number.parseInt(full.slice(4, 6), 16),
      a: 1
    }
  }

  const rgbMatch = rgbPattern.exec(value)

  if (rgbMatch) {
    return {
      r: Number(rgbMatch[1]),
      g: Number(rgbMatch[2]),
      b: Number(rgbMatch[3]),
      a: rgbMatch[4] === undefined ? 1 : Number(rgbMatch[4])
    }
  }

  return undefined
}

export function compositeColor(
  fg: RgbaColor,
  bg: RgbaColor
): RgbaColor {
  const alpha = fg.a

  return {
    r: fg.r * alpha + bg.r * (1 - alpha),
    g: fg.g * alpha + bg.g * (1 - alpha),
    b: fg.b * alpha + bg.b * (1 - alpha),
    a: 1
  }
}

function linearChannel(channel: number): number {
  const s = channel / 255

  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

export function relativeLuminance(color: RgbaColor): number {
  return (
    0.2126 * linearChannel(color.r) +
    0.7152 * linearChannel(color.g) +
    0.0722 * linearChannel(color.b)
  )
}

export function contrastRatio(fgRaw: string, bgRaw: string): number {
  const fg = parseCssColor(fgRaw)
  const bg = parseCssColor(bgRaw)

  if (!fg || !bg) {
    return 0
  }

  const opaqueBg =
    bg.a < 1 ? compositeColor(bg, { r: 0, g: 0, b: 0, a: 1 }) : bg
  const opaqueFg = fg.a < 1 ? compositeColor(fg, opaqueBg) : fg
  const l1 = relativeLuminance(opaqueFg)
  const l2 = relativeLuminance(opaqueBg)
  const light = Math.max(l1, l2)
  const dark = Math.min(l1, l2)

  return (light + 0.05) / (dark + 0.05)
}
