import { getContext } from '#context'
import { locales } from '#i18n'
import m from './messages'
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
      feature: m.featureParams(),
      call: "m.greeting({ name: 'Ada' })",
      value: m.greeting({ name: 'Ada' })
    },
    ...pluralCounts.map((count) => ({
      feature: `${m.featurePlurals()} (${count})`,
      call: `m.replyCount({ count: ${count} })`,
      value: m.replyCount({ count })
    })),
    ...statuses.map((status) => ({
      feature: `${m.featureSelect()} (${status})`,
      call: `m.threadStatus({ status: '${status}' })`,
      value: m.threadStatus({ status })
    })),
    {
      feature: m.featureCombined(),
      call: "m.memberActivity({ name: 'Ada', count: 1 })",
      value: m.memberActivity({ name: 'Ada', count: 1 })
    },
    {
      feature: m.featureCombined(),
      call: "m.memberActivity({ name: 'Ada', count: 5 })",
      value: m.memberActivity({ name: 'Ada', count: 5 })
    },
    {
      feature: m.featureNumber(),
      call: 'm.views({ count: 12345.6 })',
      value: m.views({ count: 12345.6 })
    },
    {
      feature: m.featureCurrency(),
      call: "m.currency({ amount: 1234.5, currency: 'EUR' })",
      value: m.currency({
        amount: 1234.5,
        currency: 'EUR'
      })
    },
    {
      feature: m.featureDate(),
      call: 'm.updatedAt({ date })',
      value: m.updatedAt({ date: sampleDate })
    },
    {
      feature: m.featureFallback(),
      call: 'm.englishOnly()',
      value: m.englishOnly()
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
          <a href='/'>{m.back()}</a>
        </p>
        <div class='translations-title-row'>
          <h1>{m.title()}</h1>
          <LanguagePicker
            locale={locale}
            locales={locales}
          />
        </div>
        <p class='translations-subtitle'>{m.subtitle()}</p>
      </header>

      <div class='translations-block'>
        <h2>
          {m.activeHeading()} (<code>{locale}</code>)
        </h2>
        <div class='translations-table-wrap'>
          <table class='translations-table'>
            <thead>
              <tr>
                <th>{m.colFeature()}</th>
                <th>{m.colCall()}</th>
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
