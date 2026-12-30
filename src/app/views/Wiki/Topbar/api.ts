import { constants } from 'node:http2'
import { getContext, getRefererPath } from '#context'
import { sql } from '#database'

import type { ActionContext } from '../../../../framework/jsx.ts'

const WIKI_FONT_COOKIE = 'wk_font'
const COOKIE_MAX_AGE = 31536000

export async function togglePinWikiPage({
  data
}: ActionContext): Promise<void> {
  const pageId =
    typeof data.pageId === 'string' ? data.pageId.trim() : ''
  if (!pageId) return

  await sql`
    UPDATE wiki_pages SET pinned = CASE WHEN pinned = 1 THEN 0 ELSE 1 END
    WHERE id = ${pageId}
  `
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
