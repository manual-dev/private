import { RecordId, getOrm, idStr } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : ''
}

export async function submitMarketplaceOffer({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const listingId = idStr(str(data.listingId))
  const text = str(data.text).slice(0, 400)
  if (!listingId || !text) return

  const amount = Number(data.amountUsd ?? 0)
  const amountUsd =
    Number.isFinite(amount) && amount > 0 ? Math.round(amount) : 0

  const db = await getOrm()
  await db
    .relate(
      'offered',
      new RecordId('user', user.id),
      new RecordId('marketplace_listing', listingId)
    )
    .set({
      amount: amountUsd,
      message: text,
      status: 'pending',
      created_at: new Date()
    })
}
