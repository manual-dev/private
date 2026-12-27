import { morphChildren } from './morph.ts'

import {
  afterAll,
  beforeAll,
  describe,
  expect,
  test
} from 'bun:test'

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

  nodeType: number
  parentNode: FakeNode | null = null
  childNodes: FakeNode[] = []

  constructor(nodeType: number) {
    this.nodeType = nodeType
  }

  get firstChild(): FakeNode | null {
    return this.childNodes[0] ?? null
  }

  get nextSibling(): FakeNode | null {
    if (!this.parentNode) {
      return null
    }

    const index = this.parentNode.childNodes.indexOf(this)

    return index === -1 ? null : (this.parentNode.childNodes[index + 1] ?? null)
  }

  get isConnected(): boolean {
    return this.parentNode !== null
  }

  appendChild<T extends FakeNode>(child: T): T {
    return this.insertBefore(child, null)
  }

  insertBefore<T extends FakeNode>(
    child: T,
    reference: FakeNode | null
  ): T {
    if (child.parentNode) {
      const prev = child.parentNode.childNodes.indexOf(child)

      if (prev !== -1) {
        child.parentNode.childNodes.splice(prev, 1)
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

    return child
  }

  replaceChild<T extends FakeNode>(next: FakeNode, current: T): T {
    const index = this.childNodes.indexOf(current)

    if (index !== -1) {
      if (next.parentNode) {
        next.parentNode.childNodes.splice(
          next.parentNode.childNodes.indexOf(next),
          1
        )
      }

      this.childNodes[index] = next
      setParent(next, this)
      setParent(current, null)
    }

    return current
  }

  remove(): void {
    if (!this.parentNode) {
      return
    }

    const index = this.parentNode.childNodes.indexOf(this)

    if (index !== -1) {
      this.parentNode.childNodes.splice(index, 1)
    }

    this.parentNode = null
  }

  getRootNode(): FakeNode {
    return this.parentNode ? this.parentNode.getRootNode() : this
  }
}

function setParent(node: FakeNode, parent: FakeNode | null): void {
  Object.assign(node, { parentNode: parent })
}

class FakeElement extends FakeNode {
  localName: string
  namespaceURI = 'http://www.w3.org/1999/xhtml'
  private attrs = new Map<string, string>()

  constructor(tagName: string, attrs: Record<string, string> = {}) {
    super(FakeNode.ELEMENT_NODE)
    this.localName = tagName.toLowerCase()

    for (const [name, value] of Object.entries(attrs)) {
      this.attrs.set(name, value)
    }
  }

  get id(): string {
    return this.attrs.get('id') ?? ''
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
  }

  removeAttribute(name: string): void {
    this.attrs.delete(name)
  }
}

function getIdKey(node: Node): string | undefined {
  return node instanceof FakeElement ? node.id || undefined : undefined
}

let savedGlobals: Record<string, unknown> = {}

beforeAll(() => {
  const globals = globalThis as Record<string, unknown>

  savedGlobals = {
    Node: globals.Node,
    Element: globals.Element,
    HTMLInputElement: globals.HTMLInputElement,
    HTMLTextAreaElement: globals.HTMLTextAreaElement,
    HTMLSelectElement: globals.HTMLSelectElement,
    HTMLOptionElement: globals.HTMLOptionElement
  }

  globals.Node = FakeNode
  globals.Element = FakeElement
  globals.HTMLInputElement = class {}
  globals.HTMLTextAreaElement = class {}
  globals.HTMLSelectElement = class {}
  globals.HTMLOptionElement = class {}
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

describe('morph.ts lifecycle callbacks', () => {
  test('calls onUnmount before replaceChild and onMount after replaceChild', () => {
    const from = new FakeElement('main')
    const oldChild = new FakeElement('section', { name: 'old' })

    from.appendChild(oldChild)

    const to = new FakeElement('main')
    const newChild = new FakeElement('article', { name: 'new' })

    to.appendChild(newChild)

    const events: string[] = []

    morphChildren(from as unknown as Node, to as unknown as Node, {
      onUnmount: (node) => {
        events.push(
          `unmount:${(node as unknown as FakeElement).getAttribute('name')}:connected=${node.isConnected}`
        )
      },
      onMount: (node) => {
        events.push(
          `mount:${(node as unknown as FakeElement).getAttribute('name')}:connected=${node.isConnected}`
        )
      }
    })

    expect(events).toEqual([
      'unmount:old:connected=true',
      'mount:new:connected=true'
    ])
  })

  test('calls onMount for inserted nodes and onUnmount for removed trailing nodes', () => {
    const from = new FakeElement('div')
    const keep = new FakeElement('p', { id: 'keep' })
    const trailing = new FakeElement('span', { id: 'drop' })

    from.appendChild(keep)
    from.appendChild(trailing)

    const to = new FakeElement('div')

    to.appendChild(new FakeElement('p', { id: 'keep' }))
    to.appendChild(new FakeElement('div', { id: 'added' }))

    const events: string[] = []

    morphChildren(from as unknown as Node, to as unknown as Node, {
      getKey: getIdKey,
      onUnmount: (node) => {
        events.push(`unmount:${(node as unknown as FakeElement).id}`)
      },
      onMount: (node) => {
        events.push(`mount:${(node as unknown as FakeElement).id}`)
      }
    })

    expect(events).toEqual(['mount:added', 'unmount:drop'])
  })

  test('reports added, updated, and removed attributes via onAttributeChange', () => {
    const from = new FakeElement('div')
    const current = new FakeElement('section', {
      'data-onload': '/a.js#setupA',
      'data-old': '1'
    })

    from.appendChild(current)

    const to = new FakeElement('div')

    to.appendChild(
      new FakeElement('section', {
        'data-onload': '/b.js#setupB',
        'data-new': '2'
      })
    )

    const changes: string[] = []

    morphChildren(from as unknown as Node, to as unknown as Node, {
      onAttributeChange: (_el, name) => {
        changes.push(name)
      }
    })

    expect(changes).toEqual(['data-onload', 'data-new', 'data-old'])
  })

  test('reorders keyed elements without unmounting or remounting them', () => {
    const from = new FakeElement('div')
    const a = new FakeElement('div', { id: 'a' })
    const b = new FakeElement('div', { id: 'b' })

    from.appendChild(a)
    from.appendChild(b)

    const to = new FakeElement('div')

    to.appendChild(new FakeElement('div', { id: 'b' }))
    to.appendChild(new FakeElement('div', { id: 'a' }))

    const events: string[] = []

    morphChildren(from as unknown as Node, to as unknown as Node, {
      getKey: getIdKey,
      onUnmount: () => {
        events.push('unmount')
      },
      onMount: () => {
        events.push('mount')
      }
    })

    expect(events).toEqual([])
    expect(
      from.childNodes.map((child) => (child as FakeElement).id)
    ).toEqual(['b', 'a'])
  })

  test('leaves data-morph-ignore nodes untouched without calling onUnmount', () => {
    const from = new FakeElement('div')
    const ignored = new FakeElement('svg', {
      id: 'icon-sprite',
      'data-morph-ignore': ''
    })

    from.appendChild(ignored)

    const to = new FakeElement('div')
    const events: string[] = []

    morphChildren(from as unknown as Node, to as unknown as Node, {
      onUnmount: () => {
        events.push('unmount')
      }
    })

    expect(events).toEqual([])
    expect(from.childNodes).toEqual([ignored])
  })
})
