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

export interface LoadedStory {
  folder: string
  meta: StoryMeta
  stories: readonly StoryEntry[]
}

const senseRoot = path.resolve(import.meta.dir, '..')
let cachedStories: Promise<readonly LoadedStory[]> | undefined

export async function loadAllStories(): Promise<readonly LoadedStory[]> {
  if (!cachedStories) {
    cachedStories = discoverStories()
  }

  return cachedStories
}

async function discoverStories(): Promise<readonly LoadedStory[]> {
  const files = [...new Bun.Glob('*/story.tsx').scanSync(senseRoot)].sort()
  const loaded: LoadedStory[] = []

  for (const rel of files) {
    const folder = rel.split('/')[0]

    if (!folder || folder === 'bench' || folder === 'themes' || folder === '_internal') {
      continue
    }

    const mod = (await import(path.join(senseRoot, rel))) as {
      meta: StoryMeta
      stories: readonly StoryEntry[]
    }

    if (mod.meta && Array.isArray(mod.stories)) {
      loaded.push({ folder, meta: mod.meta, stories: mod.stories })
    }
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
