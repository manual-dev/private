import { sql } from '#database'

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
const CURRENT_USER_ID = 'nina'
const SLUG_NON_ALNUM_RE = /[^a-z0-9]+/g
const SLUG_EDGE_RE = /^-+|-+$/g

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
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
  const pageId = str(data.pageId)
  if (!pageId) {
    return
  }

  await sql`
    UPDATE wiki_pages SET status = 'verified', updated_at = ${todayIso()}
    WHERE id = ${pageId}
  `
}

export async function updateWikiPageMeta({
  data
}: ActionContext): Promise<void> {
  const pageId = str(data.pageId)
  if (!pageId) {
    return
  }

  const rawFolder = str(data.folder)
  if (rawFolder && VALID_FOLDERS.has(rawFolder)) {
    await sql`
      UPDATE wiki_pages SET folder = ${rawFolder}, updated_at = ${todayIso()}
      WHERE id = ${pageId}
    `
  }

  const rawStatus = str(data.status) as WikiStatus
  if (rawStatus && VALID_STATUSES.has(rawStatus)) {
    await sql`
      UPDATE wiki_pages SET status = ${rawStatus}, updated_at = ${todayIso()}
      WHERE id = ${pageId}
    `
  }
}

export async function duplicateWikiPage({
  data
}: ActionContext): Promise<void> {
  const pageId = str(data.pageId)
  if (!pageId) {
    return
  }

  const [rows] = await sql<{
    title: string
    folder: string
    banner: string
    body: string
  }>`
    SELECT title, folder, banner, body FROM wiki_pages WHERE id = ${pageId} LIMIT 1
  `
  if (!rows[0]) {
    return
  }

  const newId = `${slugify(rows[0].title)}-copy-${Date.now().toString(36)}`
  const date = todayIso()
  await sql`
    INSERT INTO wiki_pages (id, title, folder, author_id, status, pinned, banner, updated_at, is_custom, body)
    VALUES (${newId}, ${`${rows[0].title} (Copy)`}, ${rows[0].folder}, ${CURRENT_USER_ID}, 'draft', 0, ${rows[0].banner}, ${date}, 1, ${rows[0].body})
  `
  await sql`
    INSERT INTO wiki_revisions (id, page_id, rev_order, date, author_id, note, body)
    VALUES ('r1', ${newId}, 1, ${date}, ${CURRENT_USER_ID}, ${`Duplicated from ${pageId}`}, '')
  `
}

export async function deleteWikiPage({
  data
}: ActionContext): Promise<void> {
  const pageId = str(data.pageId)
  if (!pageId) {
    return
  }

  const [countRows] = await sql<{
    cnt: number
  }>`SELECT COUNT(*) AS cnt FROM wiki_pages`
  if (Number(countRows[0]?.cnt ?? 0) <= 1) {
    return
  }

  await sql`DELETE FROM wiki_pages WHERE id = ${pageId}`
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
  const targetPageId = str(data.targetPageId)
  const sourcePageId = str(data.sourcePageId)
  if (
    !targetPageId ||
    !sourcePageId ||
    targetPageId === sourcePageId
  ) {
    return
  }

  const [[targetRows], [sourceRows]] = await Promise.all([
    sql<{
      title: string
    }>`SELECT title FROM wiki_pages WHERE id = ${targetPageId} LIMIT 1`,
    sql<{
      body: string
    }>`SELECT body FROM wiki_pages WHERE id = ${sourcePageId} LIMIT 1`
  ])
  if (!targetRows[0] || !sourceRows[0]) {
    return
  }

  const nextBody = linkPlainMention(
    sourceRows[0].body,
    targetRows[0].title
  )
  if (!nextBody) {
    return
  }

  await sql`
    UPDATE wiki_pages SET body = ${nextBody}, updated_at = ${todayIso()}
    WHERE id = ${sourcePageId}
  `
}
