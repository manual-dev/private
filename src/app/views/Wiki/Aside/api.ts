import { RecordId, getSession, idStr, surql } from '#database'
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

  const db = await getSession()
  await db
    .query(surql`
      UPDATE ${new RecordId('wiki_page', pageId)}
      SET status = 'verified', updated_at = ${new Date()}
    `)
    .collect()
}

export async function updateWikiPageMeta({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const pageId = idStr(str(data.pageId))
  if (!pageId) return

  const db = await getSession()
  const pageRec = new RecordId('wiki_page', pageId)
  const rawFolder = str(data.folder)
  const rawStatus = str(data.status) as WikiStatus
  const now = new Date()

  if (rawFolder && VALID_FOLDERS.has(rawFolder)) {
    await db
      .query(surql`
        UPDATE ${pageRec} SET folder = ${rawFolder}, updated_at = ${now}
      `)
      .collect()
  }

  if (rawStatus && VALID_STATUSES.has(rawStatus)) {
    await db
      .query(surql`
        UPDATE ${pageRec} SET status = ${rawStatus}, updated_at = ${now}
      `)
      .collect()
  }
}

export async function duplicateWikiPage({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const pageId = idStr(str(data.pageId))
  if (!pageId) return

  const db = await getSession()
  const [rows] = await db
    .query<
      [
        Array<{
          title: string
          folder?: string
          banner?: string
          body?: string
        }>
      ]
    >(surql`
      SELECT title, folder, banner, body FROM ${new RecordId('wiki_page', pageId)} LIMIT 1
    `)
    .collect()
  const page = rows?.[0]
  if (!page) return

  const newId = `${slugify(page.title)}-copy-${Date.now().toString(36)}`
  const now = new Date()
  const newRec = new RecordId('wiki_page', newId)
  const authorRec = new RecordId('user', user.id)
  const body = page.body ?? ''

  await db
    .query(surql`
      CREATE ${newRec} CONTENT {
        slug: ${newId},
        title: ${`${page.title} (Copy)`},
        folder: ${page.folder ?? FOLDERS[0]},
        author: ${authorRec},
        status: 'draft',
        pinned: false,
        banner: ${page.banner ?? ''},
        updated_at: ${now},
        created_at: ${now},
        is_custom: true,
        rev: 1,
        body: ${body}
      };
      CREATE ${new RecordId('wiki_revision', `${newId}_r1`)} CONTENT {
        rev_id: 'r1',
        page: ${newRec},
        rev_order: 1,
        author: ${authorRec},
        note: ${`Duplicated from ${pageId}`},
        body: ${body},
        created_at: ${now}
      };
      RELATE ${authorRec}->edited->${newRec} SET summary = ${`Duplicated from ${pageId}`}, rev = 1;
    `)
    .collect()
}

export async function deleteWikiPage({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const pageId = idStr(str(data.pageId))
  if (!pageId) return

  const db = await getSession()
  const [countRows] = await db
    .query<[Array<{ cnt?: number }>]>(surql`
      SELECT count() AS cnt FROM wiki_page GROUP ALL
    `)
    .collect()
  if (Number(countRows?.[0]?.cnt ?? 0) <= 1) return

  await db
    .query(surql`DELETE ${new RecordId('wiki_page', pageId)}`)
    .collect()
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

  const db = await getSession()
  const [targetRows, sourceRows] = await db
    .query<[Array<{ title: string }>, Array<{ body: string }>]>(surql`
      SELECT title FROM ${new RecordId('wiki_page', targetPageId)} LIMIT 1;
      SELECT body FROM ${new RecordId('wiki_page', sourcePageId)} LIMIT 1;
    `)
    .collect()

  const target = targetRows?.[0]
  const source = sourceRows?.[0]
  if (!target || !source) return

  const nextBody = linkPlainMention(
    source.body ?? '',
    target.title ?? ''
  )
  if (!nextBody) return

  await db
    .query(surql`
      UPDATE ${new RecordId('wiki_page', sourcePageId)}
      SET body = ${nextBody}, updated_at = ${new Date()}
    `)
    .collect()
}
