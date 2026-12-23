import LanguagePicker from '../LanguagePicker/index.tsx'

import favicon from '/public/favicon.svg'

import Shell from '../Shell/index.tsx'

export default ({ children, locale, locales }) => {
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
