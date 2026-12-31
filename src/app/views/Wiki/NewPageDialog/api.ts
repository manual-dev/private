import { RecordId, getOrm, idStr } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

const FOLDERS = [
  'Start Here',
  'Community Norms',
  'Design System',
  'Engineering',
  'Events & Ops'
]

const VALID_FOLDERS = new Set<string>(FOLDERS)
const VALID_STATUSES = new Set(['verified', 'stale', 'draft'])

const PAGE_TEMPLATE_BODIES: Record<string, string> = {
  blank:
    'Start writing here. Link related docs with `[[Page Title]]`.\n\n## Overview\n\n',
  guide:
    '> [!TIP]\n> Summarize what a reader will finish in one sentence.\n\n## Prerequisites\n\n- List anything needed before starting\n\n## Steps\n\n- [ ] First concrete step\n- [ ] Second concrete step\n- [ ] Verify the result\n\n## Related docs\n\nSee [[Welcome to Tempo Handbook]].',
  rfc: '> [!NOTE]\n> Status: Draft\n\n## Context\n\nWhat problem are we trying to solve?\n\n## Proposal\n\nDescribe the recommended approach clearly.\n\n## Alternatives considered\n\n| Option | Pros | Trade-offs |\n| --- | --- | --- |\n| Option A | Simple | Limited flexibility |\n| Option B | Scalable | More moving parts |\n\n## Decision\n\nRecord the final call and link affected docs.',
  runbook:
    '> [!WARNING]\n> Confirm each step in order before closing out.\n\n## Preparation\n\n- [ ] Confirm owner and backup contact\n- [ ] Verify permissions and links\n\n## Execution\n\n- [ ] Step one\n- [ ] Step two\n\n## Follow-up\n\nDocument what changed and link back to [[Welcome to Tempo Handbook]].'
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replaceAll(/[^a-z0-9]+/g, '-')
      .replaceAll(/^-+|-+$/g, '') || 'section'
  )
}

export async function createWikiPage({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const title = (
    typeof data.title === 'string' ? data.title.trim() : ''
  ).slice(0, 140)
  if (!title) return

  const rawFolder =
    typeof data.folder === 'string' ? data.folder.trim() : ''
  const folder = VALID_FOLDERS.has(rawFolder) ? rawFolder : FOLDERS[0]
  const rawStatus =
    typeof data.status === 'string' ? data.status.trim() : ''
  const status = (
    VALID_STATUSES.has(rawStatus) ? rawStatus : 'draft'
  ) as 'verified' | 'stale' | 'draft'
  const rawTemplate =
    typeof data.template === 'string' ? data.template.trim() : ''
  const body =
    PAGE_TEMPLATE_BODIES[rawTemplate] ?? PAGE_TEMPLATE_BODIES.blank

  const db = await getOrm()
  const baseId = slugify(title)
  const [existing] = await db
    .select(new RecordId('wiki_page', baseId))
    .return((p) => ({ id: p.id }))
  const id = idStr(existing?.id)
    ? `${baseId}-${Date.now().toString(36)}`
    : baseId
  const now = new Date()
  const pageRec = new RecordId('wiki_page', id)
  const authorRec = new RecordId('user', user.id)

  await db.create('wiki_page', id).content({
    slug: id,
    title,
    folder,
    author: authorRec,
    status,
    pinned: false,
    banner: '',
    updated_at: now,
    created_at: now,
    is_custom: true,
    rev: 1,
    body
  })
  await db
    .create('wiki_revision', `${id}_r1`)
    .content({
      rev_id: 'r1',
      page: pageRec,
      rev_order: 1,
      author: authorRec,
      note: 'Created page',
      body,
      created_at: now
    })
  await db
    .relate('edited', authorRec, pageRec)
    .set({ summary: 'Created page', rev: 1, created_at: now })
}
