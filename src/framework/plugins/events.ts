import { defaultSenseDir, relativeViewDir } from './shared.ts'

import path from 'node:path'

const browserFilePattern = /[\\/]browser\.ts$/
const defaultViewsDir = path.resolve(
  import.meta.dir,
  '../../app/views'
)
const transpiler = new Bun.Transpiler({ loader: 'ts' })

export function eventHandlerNames(source: string): string[] {
  return transpiler
    .scan(source)
    .exports.filter((name) => name !== 'default')
}

export function buildEventStubs(
  source: string,
  scope: string
): string {
  const names = eventHandlerNames(source)

  if (!names.length) {
    return ''
  }

  return `${names
    .map((name) => {
      const id = `${scope}/${name}`

      return `export function ${name}() {\n  throw new Error(${JSON.stringify(`${id} from browser.ts can only run in the browser.`)})\n}\n${name}.__eventHandler = ${JSON.stringify(id)}`
    })
    .join('\n\n')}\n`
}

export function resolveEventScope(
  dir: string,
  viewsDir = defaultViewsDir,
  senseDir = defaultSenseDir
): string | undefined {
  const viewScope = relativeViewDir(viewsDir, dir)

  if (viewScope) {
    return viewScope
  }

  const senseScope = relativeViewDir(senseDir, dir)

  return senseScope ? `sense/${senseScope}` : undefined
}

export const eventsPlugin: Bun.BunPlugin = {
  name: 'events',
  setup(build) {
    build.onLoad(
      { filter: browserFilePattern },
      async ({ path: file }) => {
        const scope = resolveEventScope(path.dirname(file))

        if (!scope) {
          return undefined
        }

        const source = await Bun.file(file).text()

        return {
          contents: buildEventStubs(source, scope),
          loader: 'js'
        }
      }
    )
  }
}
