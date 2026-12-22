const publicPathPattern = /^\/public\//
const anyPathPattern = /.*/

export function createPublicPlugin(): Bun.BunPlugin {
  return {
    name: 'public',
    setup(build) {
      build.onResolve({ filter: publicPathPattern }, (args) => {
        if (args.kind === 'url-token') {
          return { path: args.path, external: true }
        }

        return { path: args.path, namespace: 'public' }
      })

      build.onLoad(
        { filter: anyPathPattern, namespace: 'public' },
        (args) => ({
          contents: `export default ${JSON.stringify(args.path)}`,
          loader: 'js'
        })
      )
    }
  }
}

export const publicPlugin = createPublicPlugin()
