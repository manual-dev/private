type EventHandler = (event: Event) => unknown
type CleanupFn = () => void

interface LoadRecord {
  ref: string
  token: number
  cleanup?: CleanupFn
}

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
const LOAD_ATTR = 'data-onload'
const exactTargetEvents = new Set([
  'load',
  'pointerenter',
  'pointerleave'
])
const resourceLoadTags = new Set([
  'img',
  'iframe',
  'script',
  'link',
  'style',
  'video',
  'audio',
  'object',
  'embed'
])
const loadedChunks = new Set<string>()
const mountedLoads = new Map<Element, LoadRecord>()

let initialized = false
let pendingImports = 0
let nextLoadToken = 0
let loadObserver: MutationObserver | undefined

function isResourceLoadElement(el: Element): boolean {
  return resourceLoadTags.has(el.localName)
}

function createLoadEvent(el: Element): CustomEvent {
  const event = new CustomEvent('load', { detail: null })

  Object.defineProperty(event, 'target', {
    value: el,
    configurable: true
  })
  Object.defineProperty(event, 'currentTarget', {
    value: el,
    configurable: true
  })

  return event
}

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

function clearLoadRecord(el: Element, token: number): void {
  const active = mountedLoads.get(el)

  if (active?.token === token) {
    mountedLoads.delete(el)
  }
}

function runCleanup(cleanup: CleanupFn): void {
  try {
    cleanup()
  } catch (error) {
    console.error(error)
  }
}

function isLoadActive(
  el: Element,
  value: string,
  token: number
): boolean {
  const active = mountedLoads.get(el)

  return (
    active !== undefined &&
    active.token === token &&
    el.isConnected &&
    el.getAttribute(LOAD_ATTR) === value
  )
}

function unmountLoadElement(el: Element): void {
  const record = mountedLoads.get(el)

  if (!record) {
    return
  }

  mountedLoads.delete(el)

  if (record.cleanup) {
    runCleanup(record.cleanup)
  }
}

async function mountLoadElement(el: Element): Promise<void> {
  if (!el.isConnected || isResourceLoadElement(el)) {
    return
  }

  const value = el.getAttribute(LOAD_ATTR)

  if (!value) {
    unmountLoadElement(el)

    return
  }

  const existing = mountedLoads.get(el)

  if (existing?.ref === value) {
    return
  }

  if (existing) {
    unmountLoadElement(el)
  }

  const ref = parseHandlerRef(value)

  if (!ref) {
    return
  }

  const token = ++nextLoadToken

  mountedLoads.set(el, { ref: value, token })

  let result: unknown

  try {
    const mod = await loadHandlerModule(ref.chunkUrl)

    if (!isLoadActive(el, value, token)) {
      clearLoadRecord(el, token)

      return
    }

    const handler = mod[ref.exportName]

    if (typeof handler !== 'function') {
      clearLoadRecord(el, token)

      return
    }

    result = await (handler as EventHandler)(createLoadEvent(el))
  } catch (error) {
    clearLoadRecord(el, token)
    throw error
  }

  const cleanup =
    typeof result === 'function' ? (result as CleanupFn) : undefined

  if (!isLoadActive(el, value, token)) {
    clearLoadRecord(el, token)

    if (cleanup) {
      runCleanup(cleanup)
    }

    return
  }

  if (cleanup) {
    const latest = mountedLoads.get(el)

    if (latest && latest.token === token) {
      latest.cleanup = cleanup
    }
  }
}

function collectLoadElements(node: Node, target: Set<Element>): void {
  if (!(node instanceof Element)) {
    return
  }

  if (node.hasAttribute(LOAD_ATTR) && !isResourceLoadElement(node)) {
    target.add(node)
  }

  for (const child of node.querySelectorAll(`[${LOAD_ATTR}]`)) {
    if (!isResourceLoadElement(child)) {
      target.add(child)
    }
  }
}

function collectMountedElements(
  node: Node,
  target: Set<Element>
): void {
  if (!(node instanceof Element)) {
    return
  }

  for (const mounted of mountedLoads.keys()) {
    if (mounted === node || node.contains(mounted)) {
      target.add(mounted)
    }
  }
}

function sortDocumentOrder(
  elements: Iterable<Element>,
  reverse = false
): Element[] {
  const list = [...elements]

  if (list.length < 2) {
    return list
  }

  list.sort((a, b) => {
    if (a === b || typeof a.compareDocumentPosition !== 'function') {
      return 0
    }

    const position = a.compareDocumentPosition(b)

    if (position & Node.DOCUMENT_POSITION_FOLLOWING) {
      return reverse ? 1 : -1
    }

    if (position & Node.DOCUMENT_POSITION_PRECEDING) {
      return reverse ? -1 : 1
    }

    return 0
  })

  return list
}

export function mountLoad(node: Node): void {
  const elements = new Set<Element>()

  collectLoadElements(node, elements)

  for (const el of sortDocumentOrder(elements)) {
    void mountLoadElement(el).catch((error) => {
      console.error(error)
    })
  }
}

export function unmountLoad(node: Node): void {
  const elements = new Set<Element>()

  collectLoadElements(node, elements)
  collectMountedElements(node, elements)

  // WHY: Tear down children before parents so child cleanups see live parent state.
  for (const el of sortDocumentOrder(elements, true)) {
    unmountLoadElement(el)
  }
}

export function syncLoadAttribute(el: Element, name: string): void {
  if (name !== LOAD_ATTR || isResourceLoadElement(el)) {
    return
  }

  if (!el.isConnected || !el.hasAttribute(LOAD_ATTR)) {
    unmountLoadElement(el)

    return
  }

  void mountLoadElement(el).catch((error) => {
    console.error(error)
  })
}

function initLoadObserver(): void {
  if (loadObserver || typeof MutationObserver === 'undefined') {
    return
  }

  loadObserver = new MutationObserver((mutations) => {
    const removed = new Set<Element>()
    const added = new Set<Element>()
    const attrChanged = new Set<Element>()

    for (const mutation of mutations) {
      if (mutation.type === 'attributes') {
        if (
          mutation.attributeName === LOAD_ATTR &&
          mutation.target instanceof Element &&
          !isResourceLoadElement(mutation.target)
        ) {
          attrChanged.add(mutation.target)
        }

        continue
      }

      for (const node of mutation.removedNodes) {
        collectLoadElements(node, removed)
        collectMountedElements(node, removed)
      }

      for (const node of mutation.addedNodes) {
        collectLoadElements(node, added)
      }
    }

    for (const el of sortDocumentOrder(removed, true)) {
      // WHY: Skip elements moved within the document via insertBefore during morph/reorder.
      if (!el.isConnected) {
        unmountLoadElement(el)
      }
    }

    for (const el of attrChanged) {
      syncLoadAttribute(el, LOAD_ATTR)
    }

    for (const el of sortDocumentOrder(added)) {
      if (el.isConnected) {
        void mountLoadElement(el).catch((error) => {
          console.error(error)
        })
      }
    }
  })

  loadObserver.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: [LOAD_ATTR]
  })

  mountLoad(document.documentElement)

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      () => {
        mountLoad(document.documentElement)
      },
      { once: true }
    )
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

  if (eventName === 'load' && !isResourceLoadElement(rawTarget)) {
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

  initLoadObserver()
}

initEventDelegation()
