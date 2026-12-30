import { getSession, idStr, surql } from '#database'
import type { RecordId } from '#database'

export interface RoomsPaneMember {
  id: string
  avatar: string
  illus: boolean
}

export async function getRoomsPaneMembers(): Promise<
  Record<string, RoomsPaneMember>
> {
  const db = await getSession()
  const [rows] = await db
    .query<
      [Array<{ id: RecordId; avatar?: string; illustrated?: boolean }>]
    >(surql`SELECT id, avatar, illustrated FROM user`)
    .collect()
  const out: Record<string, RoomsPaneMember> = {}
  for (const row of rows ?? []) {
    const id = idStr(row.id)
    out[id] = {
      id,
      avatar: row.avatar ?? '',
      illus: Boolean(row.illustrated)
    }
  }
  return out
}
