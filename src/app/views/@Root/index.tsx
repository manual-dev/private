import LanguagePicker from '../LanguagePicker/index.tsx'

import favicon from '/public/favicon.svg'

export default ({
  children,
  locale,
  locales
}) => {
  return (
    <html lang={locale}>
      <head>
        <meta charSet='utf-8' />
        <meta
          name='viewport'
          content='width=device-width, initial-scale=1'
        />
        <title>dforum</title>
        <link
          rel='icon'
          type='image/svg+xml'
          href={favicon}
        />
      </head>
      <body>
        <main
          id='main'
          class='main'
          tabindex='-1'
        >
          {children}
          {/* <LanguagePicker
            locale={locale}
            locales={locales}
          /> */}
        </main>
      </body>
    </html>
  )
}
