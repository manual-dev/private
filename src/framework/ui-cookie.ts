export const UI_COOKIE_NAME = 'ui'

export type UiCookieState = Record<string, unknown>

export function parseUiCookieHeader(
  cookieHeader = '',
  name = UI_COOKIE_NAME
): UiCookieState {
  if (!cookieHeader) {
    return {}
  }

  const raw = new Bun.CookieMap(cookieHeader).get(name)

  if (!raw) {
    return {}
  }

  try {
    const parsed: unknown = JSON.parse(decodeURIComponent(raw))

    if (
      parsed !== null &&
      typeof parsed === 'object' &&
      !Array.isArray(parsed)
    ) {
      return parsed as UiCookieState
    }
  } catch {}

  return {}
}
