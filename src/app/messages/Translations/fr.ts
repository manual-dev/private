const plurals = new Intl.PluralRules('fr')
const numberFormat = new Intl.NumberFormat('fr')
const dateFormat = new Intl.DateTimeFormat('fr', {
  dateStyle: 'medium'
})

export default {
  back: '← accueil',
  title: 'démo de traductions',
  subtitle:
    'Chargé depuis les fichiers messages.ts colocalisés et les modules app/messages/<Vue>/<langue>.ts avec un Proxy.',
  activeHeading: 'langue active',
  colFeature: 'fonction',
  colCall: 'appel',
  featureParams: 'paramètres',
  featurePlurals: 'pluriels CLDR',
  featureSelect: 'variantes select',
  featureCombined: 'paramètres + pluriel',
  featureNumber: 'format numérique',
  featureCurrency: 'format monétaire',
  featureDate: 'format de date',
  featureFallback: 'repli automatique',
  greeting: ({ name }: { name: string }) => `Bon retour, ${name}.`,
  replyCount: ({ count }: { count: number }) =>
    plurals.select(count) === 'one'
      ? `${count} réponse`
      : `${count} réponses`,
  threadStatus: ({
    status
  }: {
    status: 'open' | 'pinned' | 'locked'
  }) => {
    if (status === 'pinned') {
      return 'Sujet épinglé'
    }

    if (status === 'locked') {
      return 'Sujet verrouillé'
    }

    return 'Sujet ouvert'
  },
  memberActivity: ({
    name,
    count
  }: {
    name: string
    count: number
  }) => `${name} a publié ${count} fois`,
  views: ({ count }: { count: number }) => numberFormat.format(count),
  currency: ({
    amount,
    currency
  }: {
    amount: number
    currency: string
  }) =>
    new Intl.NumberFormat('fr', {
      style: 'currency',
      currency
    }).format(amount),
  updatedAt: ({ date }: { date: Date }) => dateFormat.format(date)
}
