import { getContext, getRefererPath } from '#context'
import { sql } from '#database'

import { constants } from 'node:http2'

import { slugify, toggleTaskInMarkdown } from './markdownUtils.ts'
import { CURRENT_USER_ID, FOLDERS, PAGE_TEMPLATES } from './meta.ts'

import type { ActionContext } from '../../../framework/jsx.ts'
import type {
  WikiMember,
  WikiPage,
  WikiRevision,
  WikiStatus,
  WikiTemplateId
} from './types.ts'

interface MemberRow {
  id: string
  name: string
  handle: string
  role: string
  bio: string
  avatar: string
  illus: number
}

interface PageRow {
  id: string
  title: string
  folder: string
  author_id: string
  status: WikiStatus
  pinned: number
  banner: string
  updated_at: string
  is_custom: number
  body: string
}

interface RevisionRow {
  id: string
  page_id: string
  rev_order: number
  date: string
  author_id: string
  note: string
  body: string
}

function mapMember(row: MemberRow): WikiMember {
  return {
    id: row.id,
    name: row.name,
    handle: row.handle,
    role: row.role,
    bio: row.bio,
    avatar: row.avatar,
    illus: row.illus === 1
  }
}

function mapRevision(row: RevisionRow): WikiRevision {
  return {
    id: row.id,
    date: row.date,
    authorId: row.author_id,
    note: row.note,
    body: row.body
  }
}

function mapPage(row: PageRow, revisions: WikiRevision[]): WikiPage {
  return {
    id: row.id,
    title: row.title,
    folder: row.folder,
    authorId: row.author_id,
    status: row.status,
    pinned: row.pinned === 1,
    banner: row.banner,
    updatedAt: row.updated_at,
    isCustom: row.is_custom === 1,
    body: row.body,
    revisions
  }
}

export async function listWikiMembers(): Promise<Record<string, WikiMember>> {
  const [rows, err] = await sql<MemberRow>`SELECT * FROM wiki_members`
  if (err) {
    throw err
  }
  const map: Record<string, WikiMember> = {}
  for (const row of rows) {
    map[row.id] = mapMember(row)
  }
  return map
}

export async function listWikiPages(): Promise<WikiPage[]> {
  const [[pageRows, pageErr], [revRows, revErr]] = await Promise.all([
    sql<PageRow>`SELECT * FROM wiki_pages ORDER BY title ASC`,
    sql<RevisionRow>`SELECT * FROM wiki_revisions ORDER BY page_id ASC, rev_order ASC`
  ])
  if (pageErr) {
    throw pageErr
  }
  if (revErr) {
    throw revErr
  }

  const revMap = new Map<string, WikiRevision[]>()
  for (const rev of revRows) {
    const list = revMap.get(rev.page_id) ?? []
    list.push(mapRevision(rev))
    revMap.set(rev.page_id, list)
  }

  return pageRows.map((row) => mapPage(row, revMap.get(row.id) ?? []))
}

export async function listRecentWikiPages(limit = 5): Promise<WikiPage[]> {
  const [pageRows, pageErr] = await sql<PageRow>`
    SELECT * FROM wiki_pages ORDER BY updated_at DESC, title ASC LIMIT ${limit}
  `
  if (pageErr) {
    throw pageErr
  }
  return pageRows.map((row) => mapPage(row, []))
}

export async function getWikiPageById(id: string): Promise<WikiPage | null> {
  const [[pageRows, pageErr], [revRows, revErr]] = await Promise.all([
    sql<PageRow>`SELECT * FROM wiki_pages WHERE id = ${id} LIMIT 1`,
    sql<RevisionRow>`SELECT * FROM wiki_revisions WHERE page_id = ${id} ORDER BY rev_order ASC`
  ])
  if (pageErr) {
    throw pageErr
  }
  if (revErr) {
    throw revErr
  }
  if (!pageRows[0]) {
    return null
  }
  return mapPage(pageRows[0], revRows.map(mapRevision))
}

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

const VALID_STATUSES = new Set<WikiStatus>(['verified', 'stale', 'draft'])
const VALID_FOLDERS = new Set<string>(FOLDERS)

export async function createWikiPage({
  data
}: ActionContext): Promise<void> {
  const title = str(data.title).slice(0, 140)
  if (!title) return

  const rawFolder = str(data.folder)
  const folder = VALID_FOLDERS.has(rawFolder) ? rawFolder : FOLDERS[0]!
  const rawStatus = str(data.status) as WikiStatus
  const status: WikiStatus = VALID_STATUSES.has(rawStatus)
    ? rawStatus
    : 'draft'
  const rawTemplate = str(data.template) as WikiTemplateId
  const template =
    rawTemplate in PAGE_TEMPLATES ? PAGE_TEMPLATES[rawTemplate] : PAGE_TEMPLATES.blank

  const baseId = slugify(title)
  const [existing] = await sql<{ id: string }>`
    SELECT id FROM wiki_pages WHERE id = ${baseId} LIMIT 1
  `
  const id = existing[0] ? `${baseId}-${Date.now().toString(36)}` : baseId
  const date = todayIso()

  await sql`
    INSERT INTO wiki_pages (id, title, folder, author_id, status, pinned, banner, updated_at, is_custom, body)
    VALUES (${id}, ${title}, ${folder}, ${CURRENT_USER_ID}, ${status}, 0, '', ${date}, 1, ${template.body})
  `
  await sql`
    INSERT INTO wiki_revisions (id, page_id, rev_order, date, author_id, note, body)
    VALUES ('r1', ${id}, 1, ${date}, ${CURRENT_USER_ID}, 'Created page', '')
  `
}

export async function saveWikiRevision({
  data
}: ActionContext): Promise<void> {
  const pageId = str(data.pageId)
  const note = str(data.note).slice(0, 200) || 'Saved revision'
  if (!pageId) return

  const [pages] = await sql<{ title: string; body: string }>`
    SELECT title, body FROM wiki_pages WHERE id = ${pageId} LIMIT 1
  `
  if (!pages[0]) return

  const nextTitle = str(data.title).slice(0, 140) || pages[0].title
  const nextBody =
    typeof data.body === 'string' && data.body.length <= 100000
      ? data.body
      : pages[0].body
  const [revRows] = await sql<{ max_order: number | null; cnt: number }>`
    SELECT MAX(rev_order) AS max_order, COUNT(*) AS cnt FROM wiki_revisions WHERE page_id = ${pageId}
  `
  const nextOrder = Number(revRows[0]?.max_order ?? 0) + 1
  const prevRevId = `r${nextOrder}`
  const date = todayIso()

  await sql`
    UPDATE wiki_revisions SET body = ${pages[0].body}
    WHERE page_id = ${pageId} AND rev_order = ${Number(revRows[0]?.max_order ?? 0)} AND body = ''
  `
  await sql`
    UPDATE wiki_pages SET title = ${nextTitle}, body = ${nextBody}, updated_at = ${date}
    WHERE id = ${pageId}
  `
  await sql`
    INSERT INTO wiki_revisions (id, page_id, rev_order, date, author_id, note, body)
    VALUES (${prevRevId}, ${pageId}, ${nextOrder}, ${date}, ${CURRENT_USER_ID}, ${note}, '')
  `
}

export async function verifyWikiPage({
  data
}: ActionContext): Promise<void> {
  const pageId = str(data.pageId)
  if (!pageId) return

  await sql`
    UPDATE wiki_pages SET status = 'verified', updated_at = ${todayIso()}
    WHERE id = ${pageId}
  `
}

export async function togglePinWikiPage({
  data
}: ActionContext): Promise<void> {
  const pageId = str(data.pageId)
  if (!pageId) return

  await sql`
    UPDATE wiki_pages SET pinned = CASE WHEN pinned = 1 THEN 0 ELSE 1 END
    WHERE id = ${pageId}
  `
}

export async function updateWikiPageMeta({
  data
}: ActionContext): Promise<void> {
  const pageId = str(data.pageId)
  if (!pageId) return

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

export async function toggleWikiTask({
  data
}: ActionContext): Promise<void> {
  const pageId = str(data.pageId)
  const taskIndex = Number.parseInt(str(data.taskIndex), 10)
  if (!pageId || !Number.isFinite(taskIndex) || taskIndex < 0) return

  const [rows] = await sql<{ body: string }>`
    SELECT body FROM wiki_pages WHERE id = ${pageId} LIMIT 1
  `
  if (!rows[0]) return

  const nextBody = toggleTaskInMarkdown(rows[0].body, taskIndex)
  await sql`
    UPDATE wiki_pages SET body = ${nextBody}, updated_at = ${todayIso()}
    WHERE id = ${pageId}
  `
}

export async function duplicateWikiPage({
  data
}: ActionContext): Promise<void> {
  const pageId = str(data.pageId)
  if (!pageId) return

  const [rows] = await sql<{
    title: string
    folder: string
    banner: string
    body: string
  }>`
    SELECT title, folder, banner, body FROM wiki_pages WHERE id = ${pageId} LIMIT 1
  `
  if (!rows[0]) return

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
  if (!pageId) return

  const [countRows] = await sql<{ cnt: number }>`SELECT COUNT(*) AS cnt FROM wiki_pages`
  if (Number(countRows[0]?.cnt ?? 0) <= 1) return

  await sql`DELETE FROM wiki_pages WHERE id = ${pageId}`
}

export async function restoreWikiRevision({
  data
}: ActionContext): Promise<void> {
  const pageId = str(data.pageId)
  const revId = str(data.revId)
  if (!pageId || !revId) return

  const [[pageRows], [revRows]] = await Promise.all([
    sql<{ body: string }>`SELECT body FROM wiki_pages WHERE id = ${pageId} LIMIT 1`,
    sql<{ body: string }>`SELECT body FROM wiki_revisions WHERE page_id = ${pageId} AND id = ${revId} LIMIT 1`
  ])
  if (!pageRows[0] || !revRows[0] || !revRows[0].body) return

  const [maxRows] = await sql<{ max_order: number | null }>`
    SELECT MAX(rev_order) AS max_order FROM wiki_revisions WHERE page_id = ${pageId}
  `
  const maxOrder = Number(maxRows[0]?.max_order ?? 0)
  const nextOrder = maxOrder + 1
  const date = todayIso()

  await sql`
    UPDATE wiki_revisions SET body = ${pageRows[0].body}
    WHERE page_id = ${pageId} AND rev_order = ${maxOrder} AND body = ''
  `
  await sql`
    UPDATE wiki_pages SET body = ${revRows[0].body}, updated_at = ${date}
    WHERE id = ${pageId}
  `
  await sql`
    INSERT INTO wiki_revisions (id, page_id, rev_order, date, author_id, note, body)
    VALUES (${`r${nextOrder}`}, ${pageId}, ${nextOrder}, ${date}, ${CURRENT_USER_ID}, ${`Restored ${revId}`}, '')
  `
}

export type WikiReaderFont = 'sans' | 'serif'

const WIKI_FONT_COOKIE = 'wk_font'
const COOKIE_MAX_AGE = 31536000

export function readWikiFont(cookieHeader: string): WikiReaderFont {
  const parts = cookieHeader.split(';')
  for (const part of parts) {
    const [rawKey, ...rest] = part.trim().split('=')
    if (rawKey === WIKI_FONT_COOKIE) {
      const val = decodeURIComponent(rest.join('='))
      return val === 'serif' ? 'serif' : 'sans'
    }
  }
  return 'sans'
}

export function toggleWikiFont({ data }: ActionContext): Response {
  const { request } = getContext()
  const next: WikiReaderFont = data.current === 'serif' ? 'sans' : 'serif'
  return new Response(null, {
    status: constants.HTTP_STATUS_SEE_OTHER,
    headers: {
      'Location': getRefererPath(request),
      'Set-Cookie': `${WIKI_FONT_COOKIE}=${next}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax; HttpOnly`
    }
  })
}

function linkPlainMention(body: string, targetTitle: string): string | null {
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
        line.slice(idx, idx + targetTitle.length).toLowerCase() === needle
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
  if (!targetPageId || !sourcePageId || targetPageId === sourcePageId) return

  const [[targetRows], [sourceRows]] = await Promise.all([
    sql<{ title: string }>`SELECT title FROM wiki_pages WHERE id = ${targetPageId} LIMIT 1`,
    sql<{ body: string }>`SELECT body FROM wiki_pages WHERE id = ${sourcePageId} LIMIT 1`
  ])
  if (!targetRows[0] || !sourceRows[0]) return

  const nextBody = linkPlainMention(sourceRows[0].body, targetRows[0].title)
  if (!nextBody) return

  await sql`
    UPDATE wiki_pages SET body = ${nextBody}, updated_at = ${todayIso()}
    WHERE id = ${sourcePageId}
  `
}

