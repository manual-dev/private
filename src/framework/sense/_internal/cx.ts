export function cx(
  ...parts: ReadonlyArray<string | false | null | undefined>
): string | undefined {
  const result: string[] = []

  for (const part of parts) {
    if (typeof part === 'string' && part.length > 0) {
      result.push(part)
    }
  }

  return result.length > 0 ? result.join(' ') : undefined
}
