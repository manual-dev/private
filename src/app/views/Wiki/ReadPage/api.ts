import { asRoot, recordId, surql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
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
