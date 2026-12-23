import { constants } from 'node:http2'
import path from 'node:path'

const compressibleExtensionPattern = /\.(?:js|css|mjs|svg)$/i
const qualityPattern = /^q\s*=\s*(\d+(?:\.\d+)?)$/

function acceptsZstd(request: Request): boolean {
  const header = request.headers.get('accept-encoding')

  if (!header) {
    return false
  }

  for (const part of header.split(',')) {
    const [encoding, ...params] = part
      .split(';')
      .map((item) => item.trim().toLowerCase())

    if (encoding !== 'zstd') {
      continue
    }

    const qualityParam = params.find((param) =>
      qualityPattern.test(param)
    )

    if (!qualityParam) {
      return true
    }

    const quality = Number(qualityParam.match(qualityPattern)?.[1])

    return Number.isFinite(quality) && quality > 0
  }

  return false
}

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
      status: constants.HTTP_STATUS_BAD_REQUEST
    })
  }

  if (!target.startsWith(`${root}${path.sep}`)) {
    return new Response('Not found', {
      status: constants.HTTP_STATUS_NOT_FOUND
    })
  }

  const file = Bun.file(target)

  if (!(await file.exists())) {
    return new Response('Not found', {
      status: constants.HTTP_STATUS_NOT_FOUND
    })
  }

  if (compressibleExtensionPattern.test(target)) {
    const zstFile = Bun.file(`${target}.zst`)

    if (await zstFile.exists()) {
      const headers = new Headers({
        Vary: 'Accept-Encoding',
        ...(file.type ? { 'Content-Type': file.type } : {})
      })

      if (acceptsZstd(request)) {
        headers.set('Content-Encoding', 'zstd')

        return new Response(zstFile, { headers })
      }

      return new Response(file, { headers })
    }
  }

  return new Response(file)
}
