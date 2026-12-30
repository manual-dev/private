import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const CURRENT_USER_ID = 'nina'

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
  rfc: '> [!NOTE]\n> Status: Draft · Owner: @nalvarez\n\n## Context\n\nWhat problem are we trying to solve?\n\n## Proposal\n\nDescribe the recommended approach clearly.\n\n## Alternatives considered\n\n| Option | Pros | Trade-offs |\n| --- | --- | --- |\n| Option A | Simple | Limited flexibility |\n| Option B | Scalable | More moving parts |\n\n## Decision\n\nRecord the final call and link affected docs.',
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
  const title = (
    typeof data.title === 'string' ? data.title.trim() : ''
  ).slice(0, 140)
  if (!title) return

  const rawFolder =
    typeof data.folder === 'string' ? data.folder.trim() : ''
  const folder = VALID_FOLDERS.has(rawFolder) ? rawFolder : FOLDERS[0]
  const rawStatus =
    typeof data.status === 'string' ? data.status.trim() : ''
  const status = VALID_STATUSES.has(rawStatus) ? rawStatus : 'draft'
  const rawTemplate =
    typeof data.template === 'string' ? data.template.trim() : ''
  const body =
    PAGE_TEMPLATE_BODIES[rawTemplate] ?? PAGE_TEMPLATE_BODIES.blank

  const baseId = slugify(title)
  const [existing] = await sql<{ id: string }>`
    SELECT id FROM wiki_pages WHERE id = ${baseId} LIMIT 1
  `
  const id = existing[0]
    ? `${baseId}-${Date.now().toString(36)}`
    : baseId
  const date = new Date().toISOString().slice(0, 10)

  await sql`
    INSERT INTO wiki_pages (id, title, folder, author_id, status, pinned, banner, updated_at, is_custom, body)
    VALUES (${id}, ${title}, ${folder}, ${CURRENT_USER_ID}, ${status}, 0, '', ${date}, 1, ${body})
  `
  await sql`
    INSERT INTO wiki_revisions (id, page_id, rev_order, date, author_id, note, body)
    VALUES ('r1', ${id}, 1, ${date}, ${CURRENT_USER_ID}, 'Created page', '')
  `
}
