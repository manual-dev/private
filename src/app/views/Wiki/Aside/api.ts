import { asRoot, recordId, surql, surqlOne } from '#database'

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

  await asRoot(() =>
    surql`
      UPDATE ${recordId('wiki_page', pageId)} SET status = 'verified', updated_at = ${todayIso()}
    `
  )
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
    await asRoot(() =>
      surql`
        UPDATE ${recordId('wiki_page', pageId)} SET folder = ${rawFolder}, updated_at = ${todayIso()}
      `
    )
  }

  const rawStatus = str(data.status) as WikiStatus
  if (rawStatus && VALID_STATUSES.has(rawStatus)) {
    await asRoot(() =>
      surql`
        UPDATE ${recordId('wiki_page', pageId)} SET status = ${rawStatus}, updated_at = ${todayIso()}
      `
    )
  }
}

export async function duplicateWikiPage({
  data
}: ActionContext): Promise<void> {
  const pageId = str(data.pageId)
  if (!pageId) {
    return
  }

  const [page] = await surqlOne<{
    title: string
    folder?: string
    banner?: string
    body?: string
  }>`
    SELECT title, folder, banner, body FROM ${recordId('wiki_page', pageId)} LIMIT 1
  `
  if (!page) {
    return
  }

  const newId = `${slugify(page.title)}-copy-${Date.now().toString(36)}`
  const date = todayIso()
  const newRec = recordId('wiki_page', newId)
  const authorRec = recordId('user', CURRENT_USER_ID)
  await asRoot(async () => {
    await surql`
      CREATE ${newRec} CONTENT {
        slug: ${newId},
        title: ${`${page.title} (Copy)`},
        folder: ${page.folder ?? FOLDERS[0]},
        author: ${authorRec},
        author_id: ${CURRENT_USER_ID},
        status: 'draft',
        pinned: false,
        banner: ${page.banner ?? ''},
        updated_at: ${date},
        is_custom: true,
        body: ${page.body ?? ''}
      }
    `
    await surql`
      CREATE ${recordId('wiki_revision', `${newId}_r1`)} CONTENT {
        rev_id: 'r1',
        page: ${newRec},
        page_id: ${newId},
        rev_order: 1,
        date: ${date},
        author: ${authorRec},
        author_id: ${CURRENT_USER_ID},
        note: ${`Duplicated from ${pageId}`},
        body: ''
      }
    `
    await surql`RELATE ${authorRec}->edited->${newRec} SET summary = ${`Duplicated from ${pageId}`}, rev = 1`
  })
}

export async function deleteWikiPage({
  data
}: ActionContext): Promise<void> {
  const pageId = str(data.pageId)
  if (!pageId) {
    return
  }

  const [countRows] = await surql<{
    cnt: number
  }>`SELECT count() AS cnt FROM wiki_page GROUP ALL`
  if (Number(countRows[0]?.cnt ?? 0) <= 1) {
    return
  }

  await asRoot(() => surql`DELETE ${recordId('wiki_page', pageId)}`)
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

  const [[target], [source]] = await Promise.all([
    surqlOne<{
      title: string
    }>`SELECT title FROM ${recordId('wiki_page', targetPageId)} LIMIT 1`,
    surqlOne<{
      body: string
    }>`SELECT body FROM ${recordId('wiki_page', sourcePageId)} LIMIT 1`
  ])
  if (!target || !source) {
    return
  }

  const nextBody = linkPlainMention(
    source.body ?? '',
    target.title ?? ''
  )
  if (!nextBody) {
    return
  }

  await asRoot(() =>
    surql`
      UPDATE ${recordId('wiki_page', sourcePageId)} SET body = ${nextBody}, updated_at = ${todayIso()}
    `
  )
}
