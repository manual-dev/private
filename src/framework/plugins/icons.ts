import {
  iconSymbolId,
  loadSymbol,
  VALID_ICON_WEIGHTS
} from '../ui/Icon/index.tsx'

import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import type { IconWeight } from '../ui/Icon/index.tsx'

const iconsDir = path.resolve(
  import.meta.dir,
  '../../../node_modules/@phosphor-icons/core/assets'
)
const iconTagPattern = /<Icon\b([^>]*?)>/gs
const nameAttrPattern = /\bname\s*=\s*(['"])([a-z0-9-]+)\1/
const weightAttrPattern = /\bweight\s*=\s*(['"])([a-z]+)\1/
const iconPropPattern = /\bicon\s*:\s*(['"])([a-z0-9-]+)\1/g
const iconMapPattern =
  /\b(?:APP_ICONS|ICONS)\s*(?::[^=]+)?=\s*\{([^}]*)\}/gs
const iconArrayPattern = /\[([^\]]*)\]\s*\.map\s*\([^)]*<Icon\b/gs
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
  if (
    !VALID_ICON_WEIGHTS.has(weight) ||
    !iconFileExists(name, weight)
  ) {
    return
  }

  const symbolId = iconSymbolId(name, weight)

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
      rawWeight && VALID_ICON_WEIGHTS.has(rawWeight as IconWeight)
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

  const stack = [...icons.values()]
    .map((symbol) =>
      symbol
        .replace('<symbol ', '<g class="i" ')
        .replace('</symbol>', '</g>')
    )
    .join('')
  const sprite = icons.size
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><style>.i{display:none}.i:target{display:inline}</style>${stack}</svg>`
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
  const cssRelPath = `${rel}/icons-${hash}.css`
  const cssOutputPath = path.join(staticDir, cssRelPath)
  const spriteUrl = `/static/${relPath}`
  const iconIds = [
    ...result.sprite.matchAll(/<g class="i" id="([^"]+)"/g)
  ].map((m) => m[1])
  const baseCss =
    '.icon{display:inline-block;vertical-align:-0.125em;pointer-events:none;width:20px;height:20px;background-color:currentColor;mask-size:contain;mask-repeat:no-repeat;mask-position:center}' +
    '.i10{width:10px;height:10px}.i11{width:11px;height:11px}.i12{width:12px;height:12px}.i13{width:13px;height:13px}.i14{width:14px;height:14px}.i15{width:15px;height:15px}.i16{width:16px;height:16px}.i17{width:17px;height:17px}.i18{width:18px;height:18px}.i22{width:22px;height:22px}.i24{width:24px;height:24px}.i28{width:28px;height:28px}.i32{width:32px;height:32px}'
  const css =
    baseCss +
    iconIds
      .map((id) => `.${id}{mask-image:url('${spriteUrl}#${id}')}`)
      .join('')

  mkdirSync(path.dirname(outputPath), { recursive: true })
  await Promise.all([
    Bun.write(outputPath, result.sprite),
    Bun.write(cssOutputPath, css)
  ])

  return spriteUrl
}

export function buildIconSprite(viewsDir: string): {
  sprite: string
  count: number
} {
  const root = path.resolve(viewsDir)
  const icons = new Map<string, string>()

  for (const rel of [
    ...new Bun.Glob('**/*.{ts,tsx}').scanSync(root)
  ].sort()) {
    const source = readFileSync(path.join(root, rel), 'utf8')

    collectIconsFromSource(source, icons)
  }

  const stack = [...icons.values()]
    .map((symbol) =>
      symbol
        .replace('<symbol ', '<g class="i" ')
        .replace('</symbol>', '</g>')
    )
    .join('')
  const sprite = icons.size
    ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><style>.i{display:none}.i:target{display:inline}</style>${stack}</svg>`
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
