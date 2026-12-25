import './events.ts'
import './live.ts'

const serverPaths = new Set([
  '_ws',
  'api',
  'static',
  'public',
  'uploads'
])

let navPromise: Promise<typeof import('./navigation.ts')> | undefined

function loadNavigation() {
  return (navPromise ??= import('./navigation.ts'))
}

function navigate(event) {
  const url = new URL(event.destination.url)
  const background = event.navigationType === 'reload'

  if (
    event.formData &&
    event.cancelable &&
    url.origin === location.origin &&
    url.pathname === '/api'
  ) {
    event.preventDefault()
    void loadNavigation().then((nav) =>
      nav.submitForm(url, event.formData)
    )

    return
  }

  if (
    !event.canIntercept ||
    event.hashChange ||
    event.downloadRequest !== null ||
    event.formData ||
    url.origin !== location.origin ||
    serverPaths.has(url.pathname.split('/')[1])
  ) {
    return
  }

  const preservePosition =
    background ||
    (event.navigationType !== 'traverse' &&
      url.pathname === location.pathname &&
      !url.hash)
  const reset = preservePosition ? 'manual' : 'after-transition'

  event.intercept({
    scroll: reset,
    focusReset: reset,
    handler: async () => {
      const nav = await loadNavigation()

      return nav.visit(event, url, preservePosition, background)
    }
  })
}

window.navigation?.addEventListener('navigate', navigate)
