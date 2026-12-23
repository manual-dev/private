import { createUiCookieStore } from '../ui-cookie.ts'

import type { UiCookieApi } from '../ui-cookie.ts'

export const UI_COOKIE: UiCookieApi = createUiCookieStore({
  readCookieHeader: () => document.cookie,
  writeCookie: (header) => {
    document.cookie = header
  },
  isSecure: () => location.protocol === 'https:'
})

window.UI_COOKIE = UI_COOKIE
