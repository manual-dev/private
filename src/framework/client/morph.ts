export interface MorphOptions {
  getKey?: (node: Node) => string | undefined
  skipAdd?: (node: Node) => boolean
  skipUpdate?: (current: Node, next: Node) => boolean
  preserveFormState?: boolean
  preserveHeadKeys?: ReadonlySet<string>
  onMount?: (node: Node) => void
  onUnmount?: (node: Node) => void
  onAttributeChange?: (element: Element, name: string) => void
}

type KeyFn = (node: Node) => string | undefined

type ParentWithMoveBefore = Node & {
  moveBefore?: (node: Node, child: Node | null) => void
}

function isSameNode(
  current: Node,
  next: Node,
  getKey?: KeyFn
): boolean {
  if (current.nodeType !== next.nodeType) {
    return false
  }

  if (current.nodeType !== Node.ELEMENT_NODE) {
    return true
  }

  const from = current as Element
  const to = next as Element

  return (
    from.localName === to.localName &&
    from.namespaceURI === to.namespaceURI &&
    getKey?.(from) === getKey?.(to)
  )
}

function isDirtyControl(
  element: Element,
  preserveFormState: boolean
): boolean {
  if (!preserveFormState) {
    return false
  }

  const isEditable =
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement ||
    element instanceof HTMLSelectElement

  if (!isEditable) {
    return false
  }

  if (element === element.ownerDocument.activeElement) {
    return true
  }

  if (element instanceof HTMLInputElement) {
    return (
      element.value !== element.defaultValue ||
      element.checked !== element.defaultChecked
    )
  }

  if (element instanceof HTMLTextAreaElement) {
    return element.value !== element.defaultValue
  }

  return [...element.options].some(
    (option) => option.selected !== option.defaultSelected
  )
}

function syncAttributes(
  from: Element,
  to: Element,
  preserveOpen = false,
  onAttributeChange?: (element: Element, name: string) => void
): void {
  for (const attr of to.attributes) {
    if (preserveOpen && attr.name === 'open') {
      continue
    }

    if (attr.namespaceURI) {
      if (
        from.getAttributeNS(attr.namespaceURI, attr.localName) !==
        attr.value
      ) {
        from.setAttributeNS(
          attr.namespaceURI,
          attr.prefix === 'xmlns' ? attr.name : attr.localName,
          attr.value
        )
        onAttributeChange?.(from, attr.name)
      }
    } else if (from.getAttribute(attr.name) !== attr.value) {
      from.setAttribute(attr.name, attr.value)
      onAttributeChange?.(from, attr.name)
    }
  }

  for (let i = from.attributes.length - 1; i >= 0; i -= 1) {
    const attr = from.attributes[i]

    if (preserveOpen && attr.name === 'open') {
      continue
    }

    if (attr.namespaceURI) {
      if (!to.hasAttributeNS(attr.namespaceURI, attr.localName)) {
        from.removeAttributeNS(attr.namespaceURI, attr.localName)
        onAttributeChange?.(from, attr.name)
      }
    } else if (!to.hasAttribute(attr.name)) {
      from.removeAttribute(attr.name)
      onAttributeChange?.(from, attr.name)
    }
  }
}

function syncControlProps(from: Element, to: Element): void {
  if (
    from instanceof HTMLInputElement &&
    to instanceof HTMLInputElement
  ) {
    const input = from

    if (input.type !== 'file' && input.value !== to.value) {
      input.value = to.value
    }

    if (input.checked !== to.checked) {
      input.checked = to.checked
    }

    if (input.disabled !== to.disabled) {
      input.disabled = to.disabled
    }

    return
  }

  if (
    from instanceof HTMLTextAreaElement &&
    to instanceof HTMLTextAreaElement
  ) {
    const textarea = from

    if (textarea.value !== to.value) {
      textarea.value = to.value
    }

    if (textarea.disabled !== to.disabled) {
      textarea.disabled = to.disabled
    }

    return
  }

  if (
    from instanceof HTMLOptionElement &&
    to instanceof HTMLOptionElement
  ) {
    const option = from

    if (option.selected !== to.selected) {
      option.selected = to.selected
    }

    if (option.disabled !== to.disabled) {
      option.disabled = to.disabled
    }
  }
}

function moveNodeBefore(
  parent: Node,
  node: Node,
  before: Node | null
): void {
  if (node === before) {
    return
  }

  const target = parent as ParentWithMoveBefore

  if (
    typeof target.moveBefore === 'function' &&
    node.isConnected &&
    node.getRootNode() === parent.getRootNode()
  ) {
    target.moveBefore(node, before)

    return
  }

  parent.insertBefore(node, before)
}

function indexKeyedChildren(
  start: Node | null,
  getKey: KeyFn
): Map<string, Node> {
  const map = new Map<string, Node>()
  let cursor = start

  while (cursor) {
    const key = getKey(cursor)

    if (key !== undefined && !map.has(key)) {
      map.set(key, cursor)
    }

    cursor = cursor.nextSibling
  }

  return map
}

function morphNode(
  current: Node,
  next: Node,
  options: MorphOptions
): void {
  if (options.skipUpdate?.(current, next)) {
    return
  }

  if (
    current.nodeType === Node.TEXT_NODE ||
    current.nodeType === Node.COMMENT_NODE
  ) {
    const fromText = current as CharacterData
    const toText = next as CharacterData

    if (fromText.data !== toText.data) {
      fromText.data = toText.data
    }

    return
  }

  if (
    current.nodeType !== Node.ELEMENT_NODE ||
    next.nodeType !== Node.ELEMENT_NODE
  ) {
    return
  }

  const from = current as Element
  const to = next as Element
  const preserve = options.preserveFormState ?? false
  const dirty = isDirtyControl(from, preserve)
  const preserveOpen = preserve && from.localName === 'details'

  syncAttributes(from, to, preserveOpen, options.onAttributeChange)

  if (dirty) {
    // WHY: Keep focused or edited form controls intact during background refreshes.
    return
  }

  if (
    from instanceof HTMLInputElement ||
    from instanceof HTMLTextAreaElement
  ) {
    syncControlProps(from, to)

    return
  }

  morphChildren(from, to, options)
  syncControlProps(from, to)
}

function isIgnoredNode(node: Node): boolean {
  return (
    node instanceof Element && node.hasAttribute('data-morph-ignore')
  )
}

export function morphChildren(
  from: Node,
  to: Node,
  options: MorphOptions = {}
): void {
  const getKey = options.getKey
  let current = from.firstChild
  let next = to.firstChild
  let keyed: Map<string, Node> | undefined

  while (next) {
    const afterNext = next.nextSibling

    if (current && isIgnoredNode(current)) {
      if (isSameNode(current, next, getKey)) {
        next = afterNext
      }

      current = current.nextSibling
      continue
    }

    if (current && isSameNode(current, next, getKey)) {
      if (keyed && getKey) {
        const currentKey = getKey(current)

        if (currentKey !== undefined) {
          keyed.delete(currentKey)
        }
      }

      morphNode(current, next, options)
      current = current.nextSibling
      next = afterNext
      continue
    }

    const nextKey = getKey?.(next)

    if (nextKey !== undefined && getKey) {
      keyed ??= indexKeyedChildren(current, getKey)

      const match = keyed.get(nextKey)

      if (match && isSameNode(match, next, getKey)) {
        keyed.delete(nextKey)
        moveNodeBefore(from, match, current)
        morphNode(match, next, options)
        next = afterNext
        continue
      }
    }

    if (options.skipAdd?.(next)) {
      next = afterNext
      continue
    }

    if (current && getKey?.(current) === undefined) {
      const afterCurrent = current.nextSibling

      options.onUnmount?.(current)
      from.replaceChild(next, current)
      options.onMount?.(next)
      current = afterCurrent
    } else {
      from.insertBefore(next, current)
      options.onMount?.(next)
    }

    next = afterNext
  }

  while (current) {
    const afterCurrent = current.nextSibling

    if (!isIgnoredNode(current)) {
      options.onUnmount?.(current)
      current.remove()
    }

    current = afterCurrent
  }
}

function getHeadKey(element: Element): string | undefined {
  const tag = element.localName

  if (tag === 'title') {
    return 'title'
  }

  if (tag === 'meta') {
    if (element.hasAttribute('charset')) {
      return 'meta:charset'
    }

    for (const attr of ['name', 'property', 'http-equiv']) {
      const value = element.getAttribute(attr)

      if (value !== null) {
        return `meta:${attr}:${value.toLowerCase()}`
      }
    }

    return undefined
  }

  if (tag === 'link') {
    const rel = element.getAttribute('rel') ?? ''
    const href = element.getAttribute('href') ?? ''

    return href ? `link:${rel.toLowerCase()}:${href}` : undefined
  }

  if (tag === 'script') {
    const src = element.getAttribute('src')

    return src ? `script:${src}` : undefined
  }

  return element.id ? `id:${element.id}` : undefined
}

function syncHead(
  current: HTMLHeadElement,
  next: HTMLHeadElement,
  preserveHeadKeys?: ReadonlySet<string>
): void {
  const existing = new Map<string, Element>()
  const existingUnkeyed = new Set<string>()
  const nextKeys = new Set<string>()
  const nextUnkeyed = new Set<string>()

  for (const child of current.children) {
    const key = getHeadKey(child)

    if (key) {
      existing.set(key, child)
    } else {
      existingUnkeyed.add(child.outerHTML)
    }
  }

  for (const child of Array.from(next.children)) {
    const key = getHeadKey(child)

    if (key) {
      nextKeys.add(key)

      const match = existing.get(key)

      if (!match) {
        current.append(child)
        continue
      }

      if (key === 'title') {
        if (match.textContent !== child.textContent) {
          match.textContent = child.textContent
        }
      } else if (child.localName === 'style') {
        if (match.textContent !== child.textContent) {
          match.textContent = child.textContent
        }

        syncAttributes(match, child)
      } else if (
        child.localName !== 'script' &&
        child.localName !== 'link'
      ) {
        syncAttributes(match, child)
      }

      continue
    }

    const html = child.outerHTML

    nextUnkeyed.add(html)

    if (!existingUnkeyed.has(html)) {
      current.append(child)
    }
  }

  for (const child of Array.from(current.children)) {
    const key = getHeadKey(child)
    const shouldRemove = key
      ? !nextKeys.has(key) && !preserveHeadKeys?.has(key)
      : !nextUnkeyed.has(child.outerHTML)

    if (shouldRemove) {
      child.remove()
    }
  }
}

export function morphDocument(
  current: Document,
  next: Document,
  options: MorphOptions = {}
): void {
  syncAttributes(
    current.documentElement,
    next.documentElement,
    false,
    options.onAttributeChange
  )
  syncHead(current.head, next.head, options.preserveHeadKeys)
  syncAttributes(
    current.body,
    next.body,
    false,
    options.onAttributeChange
  )
  morphChildren(current.body, next.body, options)
}
