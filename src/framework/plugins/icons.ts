import { loadSymbol } from '../ui/Icon.tsx'

import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import type { IconWeight } from '../ui/Icon.tsx'

const iconsDir = path.resolve(
  import.meta.dir,
  '../../../node_modules/@phosphor-icons/core/assets'
)
const validWeights = new Set<IconWeight>([
  'regular',
  'bold',
  'fill',
  'light',
  'thin',
  'duotone'
])
const iconTagPattern = /<Icon\b([^>]*?)>/gs
const nameAttrPattern = /\bname\s*=\s*(['"])([a-z0-9-]+)\1/
const weightAttrPattern = /\bweight\s*=\s*(['"])([a-z]+)\1/
const iconPropPattern = /\bicon\s*:\s*(['"])([a-z0-9-]+)\1/g
const iconMapPattern =
  /\b(?:APP_ICONS|ICONS)\s*(?::[^=]+)?=\s*\{([^}]*)\}/gs
const iconArrayPattern =
  /\[([^\]]*)\]\s*\.map\s*\([^)]*<Icon\b/gs
const iconFuncPattern =
  /function\s+\w*Icon\w*\s*\([^)]*\)[^{]*\{([^}]*)\}/gs
const quotedNamePattern = /(['"])([a-z0-9-]+)\1/g

function iconFileExists(name: string, weight: IconWeight): boolean {
  const filename =
    weight === 'regular' ? `${name}.svg` : `${name}-${weight}.svg`

  return existsSync(path.join(iconsDir, weight, filename))
}

function addIcon(
  icons: Map<string, string>,
  name: string,
  weight: IconWeight = 'regular'
): void {
  if (!validWeights.has(weight) || !iconFileExists(name, weight)) {
    return
  }

  const symbolId =
    weight === 'regular' ? `ph-${name}` : `ph-${name}-${weight}`

  if (!icons.has(symbolId)) {
    icons.set(symbolId, loadSymbol(name, weight, symbolId))
  }
}

export function collectIconsFromSource(
  source: string,
  icons: Map<string, string>
): void {
  for (const match of source.matchAll(iconTagPattern)) {
    const attrs = match[1]
    const name = nameAttrPattern.exec(attrs)?.[2]

    if (!name) {
      continue
    }

    const rawWeight = weightAttrPattern.exec(attrs)?.[2]
    const weight =
      rawWeight && validWeights.has(rawWeight as IconWeight)
        ? (rawWeight as IconWeight)
        : 'regular'

    addIcon(icons, name, weight)
  }

  for (const match of source.matchAll(iconPropPattern)) {
    addIcon(icons, match[2])
  }

  for (const block of [
    ...source.matchAll(iconMapPattern),
    ...source.matchAll(iconArrayPattern),
    ...source.matchAll(iconFuncPattern)
  ]) {
    for (const token of block[1].matchAll(quotedNamePattern)) {
      addIcon(icons, token[2])
    }
  }
}

export function buildIconSpriteForFiles(files: readonly string[]): {
  sprite: string
  count: number
} {
  const icons = new Map<string, string>()

  for (const file of files) {
    if (!existsSync(file)) {
      continue
    }

    collectIconsFromSource(readFileSync(file, 'utf8'), icons)
  }

  const sprite = icons.size
    ? `<svg id="icon-sprite" hidden aria-hidden="true" data-morph-ignore>${[...icons.values()].join('')}</svg>`
    : ''

  return { sprite, count: icons.size }
}

export async function writeRouteIconSprite(
  rel: string,
  files: readonly string[],
  staticDir: string
): Promise<string | undefined> {
  const result = buildIconSpriteForFiles(files)

  if (!result.sprite) {
    return undefined
  }

  const hash = new Bun.CryptoHasher('sha256')
    .update(result.sprite)
    .digest('hex')
    .slice(0, 8)
  const relPath = `${rel}/sprite-${hash}.svg`
  const outputPath = path.join(staticDir, relPath)

  mkdirSync(path.dirname(outputPath), { recursive: true })
  await Bun.write(outputPath, result.sprite)

  return `/static/${relPath}`
}

export function buildIconSprite(viewsDir: string): {
  sprite: string
  count: number
} {
  const root = path.resolve(viewsDir)
  const icons = new Map<string, string>()

  for (const rel of [...new Bun.Glob('**/*.{ts,tsx}').scanSync(root)].sort()) {
    const source = readFileSync(path.join(root, rel), 'utf8')

    collectIconsFromSource(source, icons)
  }

  const sprite = icons.size
    ? `<svg id="icon-sprite" hidden aria-hidden="true" data-morph-ignore>${[...icons.values()].join('')}</svg>`
    : ''

  return { sprite, count: icons.size }
}

export async function writeIconSprite(
  viewsDir: string,
  outputPath: string
): Promise<{ sprite: string; count: number }> {
  const result = buildIconSprite(viewsDir)

  mkdirSync(path.dirname(outputPath), { recursive: true })
  await Bun.write(outputPath, result.sprite)

  return result
}
