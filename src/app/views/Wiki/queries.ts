import { sql } from '#database'
import type { WikiMember, WikiPage, WikiRevision, WikiStatus } from './types.ts'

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
  if (err) throw err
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
  if (pageErr) throw pageErr
  if (revErr) throw revErr

  const revMap = new Map<string, WikiRevision[]>()
  for (const rev of revRows) {
    const list = revMap.get(rev.page_id) ?? []
    list.push(mapRevision(rev))
    revMap.set(rev.page_id, list)
  }

  return pageRows.map((row) => mapPage(row, revMap.get(row.id) ?? []))
}

export async function getWikiPageById(id: string): Promise<WikiPage | null> {
  const [[pageRows, pageErr], [revRows, revErr]] = await Promise.all([
    sql<PageRow>`SELECT * FROM wiki_pages WHERE id = ${id} LIMIT 1`,
    sql<RevisionRow>`SELECT * FROM wiki_revisions WHERE page_id = ${id} ORDER BY rev_order ASC`
  ])
  if (pageErr) throw pageErr
  if (revErr) throw revErr
  if (!pageRows[0]) return null
  return mapPage(pageRows[0], revRows.map(mapRevision))
}
