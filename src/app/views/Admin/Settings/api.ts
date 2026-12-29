import { requireAdmin } from '../../../lib/auth.ts'
import { saveSingleSettingFromDb } from '../shared/settings.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export async function saveSettingAction({ data }: ActionContext) {
  const admin = await requireAdmin()
  if (!admin) {
    return { ok: false, error: 'Administrator access required.' }
  }

  const key = typeof data.key === 'string' ? data.key.trim() : ''
  const result = await saveSingleSettingFromDb(key, data.value, admin)
  if ('error' in result) {
    return { ok: false, key, error: result.error }
  }

  return {
    ok: true,
    key: result.key,
    value: result.value,
    changed: result.changed,
    section: result.section,
    status: result.status
  }
}
