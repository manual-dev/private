import { getContext } from '../../context.ts'

import { readFileSync } from 'node:fs'
import path from 'node:path'

export type IconWeight =
  'regular' | 'bold' | 'fill' | 'light' | 'thin' | 'duotone'

export interface IconProps {
  name: string
  weight?: IconWeight
  size?: number | string
  class?: string
  label?: string
}

const ICONS_DIR = path.resolve(
  import.meta.dir,
  '../../../../node_modules/@phosphor-icons/core/assets'
)
const ICON_NAME_PATTERN = /^[a-z0-9-]+$/
const SVG_PATTERN = /<svg\b[^>]*>([\s\S]*?)<\/svg>/i
const VIEWBOX_PATTERN = /viewBox="([^"]+)"/i
const symbolCache = new Map<string, string>()

export const VALID_ICON_WEIGHTS = new Set<IconWeight>([
  'regular',
  'bold',
  'fill',
  'light',
  'thin',
  'duotone'
])

export function iconSymbolId(
  name: string,
  weight: IconWeight = 'regular'
): string {
  return weight === 'regular' ? `ph-${name}` : `ph-${name}-${weight}`
}

export function loadSymbol(
  name: string,
  weight: IconWeight,
  symbolId: string
): string {
  const cached = symbolCache.get(symbolId)

  if (cached) {
    return cached
  }

  if (!VALID_ICON_WEIGHTS.has(weight)) {
    throw new RangeError(`Invalid icon weight "${String(weight)}".`)
  }

  if (!ICON_NAME_PATTERN.test(name)) {
    throw new RangeError(`Invalid icon name "${name}".`)
  }

  const filename =
    weight === 'regular' ? `${name}.svg` : `${name}-${weight}.svg`
  const filePath = path.join(ICONS_DIR, weight, filename)
  const raw = readFileSync(filePath, 'utf8')
  const body = SVG_PATTERN.exec(raw)?.[1]

  if (!body) {
    throw new Error(`Invalid SVG for icon "${name}" (${weight}).`)
  }

  const viewBox = VIEWBOX_PATTERN.exec(raw)?.[1] ?? '0 0 256 256'
  const symbol = `<symbol id="${symbolId}" viewBox="${viewBox}">${body}</symbol>`

  symbolCache.set(symbolId, symbol)

  return symbol
}

export function Icon({
  name,
  weight = 'regular',
  size = 20,
  class: className,
  label
}: IconProps): unknown {
  const symbolId = iconSymbolId(name, weight)
  const symbol = loadSymbol(name, weight, symbolId)
  const context = getContext()

  ;(context.icons ??= new Map()).set(symbolId, symbol)

  const sizeNum = typeof size === 'number' ? size : Number.parseInt(size, 10)
  const COMMON_SIZES = new Set([10, 11, 12, 13, 14, 15, 16, 17, 18, 22, 24, 28, 32])
  const sizeClass =
    sizeNum !== 20 && COMMON_SIZES.has(sizeNum) ? ` i${sizeNum}` : ''
  const classes = className
    ? `icon ${symbolId}${sizeClass} ${className}`
    : `icon ${symbolId}${sizeClass}`

  return (
    <span
      class={classes}
      aria-hidden={label ? undefined : 'true'}
      role={label ? 'img' : undefined}
      aria-label={label}
    />
  )
}
