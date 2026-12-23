import { getContext } from '../context.ts'
import { renderToString } from '../jsx.ts'

export interface HeadProps {
  children?: unknown
}

export function Head({ children }: HeadProps): null {
  const context = getContext()
  const markup = renderToString(children)

  if (markup) {
    ;(context.head ??= []).push(markup)
  }

  return null
}
