const qualityPattern = /^q\s*=\s*(\d+(?:\.\d+)?)$/

export function acceptsZstd(request: Request): boolean {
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
