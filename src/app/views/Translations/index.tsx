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
  value: string
}

function buildRows(): DemoRow[] {
  return [
    {
      feature: m.translations_featureParams(),
      call: "m.translations_greeting({ name: 'Ada' })",
      value: m.translations_greeting({ name: 'Ada' })
    },
    ...pluralCounts.map((count) => ({
      feature: `${m.translations_featurePlurals()} (${count})`,
      call: `m.translations_replyCount({ count: ${count} })`,
      value: m.translations_replyCount({ count })
    })),
    ...statuses.map((status) => ({
      feature: `${m.translations_featureSelect()} (${status})`,
      call: `m.translations_threadStatus({ status: '${status}' })`,
      value: m.translations_threadStatus({ status })
    })),
    {
      feature: m.translations_featureCombined(),
      call: "m.translations_memberActivity({ name: 'Ada', count: 1 })",
      value: m.translations_memberActivity({ name: 'Ada', count: 1 })
    },
    {
      feature: m.translations_featureCombined(),
      call: "m.translations_memberActivity({ name: 'Ada', count: 5 })",
      value: m.translations_memberActivity({ name: 'Ada', count: 5 })
    },
    {
      feature: m.translations_featureNumber(),
      call: 'm.translations_views({ count: 12345.6 })',
      value: m.translations_views({ count: 12345.6 })
    },
    {
      feature: m.translations_featureCurrency(),
      call: "m.translations_currency({ amount: 1234.5, currency: 'EUR' })",
      value: m.translations_currency({
        amount: 1234.5,
        currency: 'EUR'
      })
    },
    {
      feature: m.translations_featureDate(),
      call: 'm.translations_updatedAt({ date })',
      value: m.translations_updatedAt({ date: sampleDate })
    },
    {
      feature: m.translations_featureFallback(),
      call: 'm.translations_englishOnly()',
      value: m.translations_englishOnly()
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
        <div class='translations-table-wrap'>
          <table class='translations-table'>
            <thead>
              <tr>
                <th>{m.translations_colFeature()}</th>
                <th>{m.translations_colCall()}</th>
                <th>{locale}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.call}>
                  <td>{row.feature}</td>
                  <td>
                    <code>{row.call}</code>
                  </td>
                  <td class='is-active'>{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
