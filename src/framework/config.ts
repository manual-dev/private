export const appConfig = {
  port: Number(Bun.env.PORT || 3333),
  appPort: Number(Bun.env.APP_PORT_INTERNAL || Bun.env.PORT || 3333),
  host: Bun.env.HOST || '127.0.0.1',
  staticDir: Bun.env.STATIC_DIR || 'dist/static',
  publicDir: Bun.env.PUBLIC_DIR || 'src/app/public',
  uploadsDir: Bun.env.UPLOADS_DIR || 'data/uploads'
}
