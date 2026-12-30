import { rawId, surqlBatch } from '#database'

export interface OpBodyRefs {
  threadIdByNum: Map<string, string>
  memberIdByHandle: Map<string, string>
}

export async function loadOpBodyRefs(): Promise<OpBodyRefs> {
  const [batch, err] = await surqlBatch<
    [
      { id: string; num?: string }[],
      { id: string; handle?: string }[]
    ]
  >`
    SELECT id, num FROM forum_thread WHERE num != NONE;
    SELECT id, handle FROM user WHERE handle != NONE;
  `

  if (err) {
    throw err
  }

  const [threadRows, memberRows] = batch

  return {
    threadIdByNum: new Map(
      threadRows
        .filter((row) => typeof row.num === 'string' && row.num)
        .map((row) => [row.num!, rawId(row.id)])
    ),
    memberIdByHandle: new Map(
      memberRows
        .filter((row) => typeof row.handle === 'string' && row.handle)
        .map((row) => [row.handle!.toLowerCase(), rawId(row.id)])
    )
  }
}
