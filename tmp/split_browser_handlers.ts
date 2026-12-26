import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

interface Decl {
  name: string
  kind: 'function' | 'const' | 'let' | 'type' | 'interface' | 'enum'
  isExported: boolean
  start: number
  end: number
  text: string
}

function findMatchingBrace(src: string, openIdx: number): number {
  let depth = 0
  let i = openIdx
  while (i < src.length) {
    const ch = src[i]
    if (ch === "'" || ch === '"' || ch === '`') {
      const q = ch
      i++
      while (i < src.length) {
        if (src[i] === '\\') {
          i += 2
          continue
        }
        if (q === '`' && src[i] === '$' && src[i + 1] === '{') {
          // template expr
          let tdepth = 1
          i += 2
          while (i < src.length && tdepth > 0) {
            const tc = src[i]
            if (tc === "'" || tc === '"' || tc === '`') {
              const tq = tc
              i++
              while (i < src.length) {
                if (src[i] === '\\') {
                  i += 2
                  continue
                }
                if (src[i] === tq) {
                  i++
                  break
                }
                i++
              }
              continue
            }
            if (tc === '{') tdepth++
            else if (tc === '}') tdepth--
            i++
          }
          continue
        }
        if (src[i] === q) {
          i++
          break
        }
        i++
      }
      continue
    }
    if (ch === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i++
      continue
    }
    if (ch === '/' && src[i + 1] === '*') {
      i += 2
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i++
      i += 2
      continue
    }
    if (ch === '{') depth++
    else if (ch === '}') {
      depth--
      if (depth === 0) return i
    }
    i++
  }
  throw new Error('Unmatched brace at ' + openIdx)
}

function scanTopDecls(src: string): Decl[] {
  const decls: Decl[] = []
  const re = /^(export\s+)?(async\s+)?(function|const|let|type|interface)\s+([a-zA-Z0-9_]+)/gm
  let m: RegExpExecArray | null
  while ((m = re.exec(src))) {
    const start = m.index
    // verify column 0
    if (start > 0 && src[start - 1] !== '\n') continue
    const isExported = Boolean(m[1])
    const kind = m[3] as Decl['kind']
    const name = m[4]
    let end = start
    if (kind === 'function' || kind === 'interface') {
      // find first '{' after ')' or name, respecting return type braces
      let pos = start + m[0].length
      let paren = 0
      while (pos < src.length) {
        const ch = src[pos]
        if (ch === '(') paren++
        else if (ch === ')') paren--
        else if (ch === '{' && paren === 0) break
        pos++
      }
      if (kind === 'function') {
        // verify it's actually the body brace (wait: return type could be `{ ... }`)
        // Check if after matching brace there's another `{` on same/next token before newline-no-colon
        // Actually in our files, return types are simple (`void`, `string`, `T | null`) or inline object.
        let bEnd = findMatchingBrace(src, pos)
        const after = src.slice(bEnd + 1).match(/^\s*\{/)
        if (after && src.slice(start, pos).includes(':')) {
          const prevChar = src.slice(start, pos).trimEnd().slice(-1)
          if (prevChar === ':') {
            pos = bEnd + 1 + after[0].length - 1
            bEnd = findMatchingBrace(src, pos)
          }
        }
        end = bEnd + 1
      } else {
        end = findMatchingBrace(src, pos) + 1
      }
    } else if (kind === 'const' || kind === 'let') {
      // find end of statement: next top-level blank/statement boundary
      // walk tracking (), {}, []
      let pos = start + m[0].length
      let p = 0, b = 0, k = 0
      let sawEq = false
      while (pos < src.length) {
        const ch = src[pos]
        if (ch === "'" || ch === '"' || ch === '`') {
          const q = ch
          pos++
          while (pos < src.length) {
            if (src[pos] === '\\') { pos += 2; continue }
            if (src[pos] === q) { pos++; break }
            pos++
          }
          continue
        }
        if (ch === '/' && src[pos + 1] === '/') {
          while (pos < src.length && src[pos] !== '\n') pos++
          continue
        }
        if (ch === '/' && src[pos + 1] === '*') {
          pos += 2
          while (pos < src.length && !(src[pos] === '*' && src[pos + 1] === '/')) pos++
          pos += 2
          continue
        }
        if (ch === '(') p++
        else if (ch === ')') p--
        else if (ch === '{') b++
        else if (ch === '}') b--
        else if (ch === '[') k++
        else if (ch === ']') k--
        else if (ch === '=' && p === 0 && b === 0 && k === 0 && src[pos - 1] !== '!' && src[pos + 1] !== '=') sawEq = true
        else if (ch === '\n' && p === 0 && b === 0 && k === 0 && sawEq) {
          // check if previous non-space char continues expression
          const prev = src.slice(start, pos).trimEnd().slice(-1)
          const nextLine = src.slice(pos + 1).trimStart()
          if (!['=', '?', ':', '+', '-', ',', '&&', '||'].some((tok) => prev.endsWith(tok)) && !['?', ':', '.', '&&', '||', ')'].some((tok) => nextLine.startsWith(tok))) {
            break
          }
        }
        pos++
      }
      end = pos
    } else if (kind === 'type') {
      let pos = start + m[0].length
      let b = 0
      while (pos < src.length) {
        const ch = src[pos]
        if (ch === '{') b++
        else if (ch === '}') b--
        else if (ch === '\n' && b === 0) {
          const nextLine = src.slice(pos + 1).trimStart()
          if (!nextLine.startsWith('|') && !nextLine.startsWith('&')) break
        }
        pos++
      }
      end = pos
    }
    decls.push({ name, kind, isExported, start, end, text: src.slice(start, end) })
    re.lastIndex = end
  }
  return decls
}

function collectTsxFiles(dir: string): string[] {
  const out: string[] = []
  for (const e of readdirSync(dir)) {
    const p = join(dir, e)
    if (statSync(p).isDirectory()) out.push(...collectTsxFiles(p))
    else if (p.endsWith('.tsx')) out.push(p)
  }
  return out
}

function parseImports(src: string): { end: number; items: { raw: string; module: string; isType: boolean; names: string[]; ns?: string }[] } {
  const items: { raw: string; module: string; isType: boolean; names: string[]; ns?: string }[] = []
  let end = 0
  const re = /^import\s+(type\s+)?([\s\S]*?)\s+from\s+(['"][^'"]+['"])\s*$/gm
  let m: RegExpExecArray | null
  while ((m = re.exec(src))) {
    if (m.index > 0 && src[m.index - 1] !== '\n') continue
    if (m.index > 2000 && items.length && m.index - end > 200) break
    const isType = Boolean(m[1])
    const clause = m[2].trim()
    const mod = m[3].slice(1, -1)
    let ns: string | undefined
    const names: string[] = []
    const nsMatch = clause.match(/^\*\s+as\s+(\w+)$/)
    if (nsMatch) {
      ns = nsMatch[1]
    } else if (clause.startsWith('{')) {
      const inner = clause.replace(/^\{|\}$/g, '')
      for (const part of inner.split(',')) {
        const t = part.trim()
        if (t) names.push(t)
      }
    }
    items.push({ raw: m[0], module: mod, isType, names, ns })
    end = m.index + m[0].length
  }
  return { end, items }
}

function identSet(code: string): Set<string> {
  // Strip strings/comments loosely? Keep template exprs!
  const out = new Set<string>()
  for (const m of code.matchAll(/\b([a-zA-Z_][a-zA-Z0-9_]*)\b/g)) {
    out.add(m[1])
  }
  return out
}

function stripLeadingComment(code: string): string {
  return code
    .replace(/\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
}

function splitView(viewName: string) {
  const viewDir = `src/app/views/${viewName}`
  const browserPath = join(viewDir, 'browser.ts')
  let src = readFileSync(browserPath, 'utf8')
  const { items: imports } = parseImports(src)
  const decls = scanTopDecls(src)

  // Map exported handler usages in TSX
  const fnToSubs = new Map<string, Set<string>>()
  const tsxFiles = collectTsxFiles(viewDir)
  for (const f of tsxFiles) {
    const rel = f.replace(viewDir + '/', '')
    const sub = rel.includes('/') ? rel.split('/')[0] : '_root'
    const txt = readFileSync(f, 'utf8')
    for (const m of txt.matchAll(/\bbrowser\.([a-zA-Z0-9_]+)/g)) {
      if (m[1] === 'ts') continue
      if (!fnToSubs.has(m[1])) fnToSubs.set(m[1], new Set())
      fnToSubs.get(m[1])!.add(sub)
    }
  }

  // Group exclusive subfolder handlers
  const subHandlers = new Map<string, Decl[]>()
  const movedNames = new Set<string>()
  for (const d of decls) {
    if (!d.isExported || d.kind !== 'function') continue
    const subs = fnToSubs.get(d.name)
    if (!subs || subs.size !== 1) continue
    const sub = [...subs][0]
    if (sub === '_root') continue
    if (!subHandlers.has(sub)) subHandlers.set(sub, [])
    subHandlers.get(sub)!.push(d)
    movedNames.add(d.name)
  }

  // Collect names imported from parent browser.ts
  const localDeclMap = new Map<string, Decl>()
  for (const d of decls) {
    if (!localDeclMap.has(d.name)) localDeclMap.set(d.name, d)
  }

  // Check if any non-moved code calls a moved handler!
  let nonMovedSrc = src
  for (const d of decls.filter((x) => movedNames.has(x.name)).sort((a, b) => b.start - a.start)) {
    nonMovedSrc = nonMovedSrc.slice(0, d.start) + nonMovedSrc.slice(d.end)
  }
  const nonMovedIdents = identSet(stripLeadingComment(nonMovedSrc))
  for (const [sub, handlers] of subHandlers) {
    const keep: Decl[] = []
    for (const h of handlers) {
      if (nonMovedIdents.has(h.name)) {
        console.log(`  [${viewName}] keeping ${h.name} in root (referenced internally)`)
        movedNames.delete(h.name)
      } else {
        keep.push(h)
      }
    }
    if (keep.length) subHandlers.set(sub, keep)
    else subHandlers.delete(sub)
  }

  const needExportFromParent = new Set<string>()

  // Generate each subfolder's browser.ts
  for (const [sub, handlers] of [...subHandlers].sort()) {
    const bodyText = handlers.map((h) => h.text).join('\n\n')
    const ids = identSet(stripLeadingComment(bodyText))
    const handlerNameSet = new Set(handlers.map((h) => h.name))

    // Imports from existing browser.ts imports
    const outImports: string[] = []
    for (const imp of imports) {
      const targetMod = imp.module.startsWith('./') ? '../' + imp.module.slice(2) : imp.module.startsWith('../') ? '../' + imp.module : imp.module
      if (imp.ns) {
        if (ids.has(imp.ns)) {
          // If this CSS is the subfolder's own style.css, import as ./style.css!
          const isSelfCss = imp.module === `./${sub}/style.css`
          const mod = isSelfCss ? './style.css' : targetMod
          outImports.push(`import * as ${imp.ns} from '${mod}'`)
        }
      } else if (imp.names.length) {
        const used = imp.names.filter((n) => ids.has(n.split(/\s+as\s+/).pop()!))
        if (used.length) {
          const kw = imp.isType ? 'import type' : 'import'
          outImports.push(`${kw} { ${used.join(', ')} } from '${targetMod}'`)
        }
      }
    }

    // Parent declarations referenced by moved handlers
    const parentValues: string[] = []
    const parentTypes: string[] = []
    for (const [name, d] of localDeclMap) {
      if (handlerNameSet.has(name)) continue
      if (!ids.has(name)) continue
      needExportFromParent.add(name)
      if (d.kind === 'type' || d.kind === 'interface') {
        parentTypes.push(name)
      } else {
        parentValues.push(name)
      }
    }
    if (parentValues.length) {
      outImports.push(`import {\n  ${parentValues.sort().join(',\n  ')}\n} from '../browser.ts'`)
    }
    if (parentTypes.length) {
      outImports.push(`import type {\n  ${parentTypes.sort().join(',\n  ')}\n} from '../browser.ts'`)
    }

    const subFile = join(viewDir, sub, 'browser.ts')
    if (existsSync(subFile)) {
      throw new Error(`${subFile} already exists!`)
    }
    writeFileSync(subFile, outImports.join('\n') + '\n\n' + bodyText + '\n')
    console.log(`  Wrote ${subFile} (${handlers.length} handlers)`)

    // Update TSX files inside subfolder
    const subAlias = sub.charAt(0).toLowerCase() + sub.slice(1) + 'Browser'
    const subTsx = collectTsxFiles(join(viewDir, sub))
    for (const tf of subTsx) {
      let t = readFileSync(tf, 'utf8')
      let touched = false
      for (const h of handlers) {
        const re = new RegExp(`\\bbrowser\\.${h.name}\\b`, 'g')
        if (re.test(t)) {
          t = t.replace(re, `${subAlias}.${h.name}`)
          touched = true
        }
      }
      if (touched) {
        const stillUsesRootBrowser = /\bbrowser\./.test(t)
        if (stillUsesRootBrowser) {
          t = t.replace(
            /import \* as browser from ['"]\.\.\/browser\.ts['"]/,
            `import * as browser from '../browser.ts'\nimport * as ${subAlias} from './browser.ts'`
          )
        } else {
          t = t.replace(
            /import \* as browser from ['"]\.\.\/browser\.ts['"]/,
            `import * as ${subAlias} from './browser.ts'`
          )
        }
        writeFileSync(tf, t)
        console.log(`    Updated ${tf}`)
      }
    }
  }

  // Rewrite parent browser.ts: export needed helpers, remove moved handlers (back-to-front)
  const ops: { start: number; end: number; replacement: string }[] = []
  for (const d of decls) {
    if (movedNames.has(d.name) && d.isExported && d.kind === 'function') {
      // also swallow leading newlines
      let s = d.start
      while (s > 0 && src[s - 1] === '\n') s--
      if (s > 0) s++ // keep one newline before next
      ops.push({ start: s, end: d.end, replacement: '' })
    } else if (needExportFromParent.has(d.name) && !d.isExported) {
      ops.push({ start: d.start, end: d.start, replacement: 'export ' })
    }
  }
  ops.sort((a, b) => b.start - a.start)
  let updated = src
  for (const op of ops) {
    updated = updated.slice(0, op.start) + op.replacement + updated.slice(op.end)
  }
  updated = updated.replace(/\n{3,}/g, '\n\n')
  writeFileSync(browserPath, updated)
  console.log(`  Updated ${browserPath}: moved ${movedNames.size} handlers, exported ${[...needExportFromParent].filter((n) => !localDeclMap.get(n)?.isExported).length} helpers`)
}

for (const v of ['Wiki', 'Social', 'Events']) {
  console.log(`\n=== Splitting ${v} ===`)
  splitView(v)
}
