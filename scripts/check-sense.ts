import { contrastRatio } from '../src/framework/sense/_internal/contrast.ts'
import { THEME_TOKEN_NAMES } from '../src/framework/sense/themes/index.ts'
import { buildClientAssets } from '../src/framework/plugins/assets.ts'

import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const rootDir = path.resolve(import.meta.dir, '..')
const viewsDir = path.join(rootDir, 'src/app/views')
const senseDir = path.join(rootDir, 'src/framework/sense')
const baselinePath = path.join(rootDir, 'scripts/sense-baseline.json')

const flexPattern = /display\s*:\s*(?:inline-)?flex\b/g
const hexOrRgbPattern = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)/g
const rogueAliasPattern =
  /--(?:warn-color|ok-color|tone-good|live-color|solved[a-z-]*)\b/g
const bannedClassPattern =
  /\.(?:iconBtn|ghostBtn|primaryBtn|avatar|modalScrim|searchPill|switch|rangeSlider|segBar|empty)\b/g
const rawZIndexPattern = /\bz-index\s*:\s*(-?\d+)\s*[;}\n]/g
const importantPattern = /!important\b/g
const crossImportPattern =
  /@import\s+['"]\.\.\/([^/'"]+)\/[^'"]*\.css['"]/g
const themeTokenPattern = /(--[a-z0-9-]+)\s*:\s*([^;]+);/g

interface Finding {
  gate: string
  file: string
  detail: string
}

function scanCssFiles(dir: string): string[] {
  return [...new Bun.Glob('**/*.css').scanSync(dir)]
    .map((rel) => path.join(dir, rel))
    .sort()
}

function relPath(file: string): string {
  return path.relative(rootDir, file).replaceAll('\\', '/')
}

function lineCount(source: string, pattern: RegExp): number {
  return [...source.matchAll(pattern)].length
}

function checkViewsCss(): Finding[] {
  const findings: Finding[] = []

  for (const file of scanCssFiles(viewsDir)) {
    const rel = relPath(file)
    const source = readFileSync(file, 'utf8')
    const flexCount = lineCount(source, flexPattern)
    const rawColors = lineCount(source, hexOrRgbPattern)
    const rogueCount = lineCount(source, rogueAliasPattern)
    const bannedCount = lineCount(source, bannedClassPattern)
    const zCount = lineCount(source, rawZIndexPattern)

    if (flexCount > 0) {
      findings.push({
        gate: 'flex',
        file: rel,
        detail: `${flexCount}`
      })
    }

    if (rawColors > 0) {
      findings.push({
        gate: 'raw-color',
        file: rel,
        detail: `${rawColors}`
      })
    }

    if (rogueCount > 0) {
      findings.push({
        gate: 'rogue-alias',
        file: rel,
        detail: `${rogueCount}`
      })
    }

    if (bannedCount > 0) {
      findings.push({
        gate: 'banned-class',
        file: rel,
        detail: `${bannedCount}`
      })
    }

    if (zCount > 0) {
      findings.push({
        gate: 'raw-z-index',
        file: rel,
        detail: `${zCount}`
      })
    }
  }

  return findings
}

function checkSenseCss(): Finding[] {
  const findings: Finding[] = []
  const layersFile = path.join(senseDir, 'layers.css')
  const layersCss = existsSync(layersFile)
    ? readFileSync(layersFile, 'utf8')
    : ''

  if (
    !layersCss.includes(
      '@layer sense.reset, sense.tokens, sense.themes, sense.primitives, app.chrome, app.views;'
    )
  ) {
    findings.push({
      gate: 'cascade-layer',
      file: relPath(layersFile),
      detail: 'Missing required @layer order declaration'
    })
  }

  if (!layersCss.includes('prefers-reduced-motion')) {
    findings.push({
      gate: 'reduced-motion',
      file: relPath(layersFile),
      detail: 'Missing prefers-reduced-motion block'
    })
  }

  if (!layersCss.includes('forced-colors')) {
    findings.push({
      gate: 'forced-colors',
      file: relPath(layersFile),
      detail: 'Missing forced-colors block'
    })
  }

  for (const file of scanCssFiles(senseDir)) {
    const rel = relPath(file)

    if (rel.includes('/themes/')) {
      continue
    }

    const source = readFileSync(file, 'utf8')

    if (lineCount(source, flexPattern) > 0) {
      findings.push({
        gate: 'sense-flex',
        file: rel,
        detail: 'display: flex forbidden in Sense'
      })
    }

    if (
      rel !== 'src/framework/sense/tokens.css' &&
      rel !== 'src/framework/sense/bench/swatches.css'
    ) {
      if (lineCount(source, hexOrRgbPattern) > 0) {
        findings.push({
          gate: 'sense-raw-color',
          file: rel,
          detail: 'Raw color outside tokens/themes'
        })
      }

      if (lineCount(source, rawZIndexPattern) > 0) {
        findings.push({
          gate: 'sense-z-index',
          file: rel,
          detail: 'Raw numeric z-index outside tokens.css'
        })
      }
    }

    if (lineCount(source, crossImportPattern) > 0) {
      findings.push({
        gate: 'isolation',
        file: rel,
        detail: 'Cross-component CSS import'
      })
    }

    if (
      rel !== 'src/framework/sense/layers.css' &&
      lineCount(source, importantPattern) > 0
    ) {
      findings.push({
        gate: 'important',
        file: rel,
        detail: 'Unexpected !important in Sense CSS'
      })
    }
  }

  const inlineStylePattern = /\bstyle=/g

  for (const rel of new Bun.Glob('**/*.tsx').scanSync(senseDir)) {
    if (rel.includes('.test.')) {
      continue
    }

    const file = path.join(senseDir, rel)
    const source = readFileSync(file, 'utf8')
    const count = lineCount(source, inlineStylePattern)

    if (count > 0) {
      findings.push({
        gate: 'sense-inline-style',
        file: relPath(file),
        detail: `${count} inline style= attribute(s) forbidden in Sense`
      })
    }
  }

  return findings
}

function checkThemes(): Finding[] {
  const findings: Finding[] = []
  const themesDir = path.join(senseDir, 'themes')
  const files = [...new Bun.Glob('*.css').scanSync(themesDir)].sort()

  if (files.length !== 59) {
    findings.push({
      gate: 'theme-count',
      file: 'src/framework/sense/themes',
      detail: `Expected 59 themes, found ${files.length}`
    })
  }

  for (const filename of files) {
    const file = path.join(themesDir, filename)
    const source = readFileSync(file, 'utf8')
    const tokens = new Map<string, string>()

    for (const match of source.matchAll(themeTokenPattern)) {
      tokens.set(match[1], match[2].trim())
    }

    const missing = THEME_TOKEN_NAMES.filter(
      (name) => !tokens.has(name)
    )

    if (missing.length > 0) {
      findings.push({
        gate: 'theme-parity',
        file: relPath(file),
        detail: `Missing tokens: ${missing.join(', ')}`
      })
    }

    const inkBg = contrastRatio(
      tokens.get('--ink') ?? '',
      tokens.get('--panel-bg') ?? ''
    )
    const ink2Bg = contrastRatio(
      tokens.get('--ink-2') ?? '',
      tokens.get('--panel-bg') ?? ''
    )
    const btn = contrastRatio(
      tokens.get('--btn-fg') ?? '',
      tokens.get('--btn-bg') ?? ''
    )

    if (inkBg < 4.5 || ink2Bg < 4.5 || btn < 4.5) {
      findings.push({
        gate: 'theme-contrast',
        file: relPath(file),
        detail: `ink=${inkBg.toFixed(2)}, ink2=${ink2Bg.toFixed(2)}, btn=${btn.toFixed(2)}`
      })
    }
  }

  return findings
}

async function checkProdIsolation(): Promise<Finding[]> {
  const findings: Finding[] = []
  const tempRoot = mkdtempSync(
    path.join(tmpdir(), 'sense-prod-check-')
  )
  const tempStatic = path.join(tempRoot, 'static')

  try {
    const manifest = await buildClientAssets(viewsDir, tempStatic, {
      senseDir,
      includeBench: false
    })
    const keys = Object.keys(manifest)
    const leaks = keys.filter(
      (key) =>
        key.includes('/sense/bench') ||
        key.includes('/story.') ||
        key.endsWith('/story')
    )

    if (leaks.length > 0) {
      findings.push({
        gate: 'prod-isolation',
        file: 'dist/manifest.json',
        detail: `Bench leaked into production: ${leaks.join(', ')}`
      })
    }
  } finally {
    rmSync(tempRoot, { recursive: true, force: true })
  }

  return findings
}

const args = new Set(process.argv.slice(2))
const writeBaseline = args.has('--write-baseline')
const skipProd = args.has('--skip-prod')

const viewFindings = checkViewsCss()
const senseFindings = checkSenseCss()
const themeFindings = checkThemes()
const prodFindings = skipProd ? [] : await checkProdIsolation()
const hardFindings = [
  ...senseFindings,
  ...themeFindings,
  ...prodFindings
]

if (writeBaseline) {
  const baseline: Record<string, Record<string, number>> = {}

  for (const finding of viewFindings) {
    baseline[finding.gate] ??= {}
    baseline[finding.gate][finding.file] = Number(finding.detail)
  }

  writeFileSync(
    baselinePath,
    `${JSON.stringify(baseline, null, 2)}\n`
  )
  console.log(
    `Wrote ${viewFindings.length} baseline entries to scripts/sense-baseline.json`
  )
} else if (existsSync(baselinePath)) {
  const baseline = JSON.parse(
    readFileSync(baselinePath, 'utf8')
  ) as Record<string, Record<string, number>>
  const regressions: Finding[] = []

  for (const finding of viewFindings) {
    const allowed = baseline[finding.gate]?.[finding.file] ?? 0
    const actual = Number(finding.detail)

    if (actual > allowed) {
      regressions.push({
        ...finding,
        detail: `${actual} > baseline ${allowed}`
      })
    }
  }

  if (regressions.length > 0 || hardFindings.length > 0) {
    for (const item of [...hardFindings, ...regressions]) {
      console.error(`[${item.gate}] ${item.file}: ${item.detail}`)
    }
    process.exit(1)
  }

  console.log(
    `Sense check passed (0 hard errors, 0 regressions, ${viewFindings.length} tracked baseline entries).`
  )
} else if (hardFindings.length > 0 || viewFindings.length > 0) {
  for (const item of [...hardFindings, ...viewFindings]) {
    console.error(`[${item.gate}] ${item.file}: ${item.detail}`)
  }
  process.exit(1)
} else {
  console.log(
    'Sense check passed with zero findings and zero baseline!'
  )
}
