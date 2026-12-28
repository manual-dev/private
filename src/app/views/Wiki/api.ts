import { sql } from '#database'
import type { ActionContext } from '../../../framework/jsx.ts'
import { slugify, toggleTaskInMarkdown } from './markdownUtils.ts'
import { CURRENT_USER_ID, FOLDERS, PAGE_TEMPLATES } from './meta.ts'
import type { WikiStatus, WikiTemplateId } from './types.ts'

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
