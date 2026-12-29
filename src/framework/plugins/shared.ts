import path from 'node:path'

export const routePattern =
  /^export\s+const\s+route\s*=\s*(['"`])([^'"`]+)\1/m

export function relativeViewDir(
  root: string,
  dir: string
): string | undefined {
  const rel = path.relative(root, dir).replaceAll('\\', '/')

  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    return undefined
  }

  return rel
}

export async function readViewRoute(
  file: string
): Promise<string | undefined> {
  const source = Bun.file(file)

  return (await source.exists())
    ? routePattern.exec(await source.text())?.[2]
    : undefined
}

export function scanFiles(dir: string, pattern: string): string[] {
  try {
    return [...new Bun.Glob(pattern).scanSync(dir)].sort()
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return []
    }

    throw error
  }
}

export const defaultSenseDir = path.resolve(
  import.meta.dir,
  '../sense'
)

export function isSenseBenchEnabled(): boolean {
  if (Bun.env.NODE_ENV === 'production') {
    return false
  }

  return (
    Bun.env.SENSE_BENCH === '1' ||
    Bun.env.NODE_ENV === 'development'
  )
}

export function isSenseDevOnlyFile(file: string): boolean {
  const normalized = file.replaceAll('\\', '/')

  return (
    normalized.includes('/sense/bench/') ||
    normalized.endsWith('/story.tsx') ||
    normalized.endsWith('.unit.test.ts') ||
    normalized.endsWith('.unit.test.tsx') ||
    normalized.endsWith('.test.ts') ||
    normalized.endsWith('.test.tsx')
  )
}
