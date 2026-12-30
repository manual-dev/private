let counter = 0

export function senseId(prefix = 'sense'): string {
  counter += 1

  return `${prefix}-${counter.toString(36)}`
}

export function resetSenseIdCounter(): void {
  counter = 0
}

export function joinIds(
  ...ids: ReadonlyArray<string | false | null | undefined>
): string | undefined {
  const clean = ids.filter(
    (id): id is string =>
      typeof id === 'string' && id.trim().length > 0
  )

  return clean.length > 0 ? clean.join(' ') : undefined
}
