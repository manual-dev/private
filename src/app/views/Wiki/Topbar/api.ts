import { constants } from 'node:http2'
import { getContext, getRefererPath } from '#context'
import { RecordId, getOrm, idStr } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

const WIKI_FONT_COOKIE = 'wk_font'
const COOKIE_MAX_AGE = 31536000

export async function togglePinWikiPage({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const pageId = idStr(
    typeof data.pageId === 'string' ? data.pageId.trim() : ''
  )
  if (!pageId) return

  const db = await getOrm()
  const pageRec = new RecordId('wiki_page', pageId)
  const [page] = await db
    .select(pageRec)
    .return((p) => ({ pinned: p.pinned }))
  await db
    .update(pageRec)
    .set({ pinned: !Boolean(page?.pinned) })
}

export function toggleWikiFont({ data }: ActionContext): Response {
  const { request } = getContext()
  const next = data.current === 'serif' ? 'sans' : 'serif'
  return new Response(null, {
    status: constants.HTTP_STATUS_SEE_OTHER,
    headers: {
      'Location': getRefererPath(request),
      'Set-Cookie': `${WIKI_FONT_COOKIE}=${next}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax; HttpOnly`
    }
  })
}
