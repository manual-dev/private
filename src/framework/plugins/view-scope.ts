const routeExportPattern =
  /^export\s+const\s+route\s*=\s*(['"`])([^'"`]+)\1/m
const trailingSlashes = /\/+$/u

export function extractRoute(source: string): string | undefined {
  return routeExportPattern.exec(source)?.[2]
}

export function resolveActionScope(
  directoryName: string,
  viewRoute?: string
): string {
  if (!viewRoute) {
    return directoryName
  }

  if (viewRoute === '/') {
    return 'Home'
  }

  return viewRoute.replace(trailingSlashes, '').slice(1)
}
