import { RecordId, count, getOrm, idStr } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

type WikiStatus = 'verified' | 'stale' | 'draft'

const FOLDERS: string[] = [
  'Start Here',
  'Community Norms',
  'Design System',
  'Engineering',
  'Events & Ops'
]
const VALID_STATUSES = new Set<WikiStatus>([
  'verified',
  'stale',
  'draft'
])
const VALID_FOLDERS = new Set<string>(FOLDERS)
const SLUG_NON_ALNUM_RE = /[^a-z0-9]+/g
const SLUG_EDGE_RE = /^-+|-+$/g

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(SLUG_NON_ALNUM_RE, '-')
      .replace(SLUG_EDGE_RE, '') || 'section'
  )
}

export async function verifyWikiPage({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const pageId = idStr(str(data.pageId))
  if (!pageId) return

  const db = await getOrm()
  await db
    .update(new RecordId('wiki_page', pageId))
    .set({ status: 'verified', updated_at: new Date() })
}

export async function updateWikiPageMeta({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const pageId = idStr(str(data.pageId))
  if (!pageId) return

  const db = await getOrm()
  const pageRec = new RecordId('wiki_page', pageId)
  const rawFolder = str(data.folder)
  const rawStatus = str(data.status) as WikiStatus
  const now = new Date()

  if (rawFolder && VALID_FOLDERS.has(rawFolder)) {
    await db.update(pageRec).set({ folder: rawFolder, updated_at: now })
  }

  if (rawStatus && VALID_STATUSES.has(rawStatus)) {
    await db.update(pageRec).set({ status: rawStatus, updated_at: now })
  }
}

export async function duplicateWikiPage({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const pageId = idStr(str(data.pageId))
  if (!pageId) return

  const db = await getOrm()
  const [page] = await db
    .select(new RecordId('wiki_page', pageId))
    .return((p) => ({
      title: p.title,
      folder: p.folder,
      banner: p.banner,
      body: p.body
    }))
  if (!page) return

  const newId = `${slugify(page.title)}-copy-${Date.now().toString(36)}`
  const now = new Date()
  const newRec = new RecordId('wiki_page', newId)
  const authorRec = new RecordId('user', user.id)
  const body = page.body ?? ''

  await db.create('wiki_page', newId).content({
    slug: newId,
    title: `${page.title} (Copy)`,
    folder: page.folder ?? FOLDERS[0],
    author: authorRec,
    status: 'draft',
    pinned: false,
    banner: page.banner ?? '',
    updated_at: now,
    created_at: now,
    is_custom: true,
    rev: 1,
    body
  })
  await db
    .create('wiki_revision', `${newId}_r1`)
    .content({
      rev_id: 'r1',
      page: newRec,
      rev_order: 1,
      author: authorRec,
      note: `Duplicated from ${pageId}`,
      body,
      created_at: now
    })
  await db
    .relate('edited', authorRec, newRec)
    .set({
      summary: `Duplicated from ${pageId}`,
      rev: 1,
      created_at: now
    })
}

export async function deleteWikiPage({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const pageId = idStr(str(data.pageId))
  if (!pageId) return

  const db = await getOrm()
  const [countRow] = await db
    .select('wiki_page')
    .groupAll()
    .return((p) => ({ cnt: count(p.id) }))
  if (Number(countRow?.cnt ?? 0) <= 1) return

  await db.delete(new RecordId('wiki_page', pageId))
}

function linkPlainMention(
  body: string,
  targetTitle: string
): string | null {
  if (!targetTitle || targetTitle.length < 2) {
    return null
  }
  const needle = targetTitle.toLowerCase()
  const lines = body.split('\n')
  let inFence = false
  let replaced = false

  const nextLines = lines.map((line) => {
    if (line.trim().startsWith('```')) {
      inFence = !inFence
      return line
    }
    if (replaced || inFence) {
      return line
    }

    let out = ''
    let idx = 0
    while (idx < line.length) {
      const ch = line[idx]
      if (ch === '[' && line[idx + 1] === '[') {
        const end = line.indexOf(']]', idx + 2)
        if (end !== -1) {
          out += line.slice(idx, end + 2)
          idx = end + 2
          continue
        }
      }
      if (ch === '`') {
        const end = line.indexOf('`', idx + 1)
        if (end !== -1) {
          out += line.slice(idx, end + 1)
          idx = end + 1
          continue
        }
      }
      if (
        !replaced &&
        line.slice(idx, idx + targetTitle.length).toLowerCase() ===
          needle
      ) {
        const matched = line.slice(idx, idx + targetTitle.length)
        out +=
          matched === targetTitle
            ? `[[${targetTitle}]]`
            : `[[${targetTitle}|${matched}]]`
        idx += targetTitle.length
        replaced = true
        continue
      }
      out += ch
      idx += 1
    }
    return out
  })

  return replaced ? nextLines.join('\n') : null
}

export async function linkWikiMention({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const targetPageId = idStr(str(data.targetPageId))
  const sourcePageId = idStr(str(data.sourcePageId))
  if (
    !targetPageId ||
    !sourcePageId ||
    targetPageId === sourcePageId
  ) {
    return
  }

  const db = await getOrm()
  const [[target], [source]] = await db.batch(
    db
      .select(new RecordId('wiki_page', targetPageId))
      .return((p) => ({ title: p.title })),
    db
      .select(new RecordId('wiki_page', sourcePageId))
      .return((p) => ({ body: p.body }))
  )
  if (!target || !source) return

  const nextBody = linkPlainMention(
    source.body ?? '',
    target.title ?? ''
  )
  if (!nextBody) return

  await db
    .update(new RecordId('wiki_page', sourcePageId))
    .set({ body: nextBody, updated_at: new Date() })
}
