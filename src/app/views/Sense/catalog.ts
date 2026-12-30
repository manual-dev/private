import path from 'node:path'

export interface StoryEntry {
  id: string
  title: string
  render: () => unknown
}

export interface StoryMeta {
  id: string
  title: string
  group: string
  status: 'stable' | 'draft'
  pattern: string
  summary: string
  tokens: readonly string[]
  a11y: readonly string[]
  keyboard: ReadonlyArray<{ key: string; action: string }>
}

export interface PropDoc {
  name: string
  type: string
  required: boolean
  defaultValue?: string
}

export interface LoadedStory {
  folder: string
  meta: StoryMeta
  stories: readonly StoryEntry[]
  props: readonly PropDoc[]
  sourcePath: string
  storyPath: string
  hasCss: boolean
  hasBrowser: boolean
  hasTests: boolean
  storySnippets: Record<string, string>
  relatedTypes: readonly string[]
  subparts: ReadonlyArray<{
    name: string
    hasCss: boolean
    hasBrowser: boolean
    hasStory: boolean
  }>
}

const senseRoot = path.resolve(import.meta.dir, '../../../framework/sense')
let cachedStories: Promise<readonly LoadedStory[]> | undefined

function findMatchingBrace(
  source: string,
  openIndex: number
): number {
  let depth = 0
  let inSingle = false
  let inDouble = false
  let inTemplate = false

  for (let i = openIndex; i < source.length; i += 1) {
    const ch = source[i]
    const prev = source[i - 1]

    if (prev === '\\') {
      continue
    }

    if (inSingle) {
      if (ch === "'") {
        inSingle = false
      }
      continue
    }
    if (inDouble) {
      if (ch === '"') {
        inDouble = false
      }
      continue
    }
    if (inTemplate) {
      if (ch === '`') {
        inTemplate = false
      }
      continue
    }

    if (ch === "'") {
      inSingle = true
    } else if (ch === '"') {
      inDouble = true
    } else if (ch === '`') {
      inTemplate = true
    } else if (ch === '{') {
      depth += 1
    } else if (ch === '}') {
      depth -= 1
      if (depth === 0) {
        return i
      }
    }
  }

  return -1
}

function splitTopLevelProps(body: string): string[] {
  const entries: string[] = []
  let current = ''
  let brace = 0
  let paren = 0
  let angle = 0
  let bracket = 0
  let quote = ''

  for (let i = 0; i < body.length; i += 1) {
    const ch = body[i]
    const prev = body[i - 1]

    if (quote) {
      current += ch
      if (ch === quote && prev !== '\\') {
        quote = ''
      }
      continue
    }

    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch
      current += ch
      continue
    }

    if (ch === '{') {
      brace += 1
    } else if (ch === '}') {
      brace = Math.max(0, brace - 1)
    } else if (ch === '(') {
      paren += 1
    } else if (ch === ')') {
      paren = Math.max(0, paren - 1)
    } else if (ch === '[') {
      bracket += 1
    } else if (ch === ']') {
      bracket = Math.max(0, bracket - 1)
    } else if (ch === '<') {
      angle += 1
    } else if (ch === '>' && prev !== '=') {
      angle = Math.max(0, angle - 1)
    }

    if (
      (ch === '\n' || ch === ';') &&
      brace === 0 &&
      paren === 0 &&
      angle === 0 &&
      bracket === 0
    ) {
      const trimmed = current.trim()
      if (trimmed && !trimmed.startsWith('//')) {
        entries.push(trimmed)
      }
      current = ''
      continue
    }

    current += ch
  }

  const tail = current.trim()
  if (tail && !tail.startsWith('//')) {
    entries.push(tail)
  }

  return entries
}

function extractDefaultValues(
  source: string,
  componentName: string
): Map<string, string> {
  const defaults = new Map<string, string>()
  const fnMatch = new RegExp(
    `export\\s+function\\s+${componentName}\\s*\\(\\s*\\{`
  ).exec(source)
  const fallbackMatch =
    fnMatch ?? /export\s+function\s+[A-Z]\w*\s*\(\s*\{/.exec(source)

  if (!fallbackMatch) {
    return defaults
  }

  const openIdx = fallbackMatch.index + fallbackMatch[0].length - 1
  const closeIdx = findMatchingBrace(source, openIdx)

  if (closeIdx === -1) {
    return defaults
  }

  const destructured = source.slice(openIdx + 1, closeIdx)
  let current = ''
  let depth = 0
  let quote = ''

  const pushPart = (raw: string): void => {
    const part = raw.trim()
    if (!part || part.startsWith('...')) {
      return
    }
    const eqIdx = part.indexOf('=')
    if (eqIdx === -1) {
      return
    }
    const left = part.slice(0, eqIdx).trim()
    const key = left.split(':')[0]?.trim()
    const value = part.slice(eqIdx + 1).trim()
    if (key && value) {
      defaults.set(key, value)
    }
  }

  for (let i = 0; i < destructured.length; i += 1) {
    const ch = destructured[i]
    const prev = destructured[i - 1]
    if (quote) {
      current += ch
      if (ch === quote && prev !== '\\') {
        quote = ''
      }
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch
      current += ch
      continue
    }
    if (ch === '{' || ch === '(' || ch === '[') {
      depth += 1
    } else if (ch === '}' || ch === ')' || ch === ']') {
      depth = Math.max(0, depth - 1)
    } else if (ch === ',' && depth === 0) {
      pushPart(current)
      current = ''
      continue
    }
    current += ch
  }

  pushPart(current)
  return defaults
}

function parsePropsFromSource(
  source: string,
  componentName: string
): { props: PropDoc[]; relatedTypes: string[] } {
  const relatedTypes: string[] = []

  for (const match of source.matchAll(
    /export\s+type\s+([A-Z]\w*)\s*=\s*([^\n]+)/g
  )) {
    relatedTypes.push(`type ${match[1]} = ${match[2].trim()}`)
  }

  const preferredRe = new RegExp(
    `export\\s+interface\\s+${componentName}Props(?:\\s+extends\\s+[^{]+)?\\{`
  )
  const interfaceMatch =
    preferredRe.exec(source) ??
    /export\s+interface\s+\w+Props(?:\s+extends\s+[^{]+)?\{/.exec(
      source
    )

  if (!interfaceMatch) {
    return { props: [], relatedTypes }
  }

  const openIdx = interfaceMatch.index + interfaceMatch[0].length - 1
  const closeIdx = findMatchingBrace(source, openIdx)

  if (closeIdx === -1) {
    return { props: [], relatedTypes }
  }

  const body = source.slice(openIdx + 1, closeIdx)
  const defaults = extractDefaultValues(source, componentName)
  const props: PropDoc[] = []

  for (const line of splitTopLevelProps(body)) {
    const clean = line
      .replaceAll(/\/\*[\s\S]*?\*\//g, '')
      .replaceAll(/\/\/[^\n]*/g, '')
      .trim()
    const match =
      /^(['"]?[A-Za-z_$][\w$-]*['"]?)(\?)?\s*:\s*([\s\S]+)$/.exec(
        clean
      )
    if (!match) {
      continue
    }
    const name = match[1].replaceAll(/^['"]|['"]$/g, '')
    const optional = Boolean(match[2])
    const type = match[3]
      .replaceAll(/\s+/g, ' ')
      .replace(/,$/, '')
      .trim()
    const defaultValue = defaults.get(name)

    props.push({
      name,
      type,
      required: !optional && defaultValue === undefined,
      defaultValue
    })
  }

  return { props, relatedTypes }
}

function dedent(text: string): string {
  const lines = text.replaceAll(/^\n+|\n+$/g, '').split('\n')
  const indents = lines
    .filter((line) => line.trim().length > 0)
    .map((line) => line.match(/^(\s*)/)?.[1].length ?? 0)
  const min = indents.length ? Math.min(...indents) : 0
  return lines.map((line) => line.slice(min)).join('\n')
}

function extractStorySnippets(
  storySource: string,
  storyIds: readonly string[]
): Record<string, string> {
  const snippets: Record<string, string> = {}

  for (const id of storyIds) {
    const escaped = id.replaceAll(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const idMatch = new RegExp(`id\\s*:\\s*['"]${escaped}['"]`).exec(
      storySource
    )
    if (!idMatch) {
      continue
    }
    const fromId = storySource.slice(idMatch.index)
    const renderMatch = /render\s*:\s*\(\s*\)\s*=>\s*/.exec(fromId)
    if (!renderMatch) {
      continue
    }

    const start =
      idMatch.index + renderMatch.index + renderMatch[0].length
    const first = storySource[start]

    if (first === '(') {
      let depth = 0
      let quote = ''
      let end = -1
      for (let i = start; i < storySource.length; i += 1) {
        const ch = storySource[i]
        const prev = storySource[i - 1]
        if (quote) {
          if (ch === quote && prev !== '\\') {
            quote = ''
          }
          continue
        }
        if (ch === "'" || ch === '"' || ch === '`') {
          quote = ch
        } else if (ch === '(') {
          depth += 1
        } else if (ch === ')') {
          depth -= 1
          if (depth === 0) {
            end = i
            break
          }
        }
      }
      if (end > start) {
        snippets[id] = dedent(storySource.slice(start + 1, end))
      }
    } else if (first === '{') {
      const end = findMatchingBrace(storySource, start)
      if (end > start) {
        snippets[id] = dedent(storySource.slice(start, end + 1))
      }
    } else {
      const lineEnd = storySource.indexOf('\n', start)
      snippets[id] = (
        lineEnd === -1
          ? storySource.slice(start)
          : storySource.slice(start, lineEnd)
      )
        .replace(/,\s*$/, '')
        .trim()
    }
  }

  return snippets
}

export async function loadAllStories(): Promise<
  readonly LoadedStory[]
> {
  if (!cachedStories) {
    cachedStories = discoverStories()
  }

  return cachedStories
}

async function discoverStories(): Promise<readonly LoadedStory[]> {
  const files = [
    ...new Bun.Glob('**/story.tsx').scanSync(senseRoot)
  ].sort()
  const loaded: LoadedStory[] = []

  for (const rel of files) {
    const normalized = rel.replaceAll('\\', '/')
    const topFolder = normalized.split('/')[0]

    if (
      !topFolder ||
      topFolder === 'bench' ||
      topFolder === 'themes' ||
      topFolder === '_internal'
    ) {
      continue
    }

    const folder = path.posix.dirname(normalized)
    const dirPath = path.join(senseRoot, folder)
    const storyFile = path.join(senseRoot, normalized)
    const indexFile = path.join(dirPath, 'index.tsx')
    const cssFile = path.join(dirPath, 'style.css')
    const browserFile = path.join(dirPath, 'browser.ts')
    const testFile = path.join(dirPath, 'index.test.ts')
    const unitTestFile = path.join(dirPath, 'unit.test.ts')

    const mod = (await import(storyFile)) as {
      meta: StoryMeta
      stories: readonly StoryEntry[]
    }

    if (!mod.meta || !Array.isArray(mod.stories)) {
      continue
    }

    const [
      hasIndex,
      hasCss,
      hasBrowser,
      hasTest,
      hasUnitTest,
      storySource
    ] = await Promise.all([
      Bun.file(indexFile).exists(),
      Bun.file(cssFile).exists(),
      Bun.file(browserFile).exists(),
      Bun.file(testFile).exists(),
      Bun.file(unitTestFile).exists(),
      Bun.file(storyFile).text()
    ])

    let props: PropDoc[] = []
    let relatedTypes: string[] = []

    if (hasIndex) {
      const indexSource = await Bun.file(indexFile).text()
      const parsed = parsePropsFromSource(indexSource, mod.meta.title)
      props = parsed.props
      relatedTypes = parsed.relatedTypes
    }

    const subIndexFiles = [
      ...new Bun.Glob('*/index.tsx').scanSync(dirPath)
    ].sort()
    const subparts = await Promise.all(
      subIndexFiles.map(async (subRel) => {
        const subName = subRel.split('/')[0]
        const subDir = path.join(dirPath, subName)
        const [subCss, subBrowser, subStory] = await Promise.all([
          Bun.file(path.join(subDir, 'style.css')).exists(),
          Bun.file(path.join(subDir, 'browser.ts')).exists(),
          Bun.file(path.join(subDir, 'story.tsx')).exists()
        ])

        return {
          name: subName,
          hasCss: subCss,
          hasBrowser: subBrowser,
          hasStory: subStory
        }
      })
    )

    const storySnippets = extractStorySnippets(
      storySource,
      mod.stories.map((story) => story.id)
    )

    loaded.push({
      folder,
      meta: mod.meta,
      stories: mod.stories,
      props,
      sourcePath: `src/framework/sense/${folder}/index.tsx`,
      storyPath: `src/framework/sense/${folder}/story.tsx`,
      hasCss,
      hasBrowser,
      hasTests: hasTest || hasUnitTest,
      storySnippets,
      relatedTypes,
      subparts
    })
  }

  loaded.sort((a, b) => a.meta.title.localeCompare(b.meta.title))

  return loaded
}

export function groupStories(
  items: readonly LoadedStory[]
): ReadonlyArray<{ group: string; items: readonly LoadedStory[] }> {
  const byGroup = new Map<string, LoadedStory[]>()

  for (const item of items) {
    const bucket = byGroup.get(item.meta.group) ?? []
    bucket.push(item)
    byGroup.set(item.meta.group, bucket)
  }

  return [...byGroup.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([group, groupItems]) => ({ group, items: groupItems }))
}

export function findStory(
  items: readonly LoadedStory[],
  id: string
): LoadedStory | undefined {
  return items.find(
    (item) =>
      item.meta.id === id ||
      item.folder.toLowerCase() === id.toLowerCase()
  )
}
