import { getContext } from '../../context.ts'
import { renderToString } from '../../jsx.ts'

import type { RequestContext } from '../../context.ts'

export interface HeadProps {
  children?: unknown
}

export const DEFAULT_TITLE = 'dforum'
export const DEFAULT_FAVICON = '/public/favicon.svg'

const titleTagPattern = /<title\b[^>]*>[\s\S]*?<\/title>/i
const iconLinkPattern =
  /<link\b[^>]*\brel=["'](?:shortcut\s+)?icon["'][^>]*>/i
const stylesheetLinkPattern =
  /<link\b[^>]*\brel=["']stylesheet["'][^>]*>/gi

interface HeadState {
  title: string
  icon: string
  stylesheets: string[]
  extras: string[]
}

const headStates = new WeakMap<RequestContext, HeadState>()

function getHeadState(context: RequestContext): HeadState {
  let state = headStates.get(context)

  if (!state) {
    state = {
      title: `<title>${DEFAULT_TITLE}</title>`,
      icon: `<link rel="icon" type="image/svg+xml" href="${DEFAULT_FAVICON}">`,
      stylesheets: [],
      extras: []
    }
    headStates.set(context, state)
  }

  return state
}

function serializeHeadState(state: HeadState): string {
  return `${state.title}${state.icon}${state.stylesheets.join('')}${state.extras.join('')}`
}

export async function Head({ children }: HeadProps): Promise<null> {
  const context = getContext()
  const markup = await renderToString(children)

  if (!markup) {
    return null
  }

  const state = getHeadState(context)
  let remaining = markup.replace(titleTagPattern, (match) => {
    state.title = match

    return ''
  })

  remaining = remaining.replace(iconLinkPattern, (match) => {
    state.icon = match

    return ''
  })

  remaining = remaining.replaceAll(stylesheetLinkPattern, (match) => {
    state.stylesheets.push(match)

    return ''
  })

  if (remaining) {
    state.extras.push(remaining)
  }

  context.headString = serializeHeadState(state)

  return null
}
