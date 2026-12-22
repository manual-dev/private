import { getContext } from './context.ts'
import { getViewAssets } from './view-assets.ts'

import type { ViewComponent } from './types.ts'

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

  return Bun.escapeHTML(String(children))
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
  const props: JsxProps = { ...properties, key }

  delete props.key

  if (type === Fragment) {
    return props.children
  }

  if (typeof type === 'function') {
    const context = getContext()
    const assets = getViewAssets(type as ViewComponent)

    if (assets?.stylesheet) {
      context.pageStylesheets?.add(assets.stylesheet)
    }

    if (assets?.browserScript) {
      context.browserScripts?.add(assets.browserScript)
    }

    return type(props)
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
        : ` ${name}="${Bun.escapeHTML(String(value))}"`
  }

  const openingTag = `<${type}${attributes}>`

  return {
    [html]: voidElements.has(type)
      ? openingTag
      : `${openingTag}${renderChildren(props.children)}</${type}>`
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
