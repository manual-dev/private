import { getActionUrl } from './actions.ts'
import { getContext } from './context.ts'

import type {
  ActionFunction,
  DocumentComponent,
  ViewComponent
} from './types.ts'

export interface ViewAssets {
  stylesheet?: string
  browserScript?: string
}

const viewAssets = new WeakMap<
  ViewComponent | DocumentComponent,
  ViewAssets
>()

export function registerViewAssets(
  view: ViewComponent | DocumentComponent,
  assets: ViewAssets
): void {
  viewAssets.set(view, assets)
}

export function getViewAssets(
  view: ViewComponent | DocumentComponent
): ViewAssets | undefined {
  return viewAssets.get(view)
}

const html = Symbol.for('dforum.html')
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
    const assets = viewAssets.get(type as ViewComponent)

    if (assets?.stylesheet) {
      getContext().stylesheets?.add(assets.stylesheet)
    }

    if (assets?.browserScript) {
      getContext().scripts?.add(assets.browserScript)
    }

    return type(
      key === undefined ? properties : { ...properties, key }
    )
  }

  let props = properties
  let prefix = ''

  if (type === 'form' && typeof properties.action === 'function') {
    const action = properties.action as ActionFunction
    const registered = getActionUrl(action)

    if (!registered) {
      throw new TypeError(
        `Form action "${action.name || '(anonymous)'}" must be exported from a colocated api.ts file.`
      )
    }

    const context = getContext()
    const csrfToken = (context.csrfToken ??= Bun.CSRF.generate())

    props = {
      ...properties,
      action: registered,
      method: properties.method ?? 'post'
    }
    prefix = `<input type="hidden" name="_dforum_client" value="1" disabled><input type="hidden" name="_dforum_csrf" value="${Bun.escapeHTML(csrfToken)}">`
  }

  let attributes = ''

  for (const name in props) {
    if (name === 'children' || name === 'key' || name === 'ref') {
      continue
    }

    const value = props[name]

    if (value == null || value === false) {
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
      : `${openingTag}${prefix}${renderChildren(props.children)}</${type}>`
  }
}

export { jsx as jsxs }

export function renderToString(node: unknown): string {
  return renderChildren(node)
}

export namespace JSX {
  export type Element = unknown
  export interface IntrinsicElements {
    [elemName: string]: JsxProps
  }
}
