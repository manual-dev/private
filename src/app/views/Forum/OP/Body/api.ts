import { getSession, idStr, surql } from '#database'
import type { RecordId } from '#database'

export interface OpBodyRefs {
  threadIdByNum: Map<string, string>
  memberIdByHandle: Map<string, string>
}

export async function loadOpBodyRefs(): Promise<OpBodyRefs> {
  const db = await getSession()
  const [threadRows, memberRows] = await db
    .query<
      [
        Array<{ id: RecordId; num?: string }>,
        Array<{ id: RecordId; handle?: string }>
      ]
    >(surql`
      SELECT id, num FROM forum_thread WHERE num != '';
      SELECT id, handle FROM user WHERE handle != '';
    `)
    .collect()

  return {
    threadIdByNum: new Map(
      (threadRows ?? [])
        .filter((row) => typeof row.num === 'string' && row.num)
        .map((row) => [row.num!, idStr(row.id)])
    ),
    memberIdByHandle: new Map(
      (memberRows ?? [])
        .filter((row) => typeof row.handle === 'string' && row.handle)
        .map((row) => [row.handle!.toLowerCase(), idStr(row.id)])
    )
  }
}
