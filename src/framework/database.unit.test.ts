import { requests } from './context.ts'
import { sql, transaction } from './database.ts'

import { afterEach, expect, test } from 'bun:test'

import type { RequestContext } from './context.ts'

type FetchCall = {
  url: string
  statements: unknown[]
}

const originalFetch = globalThis.fetch

function createContext(
  method: 'GET' | 'POST' = 'GET'
): RequestContext {
  return {
    request: new Request('http://localhost/test', { method }),
    params: {},
    statusCode: 200,
    headers: new Headers()
  }
}

function mockFetch(
  handler: (call: FetchCall) => Response
): FetchCall[] {
  const calls: FetchCall[] = []

  globalThis.fetch = (async (
    input: Parameters<typeof fetch>[0],
    init?: Parameters<typeof fetch>[1]
  ) => {
    const url = typeof input === 'string' ? input : input.toString()
    const statements = JSON.parse(
      String(init?.body ?? '[]')
    ) as unknown[]
    const call = { url, statements }

    calls.push(call)

    return handler(call)
  }) as typeof fetch

  return calls
}

afterEach(() => {
  globalThis.fetch = originalFetch
})

test('batches concurrent sql calls in one request context into a single fetch', async () => {
  const calls = mockFetch(() =>
    Response.json({
      results: [{ rows: [{ id: 1 }] }, { rows: [{ id: 2 }] }]
    })
  )

  const [first, second] = await requests.run(createContext(), () =>
    Promise.all([
      sql<{ id: number }>`SELECT 1 AS id`,
      sql<{ id: number }>`SELECT 2 AS id`
    ])
  )

  expect(calls).toHaveLength(1)
  expect(calls[0].statements).toHaveLength(2)
  expect(first).toEqual([[{ id: 1 }], null])
  expect(second).toEqual([[{ id: 2 }], null])
})

test('deduplicates identical concurrent SELECT reads within the same tick', async () => {
  const calls = mockFetch(() =>
    Response.json({
      results: [{ rows: [{ id: 'a' }] }]
    })
  )

  const [first, second] = await requests.run(
    createContext('GET'),
    () =>
      Promise.all([
        sql<{ id: string }>`SELECT id FROM items WHERE id = ${'a'}`,
        sql<{ id: string }>`SELECT id FROM items WHERE id = ${'a'}`
      ])
  )

  expect(calls).toHaveLength(1)
  expect(calls[0].statements).toEqual([
    ['SELECT id FROM items WHERE id = ?', 'a']
  ])
  expect(first).toEqual([[{ id: 'a' }], null])
  expect(second).toEqual([[{ id: 'a' }], null])
})

test('never deduplicates non-read writes or reads inside POST requests', async () => {
  const calls = mockFetch((call) =>
    Response.json({
      results: call.statements.map(() => ({ rows: [] }))
    })
  )

  await requests.run(createContext('GET'), () =>
    Promise.all([
      sql`INSERT INTO logs (msg) VALUES (${'x'})`,
      sql`INSERT INTO logs (msg) VALUES (${'x'})`
    ])
  )

  await requests.run(createContext('POST'), () =>
    Promise.all([
      sql`SELECT id FROM items WHERE id = ${'a'}`,
      sql`SELECT id FROM items WHERE id = ${'a'}`
    ])
  )

  expect(calls).toHaveLength(2)
  expect(calls[0].statements).toHaveLength(2)
  expect(calls[1].statements).toHaveLength(2)
})

test('isolates per-entry SQL errors inside a batch', async () => {
  mockFetch(() =>
    Response.json({
      results: [
        { rows: [{ ok: 1 }] },
        { error_v2: { message: 'no such table: missing' } },
        { rows: [{ ok: 2 }] }
      ]
    })
  )

  const [first, second, third] = await requests.run(
    createContext(),
    () =>
      Promise.all([
        sql<{ ok: number }>`SELECT 1 AS ok`,
        sql`SELECT * FROM missing`,
        sql<{ ok: number }>`SELECT 2 AS ok`
      ])
  )

  expect(first).toEqual([[{ ok: 1 }], null])
  expect(second[0]).toBeNull()
  expect(second[1]?.message).toBe('no such table: missing')
  expect(third).toEqual([[{ ok: 2 }], null])
})

test('keeps transaction statements isolated from the ambient read batch', async () => {
  const calls = mockFetch((call) =>
    Response.json({
      results: call.statements.map((_, index) => ({
        rows: [{ step: index }]
      }))
    })
  )

  const [readResult, txResult] = await requests.run(
    createContext(),
    () =>
      Promise.all([
        sql<{ step: number }>`SELECT 0 AS step`,
        transaction<{ step: number }>(async () => {
          await sql`INSERT INTO items (id) VALUES (${'1'})`
          await sql`UPDATE items SET id = ${'2'} WHERE id = ${'1'}`
        })
      ])
  )

  expect(calls).toHaveLength(2)
  const txCall = calls.find((c) => c.url.includes('&transaction'))
  const batchCall = calls.find((c) => !c.url.includes('&transaction'))

  expect(txCall?.statements).toHaveLength(2)
  expect(batchCall?.statements).toHaveLength(1)
  expect(readResult).toEqual([[{ step: 0 }], null])
  expect(txResult[1]).toBeNull()
  expect(txResult[0]).toHaveLength(2)
})

test('flushes sequential await waves as separate batches', async () => {
  const calls = mockFetch((call) =>
    Response.json({
      results: call.statements.map((_, i) => ({
        rows: [{ n: i + 1 }]
      }))
    })
  )

  await requests.run(createContext(), async () => {
    const [first] = await sql<{ n: number }>`SELECT 1 AS n`
    expect(first).toEqual([{ n: 1 }])

    const [second] = await sql<{ n: number }>`SELECT 2 AS n`
    expect(second).toEqual([{ n: 1 }])
  })

  expect(calls).toHaveLength(2)
  expect(calls[0].statements).toHaveLength(1)
  expect(calls[1].statements).toHaveLength(1)
})

test('executes normally outside any request context', async () => {
  const calls = mockFetch(() =>
    Response.json({
      results: [{ rows: [{ ok: true }] }]
    })
  )

  const [rows, err] = await sql<{ ok: boolean }>`SELECT 1 AS ok`

  expect(err).toBeNull()
  expect(rows).toEqual([{ ok: true }])
  expect(calls).toHaveLength(1)
  expect(calls[0].statements).toHaveLength(1)
})
