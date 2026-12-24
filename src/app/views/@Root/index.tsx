import favicon from '/public/favicon.svg'

import Shell from '../Shell/index.tsx'

export default ({ children, locale }) => {
  return (
    <html lang={locale}>
      <head>
        <title>dforum</title>
        <link
          rel='icon'
          type='image/svg+xml'
          href={favicon}
        />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  )
}
