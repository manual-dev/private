import { getContext, setCsrfCookie } from './context.ts'

export interface ViewComponent<P = Record<string, unknown>> {
  (props?: P): unknown
}

export interface ViewEntry {
  render: ViewComponent
  stylesheets: readonly string[]
  scripts: readonly string[]
}

export interface ActionContext {
  data: Record<string, FormDataEntryValue | FormDataEntryValue[]>
}

export interface ActionFunction {
  (context: ActionContext): unknown
  __actionUrl?: string
}

export interface EventHandlerFunction<E = Event> {
  (event: E): unknown
  __eventHandler?: string
}

const html = Symbol.for('dforum.html')
const eventAttrPattern = /^on[a-z]+$/i
const dataEventAttrPattern = /^data-on[a-z]+$/i
let eventManifest: Readonly<Record<string, string>> = {}

export function setEventManifest(
  manifest: Readonly<Record<string, string>>
): void {
  eventManifest = manifest
}

function resolveEventAttr(handler: string): string {
  const chunkUrl = eventManifest[handler]

  if (!chunkUrl) {
    return handler
  }

  const slashIndex = handler.lastIndexOf('/')
  const exportName =
    slashIndex === -1 ? handler : handler.slice(slashIndex + 1)

  return `${chunkUrl}#${exportName}`
}

const voidElements = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr'
])

function formatText(value: unknown): string {
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'bigint' ||
    typeof value === 'boolean'
  ) {
    return `${value}`
  }

  return ''
}

function renderChildren(children: unknown): string {
  if (Array.isArray(children)) {
    let output = ''

    for (const child of children) {
      output += renderChildren(child)
    }

    return output
  }

  if (children == null || typeof children === 'boolean') {
    return ''
  }

  if (typeof children === 'object' && html in children) {
    return (children as Record<symbol, string>)[html]
  }

  return Bun.escapeHTML(formatText(children))
}

export interface FragmentProps {
  children?: unknown
}

export function Fragment({ children }: FragmentProps): unknown {
  return children
}

export interface JsxProps extends Record<string, unknown> {
  children?: unknown
  key?: unknown
  ref?: unknown
}

export function jsx(
  type: string | typeof Fragment | ViewComponent,
  properties: JsxProps = {},
  key?: unknown
): unknown {
  if (type === Fragment) {
    return properties.children
  }

  if (typeof type === 'function') {
    return type(
      key === undefined ? properties : { ...properties, key }
    )
  }

  let attributes = ''

  for (const name in properties) {
    if (name === 'children' || name === 'key' || name === 'ref') {
      continue
    }

    const value = properties[name]

    if (value == null || value === false) {
      continue
    }

    if (eventAttrPattern.test(name)) {
      const handler = (value as EventHandlerFunction).__eventHandler

      if (
        typeof value !== 'function' ||
        typeof handler !== 'string'
      ) {
        throw new Error(
          `Event handler "${name}" on <${type}> must be a function imported from browser.ts.`
        )
      }

      attributes += ` data-${name.toLowerCase()}="${Bun.escapeHTML(resolveEventAttr(handler))}"`
      continue
    }

    if (dataEventAttrPattern.test(name) && typeof value === 'string') {
      attributes += ` ${name.toLowerCase()}="${Bun.escapeHTML(resolveEventAttr(value))}"`
      continue
    }

    if (
      (name === 'formaction' || name === 'formAction') &&
      typeof value === 'function'
    ) {
      const registered = (value as ActionFunction).__actionUrl

      if (!registered) {
        throw new TypeError(
          `formaction "${value.name || '(anonymous)'}" must be exported from a colocated api.ts file.`
        )
      }

      setCsrfCookie(getContext())
      attributes += ` formaction="${Bun.escapeHTML(registered)}"`

      if (
        properties.formmethod == null &&
        properties.formMethod == null
      ) {
        attributes += ' formmethod="post"'
      }

      continue
    }

    attributes +=
      value === true
        ? ` ${name}`
        : ` ${name}="${Bun.escapeHTML(formatText(value))}"`
  }

  const openingTag = `<${type}${attributes}>`

  return {
    [html]: voidElements.has(type)
      ? openingTag
      : `${openingTag}${renderChildren(properties.children)}</${type}>`
  }
}

export { jsx as jsxs }

export function rawHtml(markup: string): unknown {
  return { [html]: markup }
}

export function renderToString(node: unknown): string {
  return renderChildren(node)
}

export namespace JSX {
  export type Element = unknown
  export interface IntrinsicElements {
    [elemName: string]: JsxProps
  }
}
