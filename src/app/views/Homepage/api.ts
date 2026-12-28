import { sql } from '#database'
import type { ActionContext } from '../../../framework/jsx.ts'

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function toggleHomeSaved({
  data
}: ActionContext): Promise<void> {
  const itemId = str(data.itemId).slice(0, 120)
  if (!itemId) return

  const [rows] = await sql<{ item_id: string }>`
    SELECT item_id FROM homepage_saved WHERE item_id = ${itemId} LIMIT 1
  `
  if (rows[0]) {
    await sql`DELETE FROM homepage_saved WHERE item_id = ${itemId}`
    return
  }
  await sql`INSERT INTO homepage_saved (item_id) VALUES (${itemId})`
}

export async function markHomeCatchupDone({
  data
}: ActionContext): Promise<void> {
  const itemId = str(data.itemId).slice(0, 120)
  if (!itemId) return

  await sql`INSERT OR IGNORE INTO homepage_catchup_done (item_id) VALUES (${itemId})`
}

export async function clearHomeCatchup({
  data
}: ActionContext): Promise<void> {
  const raw = str(data.itemIds)
  if (!raw) return

  const ids = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 50)
  for (const id of ids) {
    await sql`INSERT OR IGNORE INTO homepage_catchup_done (item_id) VALUES (${id})`
  }
}
