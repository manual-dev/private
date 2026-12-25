const publicPathPattern = /^\/public\//
const anyPathPattern = /.*/

export const publicPlugin: Bun.BunPlugin = {
  name: 'public',
  setup(build) {
    build.onResolve({ filter: publicPathPattern }, (args) =>
      args.kind === 'url-token' || args.importer.endsWith('.css')
        ? { path: args.path, external: true }
        : { path: args.path, namespace: 'public' }
    )

    build.onLoad(
      { filter: anyPathPattern, namespace: 'public' },
      (args) => ({
        contents: `export default ${JSON.stringify(args.path)}`,
        loader: 'js'
      })
    )
  }
}
