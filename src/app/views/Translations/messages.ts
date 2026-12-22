const plurals = new Intl.PluralRules('en')
const numberFormat = new Intl.NumberFormat('en')
const dateFormat = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium'
})

export default {
  back: '← home',
  title: 'translations demo',
  subtitle:
    'Loaded from colocated messages.ts files and mirrored app/messages/<View>/<locale>.ts modules with a Proxy.',
  activeHeading: 'active locale',
  colFeature: 'feature',
  colCall: 'call',
  featureParams: 'parameters',
  featurePlurals: 'CLDR plurals',
  featureSelect: 'select variants',
  featureCombined: 'params + plural',
  featureNumber: 'number format',
  featureCurrency: 'currency format',
  featureDate: 'date format',
  featureFallback: 'missing-key fallback',
  greeting: ({ name }: { name: string }) => `Welcome back, ${name}.`,
  replyCount: ({ count }: { count: number }) =>
    plurals.select(count) === 'one' ? '1 reply' : `${count} replies`,
  threadStatus: ({
    status
  }: {
    status: 'open' | 'pinned' | 'locked'
  }) => {
    if (status === 'pinned') {
      return 'Pinned thread'
    }

    if (status === 'locked') {
      return 'Locked thread'
    }

    return 'Open thread'
  },
  memberActivity: ({
    name,
    count
  }: {
    name: string
    count: number
  }) =>
    plurals.select(count) === 'one'
      ? `${name} posted 1 time`
      : `${name} posted ${count} times`,
  views: ({ count }: { count: number }) => numberFormat.format(count),
  currency: ({
    amount,
    currency
  }: {
    amount: number
    currency: string
  }) =>
    new Intl.NumberFormat('en', {
      style: 'currency',
      currency
    }).format(amount),
  updatedAt: ({ date }: { date: Date }) => dateFormat.format(date),
  englishOnly:
    'Only defined in English — other locales fall back automatically.'
} as const
