import { existsSync } from 'node:fs'

const DEFAULT_BASE_URL = 'http://127.0.0.1:3000'
const CHROME_CANDIDATES = [
  Bun.env.BUN_CHROME_PATH,
  Bun.env.CHROME_BIN,
  Bun.which('chromium'),
  Bun.which('google-chrome'),
  Bun.which('chromium-browser'),
  Bun.which('chrome'),
  '/ms-playwright/chrome-headless-shell-linux64/chrome-headless-shell'
]

const trailingSlash = /\/$/

export const baseUrl = (
  Bun.env.E2E_BASE_URL ?? DEFAULT_BASE_URL
).replace(trailingSlash, '')

export function pageUrl(path: string): string {
  return new URL(path, `${baseUrl}/`).href
}

function getChromeBackend(): Bun.WebView.Backend {
  const path = CHROME_CANDIDATES.find(
    (candidate): candidate is string =>
      Boolean(candidate && existsSync(candidate))
  )

  return {
    type: 'chrome',
    url: false,
    ...(path ? { path } : {}),
    argv: ['--no-sandbox']
  }
}

export function createView(
  options: Omit<Bun.WebView.ConstructorOptions, 'backend'> = {}
): Bun.WebView {
  return new Bun.WebView({
    backend: getChromeBackend(),
    ...options
  })
}

export async function waitFor(
  check: () => boolean | Promise<boolean>,
  { timeout = 5000, interval = 50 } = {}
): Promise<void> {
  const deadline = Date.now() + timeout

  while (Date.now() < deadline) {
    if (await check()) {
      return
    }

    await Bun.sleep(interval)
  }

  throw new Error(
    `Timed out after ${timeout}ms waiting for condition.`
  )
}

export function onCdp<T>(
  view: Bun.WebView,
  type: `${string}.${string}`,
  listener: (data: T) => void
): void {
  view.addEventListener(type, (event) => {
    listener((event as unknown as { data: T }).data)
  })
}
