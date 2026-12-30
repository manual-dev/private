import { rawId, surql } from '#database'

export interface RoomsPaneMember {
  id: string
  avatar: string
  illus: boolean
}

export async function getRoomsPaneMembers(): Promise<
  Record<string, RoomsPaneMember>
> {
  const [rows, err] = await surql<{
    id: string
    avatar?: string
    illustrated?: boolean
  }>`
    SELECT id, avatar, illustrated FROM user
  `
  if (err) {
    throw err
  }
  const out: Record<string, RoomsPaneMember> = {}
  for (const row of rows) {
    const id = rawId(row.id)
    out[id] = {
      id,
      avatar: row.avatar ?? '',
      illus: Boolean(row.illustrated)
    }
  }
  return out
}
