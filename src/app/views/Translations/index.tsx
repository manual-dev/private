import { getContext } from '#context'
import { locales } from '#i18n'
import { m } from '#messages'
import LanguagePicker from '../LanguagePicker/index.tsx'

export const route = '/translations'

const sampleDate = new Date('2026-12-22T12:00:00Z')
const pluralCounts = [0, 1, 5] as const
const statuses = ['open', 'pinned', 'locked'] as const

interface DemoRow {
  feature: string
  call: string
  render: (locale?: string) => string
}

function buildRows(): DemoRow[] {
  return [
    {
      feature: m.translations_featureParams(),
      call: "m.translations_greeting({ name: 'Ada' })",
      render: (locale) =>
        m.translations_greeting(
          { name: 'Ada' },
          locale ? { locale: locale as 'en' | 'es' | 'fr' } : undefined
        )
    },
    ...pluralCounts.map((count) => ({
      feature: `${m.translations_featurePlurals()} (${count})`,
      call: `m.translations_replyCount({ count: ${count} })`,
      render: (locale?: string) =>
        m.translations_replyCount(
          { count },
          locale ? { locale: locale as 'en' | 'es' | 'fr' } : undefined
        )
    })),
    ...statuses.map((status) => ({
      feature: `${m.translations_featureSelect()} (${status})`,
      call: `m.translations_threadStatus({ status: '${status}' })`,
      render: (locale?: string) =>
        m.translations_threadStatus(
          { status },
          locale ? { locale: locale as 'en' | 'es' | 'fr' } : undefined
        )
    })),
    {
      feature: m.translations_featureCombined(),
      call: "m.translations_memberActivity({ name: 'Ada', count: 1 })",
      render: (locale) =>
        m.translations_memberActivity(
          { name: 'Ada', count: 1 },
          locale ? { locale: locale as 'en' | 'es' | 'fr' } : undefined
        )
    },
    {
      feature: m.translations_featureCombined(),
      call: "m.translations_memberActivity({ name: 'Ada', count: 5 })",
      render: (locale) =>
        m.translations_memberActivity(
          { name: 'Ada', count: 5 },
          locale ? { locale: locale as 'en' | 'es' | 'fr' } : undefined
        )
    },
    {
      feature: m.translations_featureNumber(),
      call: 'm.translations_views({ count: 12345.6 })',
      render: (locale) =>
        m.translations_views(
          { count: 12345.6 },
          locale ? { locale: locale as 'en' | 'es' | 'fr' } : undefined
        )
    },
    {
      feature: m.translations_featureCurrency(),
      call: "m.translations_currency({ amount: 1234.5, currency: 'EUR' })",
      render: (locale) =>
        m.translations_currency(
          { amount: 1234.5, currency: 'EUR' },
          locale ? { locale: locale as 'en' | 'es' | 'fr' } : undefined
        )
    },
    {
      feature: m.translations_featureDate(),
      call: 'm.translations_updatedAt({ date })',
      render: (locale) =>
        m.translations_updatedAt(
          { date: sampleDate },
          locale ? { locale: locale as 'en' | 'es' | 'fr' } : undefined
        )
    },
    {
      feature: m.translations_featureFallback(),
      call: 'm.translations_englishOnly()',
      render: (locale) =>
        m.translations_englishOnly(
          {},
          locale ? { locale: locale as 'en' | 'es' | 'fr' } : undefined
        )
    }
  ]
}

export default () => {
  const { locale } = getContext()
  const rows = buildRows()

  return (
    <section class='translations-demo'>
      <header class='translations-header'>
        <p>
          <a href='/'>{m.translations_back()}</a>
        </p>
        <div class='translations-title-row'>
          <h1>{m.translations_title()}</h1>
          <LanguagePicker
            locale={locale}
            locales={locales}
          />
        </div>
        <p class='translations-subtitle'>
          {m.translations_subtitle()}
        </p>
      </header>

      <div class='translations-block'>
        <h2>
          {m.translations_activeHeading()} (<code>{locale}</code>)
        </h2>
        <ul class='translations-cards'>
          {rows.slice(0, 4).map((row) => (
            <li
              class='translations-card'
              key={row.call}
            >
              <span class='translations-label'>{row.feature}</span>
              <strong class='translations-value'>{row.render()}</strong>
              <code>{row.call}</code>
            </li>
          ))}
        </ul>
      </div>

      <div class='translations-block'>
        <h2>{m.translations_compareHeading()}</h2>
        <div class='translations-table-wrap'>
          <table class='translations-table'>
            <thead>
              <tr>
                <th>{m.translations_colFeature()}</th>
                <th>{m.translations_colCall()}</th>
                {locales.map((code) => (
                  <th
                    key={code}
                    class={code === locale ? 'is-active' : undefined}
                  >
                    {code}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.call}>
                  <td>{row.feature}</td>
                  <td>
                    <code>{row.call}</code>
                  </td>
                  {locales.map((code) => (
                    <td
                      key={code}
                      class={code === locale ? 'is-active' : undefined}
                    >
                      {row.render(code)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
