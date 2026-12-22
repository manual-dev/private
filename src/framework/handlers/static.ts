import { StatusCodes } from 'http-status-codes'
import path from 'node:path'

export async function staticHandler(
  request: Request,
  dir: string,
  prefix: string
): Promise<Response> {
  const root = path.resolve(dir)
  let target: string

  try {
    const rel = decodeURIComponent(
      new URL(request.url).pathname.slice(prefix.length)
    )

    target = path.resolve(root, rel)
  } catch {
    return new Response('Bad request', {
      status: StatusCodes.BAD_REQUEST
    })
  }

  if (!target.startsWith(`${root}${path.sep}`)) {
    return new Response('Not found', {
      status: StatusCodes.NOT_FOUND
    })
  }

  const file = Bun.file(target)

  return (await file.exists())
    ? new Response(file)
    : new Response('Not found', { status: StatusCodes.NOT_FOUND })
}
