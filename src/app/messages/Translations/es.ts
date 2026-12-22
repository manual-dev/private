const plurals = new Intl.PluralRules('es')
const numberFormat = new Intl.NumberFormat('es')
const dateFormat = new Intl.DateTimeFormat('es', {
  dateStyle: 'medium'
})

export default {
  back: '← inicio',
  title: 'demo de traducciones',
  subtitle:
    'Cargado desde archivos messages.ts colocados junto a cada vista y módulos app/messages/<Vista>/<idioma>.ts con un Proxy.',
  activeHeading: 'idioma activo',
  colFeature: 'función',
  colCall: 'llamada',
  featureParams: 'parámetros',
  featurePlurals: 'plurales CLDR',
  featureSelect: 'variantes select',
  featureCombined: 'parámetros + plural',
  featureNumber: 'formato numérico',
  featureCurrency: 'formato de moneda',
  featureDate: 'formato de fecha',
  featureFallback: 'respaldo automático',
  greeting: ({ name }: { name: string }) =>
    `Bienvenido de nuevo, ${name}.`,
  replyCount: ({ count }: { count: number }) =>
    plurals.select(count) === 'one'
      ? '1 respuesta'
      : `${count} respuestas`,
  threadStatus: ({
    status
  }: {
    status: 'open' | 'pinned' | 'locked'
  }) => {
    if (status === 'pinned') {
      return 'Hilo fijado'
    }

    if (status === 'locked') {
      return 'Hilo bloqueado'
    }

    return 'Hilo abierto'
  },
  memberActivity: ({
    name,
    count
  }: {
    name: string
    count: number
  }) =>
    plurals.select(count) === 'one'
      ? `${name} publicó 1 vez`
      : `${name} publicó ${count} veces`,
  views: ({ count }: { count: number }) => numberFormat.format(count),
  currency: ({
    amount,
    currency
  }: {
    amount: number
    currency: string
  }) =>
    new Intl.NumberFormat('es', {
      style: 'currency',
      currency
    }).format(amount),
  updatedAt: ({ date }: { date: Date }) => dateFormat.format(date)
}
