const publicPathPattern = /^\/public\//
const anyPathPattern = /.*/

export const publicPlugin: Bun.BunPlugin = {
  name: 'dforum-public',
  setup(build) {
    build.onResolve({ filter: publicPathPattern }, (args) => {
      if (args.kind === 'url-token') {
        return { path: args.path, external: true }
      }

      return { path: args.path, namespace: 'public' }
    })

    build.onLoad({ filter: anyPathPattern, namespace: 'public' }, (args) => ({
      contents: `export default ${JSON.stringify(args.path)}`,
      loader: 'js'
    }))
  }
}

await Bun.plugin(publicPlugin)
