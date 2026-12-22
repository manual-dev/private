export function scanFiles(
  directory: string,
  pattern: string
): string[] {
  return [...new Bun.Glob(pattern).scanSync(directory)].sort()
}

export async function trackWatchFiles(
  files: Iterable<string>
): Promise<void> {
  const unique = new Set(files)

  for (const file of unique) {
    await import(file, { with: { type: 'text' } })
  }
}
