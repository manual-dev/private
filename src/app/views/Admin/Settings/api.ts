import { requireAdmin } from '../../../lib/auth.ts'
import { redirectWithNotice } from '../shared/audit.ts'
import { saveSettingsFromDb } from '../shared/settings.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

function safeReturnPath(raw: unknown, sectionKey: string): string {
  const value = typeof raw === 'string' ? raw.trim() : ''
  if (value.startsWith('/admin/settings') && !value.startsWith('//')) {
    return value.split('?')[0] || '/admin/settings'
  }
  return sectionKey ? `/admin/settings/${sectionKey}` : '/admin/settings'
}

function safeReturnQuery(raw: unknown): Record<string, string> | undefined {
  const value = typeof raw === 'string' ? raw.trim() : ''
  if (!value || !value.includes('?')) return undefined
  const idx = value.indexOf('?')
  const params = new URLSearchParams(value.slice(idx + 1))
  const q = params.get('q')?.trim()
  return q ? { q } : undefined
}

export async function saveSettingsAction({ data }: ActionContext): Promise<Response> {
  const admin = await requireAdmin()
  if (!admin) {
    return redirectWithNotice('/admin/settings', { error: 'Administrator access required.' })
  }

  const sectionKey = typeof data.section === 'string' ? data.section.trim() : ''
  const target = safeReturnPath(data.return_to, sectionKey)
  const extra = safeReturnQuery(data.return_to)

  const result = await saveSettingsFromDb(sectionKey, data, admin)
  if ('error' in result) {
    return redirectWithNotice(target, { error: result.error }, extra)
  }

  return redirectWithNotice(
    target,
    {
      saved:
        result.changedLabels.length === 0
          ? 'Already up to date.'
          : `Saved ${result.changedLabels.join(', ')}.`
    },
    extra
  )
}
