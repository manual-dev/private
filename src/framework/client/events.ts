type EventHandler = (event: Event) => unknown

const bubblingEvents = [
  'click',
  'dblclick',
  'input',
  'change',
  'submit',
  'keydown',
  'keyup',
  'keypress',
  'pointerdown',
  'pointerup',
  'pointermove',
  'pointerover',
  'pointerout',
  'mousedown',
  'mouseup',
  'mousemove',
  'mouseover',
  'mouseout',
  'wheel',
  'contextmenu',
  'dragstart',
  'dragover',
  'dragleave',
  'drop',
  'dragend',
  'animationend',
  'transitionend'
]

const captureEvents = [
  'focus',
  'blur',
  'load',
  'error',
  'scroll',
  'scrollend',
  'toggle',
  'pointerenter',
  'pointerleave'
]

const LOADING_CLASS = 'is-loading'
const exactTargetEvents = new Set(['pointerenter', 'pointerleave'])
const loadedChunks = new Set<string>()

let initialized = false
let pendingImports = 0

async function loadHandlerModule(
  chunkUrl: string
): Promise<Record<string, unknown>> {
  if (loadedChunks.has(chunkUrl)) {
    return (await import(chunkUrl)) as Record<string, unknown>
  }

  pendingImports += 1
  document.documentElement.classList.add(LOADING_CLASS)

  try {
    const mod = (await import(chunkUrl)) as Record<string, unknown>

    loadedChunks.add(chunkUrl)

    return mod
  } finally {
    pendingImports -= 1
    document.documentElement.classList.toggle(
      LOADING_CLASS,
      pendingImports > 0
    )
  }
}

function parseHandlerRef(
  value: string
): { chunkUrl: string; exportName: string } | undefined {
  const hashIndex = value.lastIndexOf('#')

  if (hashIndex <= 0 || hashIndex === value.length - 1) {
    return undefined
  }

  const chunkUrl = value.slice(0, hashIndex)

  if (!chunkUrl.startsWith('/') || chunkUrl.startsWith('//')) {
    return undefined
  }

  return {
    chunkUrl,
    exportName: value.slice(hashIndex + 1)
  }
}

async function dispatchDelegatedEvent(
  eventName: string,
  event: Event
): Promise<void> {
  const rawTarget = event.target

  if (!(rawTarget instanceof Element)) {
    return
  }

  const attr = `data-on${eventName}`
  const matched = rawTarget.closest(`[${attr}]`)

  if (!matched) {
    return
  }

  if (exactTargetEvents.has(eventName) && rawTarget !== matched) {
    return
  }

  const value = matched.getAttribute(attr)

  if (!value) {
    return
  }

  const ref = parseHandlerRef(value)

  if (!ref) {
    return
  }

  const mod = await loadHandlerModule(ref.chunkUrl)
  const handler = mod[ref.exportName]

  if (typeof handler !== 'function') {
    return
  }

  // WHY: Native event.currentTarget resets to null after the synchronous dispatch phase ends.
  Object.defineProperty(event, 'currentTarget', {
    value: matched,
    configurable: true
  })

  try {
    await (handler as EventHandler)(event)
  } finally {
    Reflect.deleteProperty(event, 'currentTarget')
  }
}

function attachListener(eventName: string, capture: boolean): void {
  document.addEventListener(
    eventName,
    (event) => {
      void dispatchDelegatedEvent(eventName, event).catch((error) => {
        console.error(error)
      })
    },
    capture ? { capture: true } : undefined
  )
}

export function initEventDelegation(): void {
  if (initialized || typeof document === 'undefined') {
    return
  }

  initialized = true

  for (const eventName of bubblingEvents) {
    attachListener(eventName, false)
  }

  for (const eventName of captureEvents) {
    attachListener(eventName, true)
  }
}

initEventDelegation()
