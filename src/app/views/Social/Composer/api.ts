import { RecordId, getOrm, type UserSummary } from '#db'
import { getCurrentUser } from '../../../lib/auth.ts'

import type { ActionContext } from '../../../../framework/jsx.ts'

export type ComposerMember = Pick<
  UserSummary,
  'id' | 'name' | 'avatar' | 'online' | 'illustrated'
>

export async function getCurrentSocialUser(): Promise<
  ComposerMember | undefined
> {
  const user = await getCurrentUser()
  if (!user) return undefined
  return {
    id: user.id,
    name: user.name,
    avatar: user.avatar,
    online: user.online,
    illustrated: user.illustrated
  }
}

export async function createSocialPost({
  data
}: ActionContext): Promise<void> {
  const user = await getCurrentUser()
  if (!user) return

  const text = typeof data.text === 'string' ? data.text.trim() : ''
  if (!text) return

  const db = await getOrm()
  const [first] = await db
    .select('social_post')
    .where((p) => p.is_arrival.eq(false))
    .orderBy('sort_order', 'ASC')
    .limit(1)
    .return((p) => ({ sort_order: p.sort_order }))

  await db.create('social_post', `p-${Date.now().toString(36)}`).set({
    author: new RecordId('user', user.id),
    sort_order: (first?.sort_order ?? 1) - 1,
    is_arrival: false,
    pinned: false,
    body: text,
    likes: 0,
    reposts: 0,
    reply_count: 0,
    created_at: new Date()
  })
}
