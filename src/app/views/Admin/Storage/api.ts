import { sql } from '#database'
import { deleteUpload } from '#uploads'
import { requireAdmin } from '../../../lib/auth.ts'
import { logAuditEvent } from '../api.ts'
import { redirectWithNotice } from '../types.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function deleteUploadAction({ data }: ActionContext): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/storage', { error: 'Administrator access required.' })
  }

  const rawId = typeof data.upload_id === 'string' ? data.upload_id.trim() : ''
  const id = Number(rawId)
  if (!Number.isInteger(id) || id <= 0) {
    return redirectWithNotice('/admin/storage', { error: 'Invalid upload ID.' })
  }

  const [rows] = await sql<{ id: number; key: string; filename: string; size: number; mime_type: string }>`
    SELECT id, key, filename, size, mime_type FROM uploads WHERE id = ${id} LIMIT 1
  `
  const target = rows?.[0]
  if (!target) {
    return redirectWithNotice('/admin/storage', { saved: 'File was already removed.' })
  }

  await sql`DELETE FROM uploads WHERE id = ${id}`

  let fileRemoved = false
  try {
    fileRemoved = await deleteUpload(target.key)
  } catch {
    fileRemoved = false
  }

  await logAuditEvent({
    actor: admin,
    action: 'storage.deleted',
    category: 'storage',
    targetType: 'upload',
    targetId: String(target.id),
    targetLabel: target.filename,
    summary: `Deleted upload ${target.filename} (${target.mime_type}).`,
    metadata: { key: target.key, size: target.size, fileRemoved }
  })

  return redirectWithNotice('/admin/storage', {
    saved: `Deleted ${target.filename}.`
  })
}
