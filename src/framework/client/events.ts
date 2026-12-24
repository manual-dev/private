type EventHandler = (event: Event) => unknown

const eventNames = [
  'onclick',
  'ondblclick',
  'oninput',
  'onchange',
  'onsubmit',
  'onkeydown',
  'onkeyup',
  'onkeypress',
  'onfocus',
  'onblur',
  'onpointerdown',
  'onpointerup',
  'onpointermove',
  'onpointerover',
  'onpointerout',
  'onpointerenter',
  'onpointerleave',
  'onmousedown',
  'onmouseup',
  'onmousemove',
  'onmouseover',
  'onmouseout',
  'onmouseenter',
  'onmouseleave',
  'ontoggle',
  'onscroll',
  'onscrollend',
  'onwheel',
  'oncontextmenu',
  'ondragstart',
  'ondragover',
  'ondragleave',
  'ondrop',
  'ondragend',
  'onanimationend',
  'ontransitionend',
  'onerror',
  'onload'
]

const wiredSelector = eventNames
  .map((name) => `[data-${name}]`)
  .join(',')
const handlers = new Map<string, EventHandler>()

export function wireEvents(root: ParentNode = document): void {
  for (const element of root.querySelectorAll<HTMLElement>(
    wiredSelector
  )) {
    for (const attr of element.attributes) {
      if (!attr.name.startsWith('data-on')) {
        continue
      }

      const handler = handlers.get(attr.value)

      if (handler) {
        ;(element as unknown as Record<string, unknown>)[
          attr.name.slice(5)
        ] = handler
      }
    }
  }
}

export function registerHandlers(
  scope: string,
  exports: Record<string, unknown>
): void {
  for (const [name, value] of Object.entries(exports)) {
    if (name !== 'default' && typeof value === 'function') {
      handlers.set(`${scope}/${name}`, value as EventHandler)
    }
  }

  wireEvents(document)
}
