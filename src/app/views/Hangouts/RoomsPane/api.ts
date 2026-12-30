import { sql } from '#database'

export interface RoomsPaneMember {
  id: string
  avatar: string
  illus: boolean
}

export async function getRoomsPaneMembers(): Promise<
  Record<string, RoomsPaneMember>
> {
  const [rows, err] = await sql<{
    id: string
    avatar: string
    illus: number
  }>`
    SELECT id, avatar, illustrated AS illus FROM users
  `
  if (err) {
    throw err
  }
  const out: Record<string, RoomsPaneMember> = {}
  for (const row of rows) {
    out[row.id] = {
      id: row.id,
      avatar: row.avatar,
      illus: row.illus === 1
    }
  }
  return out
}
