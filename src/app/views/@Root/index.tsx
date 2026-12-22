import LanguagePicker from '../LanguagePicker/index.tsx'

import favicon from '/public/favicon.svg'

export default ({
  children,
  locale,
  locales,
  stylesheets = [],
  scripts = []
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
        {stylesheets.map((href) => (
          <link
            rel='stylesheet'
            href={href}
          />
        ))}
        {scripts.map((src) => (
          <script
            type='module'
            src={src}
          />
        ))}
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
