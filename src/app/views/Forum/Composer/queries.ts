import { CURRENT_USER_ID, getMemberById } from '../queries.ts'
import type { ForumMember } from '../types.ts'

export async function getCurrentComposerUser(): Promise<ForumMember | undefined> {
  return getMemberById(CURRENT_USER_ID)
}
