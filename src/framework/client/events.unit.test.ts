import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  test
} from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import type * as EventsModule from './events.ts'

interface FakeAttr {
  name: string
  value: string
  namespaceURI: string | null
  localName: string
  prefix: string | null
}

class FakeNode {
  static readonly ELEMENT_NODE = 1
  static readonly TEXT_NODE = 3
  static readonly COMMENT_NODE = 8
  static readonly DOCUMENT_POSITION_PRECEDING = 2
  static readonly DOCUMENT_POSITION_FOLLOWING = 4

  nodeType: number
  parentNode: FakeNode | null = null
  childNodes: FakeNode[] = []
  ownerDocument: FakeDocument

  constructor(nodeType: number, ownerDocument: FakeDocument) {
    this.nodeType = nodeType
    this.ownerDocument = ownerDocument
  }

  get isConnected(): boolean {
    if (isDocumentRoot(this, this.ownerDocument)) {
      return true
    }

    return this.parentNode?.isConnected ?? false
  }

  appendChild<T extends FakeNode>(child: T): T {
    return this.insertBefore(child, null)
  }

  insertBefore<T extends FakeNode>(
    child: T,
    reference: FakeNode | null
  ): T {
    const previousParent = child.parentNode

    if (previousParent) {
      const prevIndex = previousParent.childNodes.indexOf(child)

      if (prevIndex !== -1) {
        previousParent.childNodes.splice(prevIndex, 1)
        this.ownerDocument.recordMutation({
          type: 'childList',
          target: previousParent,
          removedNodes: [child],
          addedNodes: [],
          attributeName: null
        })
      }
    }

    setParent(child, this)

    if (reference) {
      const index = this.childNodes.indexOf(reference)

      if (index === -1) {
        this.childNodes.push(child)
      } else {
        this.childNodes.splice(index, 0, child)
      }
    } else {
      this.childNodes.push(child)
    }

    this.ownerDocument.recordMutation({
      type: 'childList',
      target: this,
      removedNodes: [],
      addedNodes: [child],
      attributeName: null
    })

    return child
  }

  removeChild<T extends FakeNode>(child: T): T {
    const index = this.childNodes.indexOf(child)

    if (index !== -1) {
      this.childNodes.splice(index, 1)
      setParent(child, null)
      this.ownerDocument.recordMutation({
        type: 'childList',
        target: this,
        removedNodes: [child],
        addedNodes: [],
        attributeName: null
      })
    }

    return child
  }

  replaceChild<T extends FakeNode>(
    next: FakeNode,
    current: T
  ): T {
    const index = this.childNodes.indexOf(current)

    if (index !== -1) {
      if (next.parentNode) {
        next.parentNode.removeChild(next)
      }

      this.childNodes[index] = next
      setParent(next, this)
      setParent(current, null)
      this.ownerDocument.recordMutation({
        type: 'childList',
        target: this,
        removedNodes: [current],
        addedNodes: [next],
        attributeName: null
      })
    }

    return current
  }

  remove(): void {
    this.parentNode?.removeChild(this)
  }

  contains(other: FakeNode | null): boolean {
    let cursor = other

    while (cursor) {
      if (cursor === this) {
        return true
      }

      cursor = cursor.parentNode
    }

    return false
  }

  compareDocumentPosition(other: FakeNode): number {
    if (this === other) {
      return 0
    }

    const order = collectTreeOrder(this.ownerDocument.documentElement)
    const a = order.indexOf(this)
    const b = order.indexOf(other)

    if (a === -1 || b === -1) {
      return 0
    }

    return a < b
      ? FakeNode.DOCUMENT_POSITION_FOLLOWING
      : FakeNode.DOCUMENT_POSITION_PRECEDING
  }
}

function setParent(node: FakeNode, parent: FakeNode | null): void {
  Object.assign(node, { parentNode: parent })
}

function isDocumentRoot(node: FakeNode, doc: FakeDocument): boolean {
  return node === doc.documentElement
}

function collectTreeOrder(root: FakeNode): FakeNode[] {
  const result: FakeNode[] = [root]

  for (const child of root.childNodes) {
    result.push(...collectTreeOrder(child))
  }

  return result
}

function collectMatchingDescendants(
  root: FakeNode,
  attrName: string,
  out: FakeElement[]
): void {
  for (const child of root.childNodes) {
    if (child instanceof FakeElement) {
      if (child.hasAttribute(attrName)) {
        out.push(child)
      }

      collectMatchingDescendants(child, attrName, out)
    }
  }
}

class FakeElement extends FakeNode {
  localName: string
  classList: {
    add: (...names: string[]) => void
    remove: (...names: string[]) => void
    toggle: (name: string, force?: boolean) => boolean
    contains: (name: string) => boolean
  }
  private attrs = new Map<string, string>()
  private classes = new Set<string>()

  constructor(tagName: string, ownerDocument: FakeDocument) {
    super(FakeNode.ELEMENT_NODE, ownerDocument)
    this.localName = tagName.toLowerCase()
    this.classList = {
      add: (...names) => {
        for (const name of names) {
          this.classes.add(name)
        }
      },
      remove: (...names) => {
        for (const name of names) {
          this.classes.delete(name)
        }
      },
      toggle: (name, force) => {
        const next = force ?? !this.classes.has(name)

        if (next) {
          this.classes.add(name)
        } else {
          this.classes.delete(name)
        }

        return next
      },
      contains: (name) => this.classes.has(name)
    }
  }

  get attributes(): FakeAttr[] {
    return [...this.attrs.entries()].map(([name, value]) => ({
      name,
      value,
      namespaceURI: null,
      localName: name,
      prefix: null
    }))
  }

  getAttribute(name: string): string | null {
    return this.attrs.get(name) ?? null
  }

  hasAttribute(name: string): boolean {
    return this.attrs.has(name)
  }

  setAttribute(name: string, value: string): void {
    this.attrs.set(name, value)
    this.ownerDocument.recordMutation({
      type: 'attributes',
      target: this,
      removedNodes: [],
      addedNodes: [],
      attributeName: name
    })
  }

  removeAttribute(name: string): void {
    if (!this.attrs.delete(name)) {
      return
    }

    this.ownerDocument.recordMutation({
      type: 'attributes',
      target: this,
      removedNodes: [],
      addedNodes: [],
      attributeName: name
    })
  }

  querySelectorAll(selector: string): FakeElement[] {
    if (selector.startsWith('[') && selector.endsWith(']')) {
      const attrName = selector.slice(1, -1)
      const out: FakeElement[] = []

      collectMatchingDescendants(this, attrName, out)

      return out
    }

    return []
  }
}

interface FakeMutationRecord {
  type: 'attributes' | 'childList'
  target: FakeNode
  removedNodes: FakeNode[]
  addedNodes: FakeNode[]
  attributeName: string | null
}

type FakeMutationCallback = (mutations: FakeMutationRecord[]) => void

class FakeMutationObserver {
  private callback: FakeMutationCallback
  private document?: FakeDocument
  private attributeFilter?: Set<string>

  constructor(callback: FakeMutationCallback) {
    this.callback = callback
  }

  observe(
    target: FakeElement,
    options: { attributeFilter?: string[] } = {}
  ): void {
    this.document = target.ownerDocument
    this.attributeFilter = options.attributeFilter
      ? new Set(options.attributeFilter)
      : undefined
    this.document.observers.add(this)
  }

  disconnect(): void {
    this.document?.observers.delete(this)
  }

  deliver(records: FakeMutationRecord[]): void {
    const filtered = records.filter((record) => {
      if (record.type !== 'attributes') {
        return true
      }

      if (!this.attributeFilter || !record.attributeName) {
        return true
      }

      return this.attributeFilter.has(record.attributeName)
    })

    if (filtered.length > 0) {
      this.callback(filtered)
    }
  }
}

class FakeDocument {
  documentElement: FakeElement
  body: FakeElement
  readyState = 'complete'
  observers = new Set<FakeMutationObserver>()
  private queue: FakeMutationRecord[] = []
  private flushing = false

  constructor() {
    this.documentElement = new FakeElement('html', this)
    this.body = new FakeElement('body', this)
    this.documentElement.appendChild(this.body)
  }

  createElement(tag: string): FakeElement {
    return new FakeElement(tag, this)
  }

  addEventListener(): void {}

  recordMutation(record: FakeMutationRecord): void {
    if (this.observers.size === 0) {
      return
    }

    this.queue.push(record)

    if (this.flushing) {
      return
    }

    this.flushing = true
    queueMicrotask(() => {
      this.flush()
    })
  }

  flush(): void {
    const records = this.queue

    this.queue = []
    this.flushing = false

    if (records.length === 0) {
      return
    }

    for (const observer of this.observers) {
      observer.deliver(records)
    }
  }
}

async function waitForMicrotasks(ticks = 6): Promise<void> {
  for (let i = 0; i < ticks; i += 1) {
    await new Promise<void>((resolve) => {
      queueMicrotask(resolve)
    })
  }
}

async function waitForCondition(
  predicate: () => boolean,
  timeoutMs = 500
): Promise<void> {
  const start = Date.now()

  while (!predicate()) {
    if (Date.now() - start > timeoutMs) {
      throw new Error('Timed out waiting for async onload lifecycle')
    }

    await new Promise<void>((resolve) => {
      setTimeout(resolve, 2)
    })
  }
}

let tempDir: string
let handlerModulePath: string
let fakeDoc: FakeDocument
let eventsMod: typeof EventsModule
let savedGlobals: Record<string, unknown> = {}

const log: string[] = []
const capturedEvents: Array<{
  type: string
  detail: unknown
  target: unknown
  currentTarget: unknown
}> = []

let shouldThrowNext = false
let deferredResolve: ((cleanup: () => void) => void) | undefined
let pendingDeferredCount = 0

function createTestHarnessState() {
  return {
    record(entry: string) {
      log.push(entry)
    },
    captureEvent(ev: CustomEvent) {
      capturedEvents.push({
        type: ev.type,
        detail: ev.detail,
        target: ev.target,
        currentTarget: ev.currentTarget
      })
    },
    consumeThrow() {
      if (!shouldThrowNext) {
        return false
      }

      shouldThrowNext = false

      return true
    },
    createDeferredCleanup(): Promise<() => void> {
      pendingDeferredCount += 1

      return new Promise<() => void>((resolve) => {
        deferredResolve = (cleanup) => {
          deferredResolve = undefined
          resolve(cleanup)
        }
      })
    }
  }
}

beforeAll(async () => {
  tempDir = mkdtempSync(join(tmpdir(), 'dforum-onload-test-'))
  handlerModulePath = join(tempDir, 'handlers.mjs')

  writeFileSync(
    handlerModulePath,
    `
export function setupA(event) {
  const state = globalThis.__onloadTestState
  state.captureEvent(event)
  state.record('mount:A')
  return () => {
    state.record('unmount:A')
  }
}

export function setupB(event) {
  const state = globalThis.__onloadTestState
  state.captureEvent(event)
  state.record('mount:B')
  return () => {
    state.record('unmount:B')
  }
}

export function setupParent() {
  const state = globalThis.__onloadTestState
  state.record('mount:parent')
  return () => {
    state.record('unmount:parent')
  }
}

export function setupChild() {
  const state = globalThis.__onloadTestState
  state.record('mount:child')
  return () => {
    state.record('unmount:child')
  }
}

export function setupThrowingCleanup(event) {
  const state = globalThis.__onloadTestState
  const label = event.target.getAttribute('data-label') || 'err'
  state.record('mount:' + label)
  return () => {
    state.record('unmount:' + label)
    throw new Error('cleanup boom')
  }
}

export function setupFlaky() {
  const state = globalThis.__onloadTestState
  if (state.consumeThrow()) {
    state.record('flaky:throw')
    throw new Error('transient mount failure')
  }
  state.record('flaky:ok')
  return () => {
    state.record('flaky:cleanup')
  }
}

export async function setupAsync() {
  const state = globalThis.__onloadTestState
  state.record('async:start')
  const cleanup = await state.createDeferredCleanup()
  state.record('async:resolved')
  return cleanup
}

export function setupResource() {
  globalThis.__onloadTestState.record('resource:should-not-run')
}
`
  )

  fakeDoc = new FakeDocument()

  const globals = globalThis as Record<string, unknown>

  savedGlobals = {
    __onloadTestState: globals.__onloadTestState,
    Node: globals.Node,
    Element: globals.Element,
    MutationObserver: globals.MutationObserver,
    document: globals.document
  }

  globals.__onloadTestState = createTestHarnessState()
  globals.Node = FakeNode
  globals.Element = FakeElement
  globals.MutationObserver = FakeMutationObserver
  globals.document = fakeDoc

  eventsMod = await import('./events.ts')
})

afterEach(async () => {
  while (fakeDoc.body.childNodes.length > 0) {
    fakeDoc.body.childNodes[0].remove()
  }

  fakeDoc.flush()
  await waitForMicrotasks()

  log.length = 0
  capturedEvents.length = 0
  shouldThrowNext = false
  deferredResolve = undefined
  pendingDeferredCount = 0
})

afterAll(() => {
  const globals = globalThis as Record<string, unknown>

  for (const [key, value] of Object.entries(savedGlobals)) {
    if (value === undefined) {
      delete globals[key]
    } else {
      globals[key] = value
    }
  }
})

process.on('exit', () => {
  try {
    rmSync(tempDir, { recursive: true, force: true })
  } catch {
    // WHY: Best-effort temp directory cleanup during process exit.
  }
})

describe('events.ts onload lifecycle', () => {
  test('fires onload with a CustomEvent where target and currentTarget equal the element', async () => {
    const el = fakeDoc.createElement('div')

    el.setAttribute('data-onload', `${handlerModulePath}#setupA`)
    fakeDoc.body.appendChild(el)
    await waitForCondition(() => log.includes('mount:A'))

    expect(capturedEvents).toHaveLength(1)
    expect(capturedEvents[0].type).toBe('load')
    expect(capturedEvents[0].detail).toBeNull()
    expect(capturedEvents[0].target).toBe(el)
    expect(capturedEvents[0].currentTarget).toBe(el)

    el.remove()
    await waitForCondition(() => log.includes('unmount:A'))
    expect(log).toEqual(['mount:A', 'unmount:A'])
  })

  test('mounts parent before child and unmounts child before parent', async () => {
    const parent = fakeDoc.createElement('div')
    const child = fakeDoc.createElement('section')

    parent.setAttribute('data-onload', `${handlerModulePath}#setupParent`)
    child.setAttribute('data-onload', `${handlerModulePath}#setupChild`)
    parent.appendChild(child)
    fakeDoc.body.appendChild(parent)
    await waitForCondition(
      () => log.includes('mount:parent') && log.includes('mount:child')
    )

    expect(log).toEqual(['mount:parent', 'mount:child'])

    eventsMod.unmountLoad(parent as unknown as Node)
    expect(log).toEqual([
      'mount:parent',
      'mount:child',
      'unmount:child',
      'unmount:parent'
    ])
  })

  test('unmounts mounted children even if data-onload was removed before synchronous unmountLoad', async () => {
    const parent = fakeDoc.createElement('div')
    const child = fakeDoc.createElement('div')

    child.setAttribute('data-onload', `${handlerModulePath}#setupChild`)
    parent.appendChild(child)
    fakeDoc.body.appendChild(parent)
    await waitForCondition(() => log.includes('mount:child'))

    // WHY: Mutate attribute immediately before synchronous unmountLoad so MutationObserver has not flushed yet.
    child.removeAttribute('data-onload')
    eventsMod.unmountLoad(parent as unknown as Node)

    expect(log).toEqual(['mount:child', 'unmount:child'])
  })

  test('does not unmount when moved within the document via insertBefore', async () => {
    const first = fakeDoc.createElement('div')
    const second = fakeDoc.createElement('div')

    first.setAttribute('data-onload', `${handlerModulePath}#setupA`)
    fakeDoc.body.appendChild(first)
    fakeDoc.body.appendChild(second)
    await waitForCondition(() => log.includes('mount:A'))

    fakeDoc.body.insertBefore(first, second)
    await waitForMicrotasks()

    expect(log).toEqual(['mount:A'])
  })

  test('cleans up old handler and mounts new handler when data-onload changes', async () => {
    const el = fakeDoc.createElement('div')

    el.setAttribute('data-onload', `${handlerModulePath}#setupA`)
    fakeDoc.body.appendChild(el)
    await waitForCondition(() => log.includes('mount:A'))

    el.setAttribute('data-onload', `${handlerModulePath}#setupB`)
    await waitForCondition(() => log.includes('mount:B'))

    expect(log).toEqual(['mount:A', 'unmount:A', 'mount:B'])
  })

  test('invokes late-returned cleanup immediately if element disconnects during async mount', async () => {
    const el = fakeDoc.createElement('div')

    el.setAttribute('data-onload', `${handlerModulePath}#setupAsync`)
    fakeDoc.body.appendChild(el)
    await waitForCondition(() => pendingDeferredCount === 1)

    el.remove()
    await waitForMicrotasks()

    deferredResolve?.(() => {
      log.push('async:late-cleanup')
    })
    await waitForCondition(() => log.includes('async:late-cleanup'))

    expect(log).toEqual([
      'async:start',
      'async:resolved',
      'async:late-cleanup'
    ])
  })

  test('clears stale mount record after a thrown error so retrying succeeds', async () => {
    const consoleError = console.error

    console.error = () => {}
    try {
      shouldThrowNext = true
      const el = fakeDoc.createElement('div')

      el.setAttribute('data-onload', `${handlerModulePath}#setupFlaky`)
      fakeDoc.body.appendChild(el)
      await waitForCondition(() => log.includes('flaky:throw'))

      eventsMod.syncLoadAttribute(
        el as unknown as Element,
        'data-onload'
      )
      await waitForCondition(() => log.includes('flaky:ok'))

      expect(log).toEqual(['flaky:throw', 'flaky:ok'])
    } finally {
      console.error = consoleError
    }
  })

  test('continues unmounting siblings when one cleanup throws', async () => {
    const consoleError = console.error

    console.error = () => {}
    try {
      const parent = fakeDoc.createElement('div')
      const first = fakeDoc.createElement('div')
      const second = fakeDoc.createElement('div')

      first.setAttribute('data-label', 'first')
      first.setAttribute(
        'data-onload',
        `${handlerModulePath}#setupThrowingCleanup`
      )
      second.setAttribute('data-label', 'second')
      second.setAttribute(
        'data-onload',
        `${handlerModulePath}#setupThrowingCleanup`
      )
      parent.appendChild(first)
      parent.appendChild(second)
      fakeDoc.body.appendChild(parent)

      await waitForCondition(
        () =>
          log.includes('mount:first') && log.includes('mount:second')
      )

      eventsMod.unmountLoad(parent as unknown as Node)
      expect(log).toContain('unmount:first')
      expect(log).toContain('unmount:second')
    } finally {
      console.error = consoleError
    }
  })

  test('skips lifecycle onload on resource tags like img and iframe', async () => {
    const img = fakeDoc.createElement('img')
    const iframe = fakeDoc.createElement('iframe')

    img.setAttribute('data-onload', `${handlerModulePath}#setupResource`)
    iframe.setAttribute(
      'data-onload',
      `${handlerModulePath}#setupResource`
    )
    fakeDoc.body.appendChild(img)
    fakeDoc.body.appendChild(iframe)
    await waitForMicrotasks()

    eventsMod.syncLoadAttribute(
      img as unknown as Element,
      'data-onload'
    )
    await waitForMicrotasks()

    expect(log).toEqual([])
  })
})
