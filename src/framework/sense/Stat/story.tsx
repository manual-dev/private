import { Stat } from './index.tsx'

export const meta = {
  id: 'stat',
  title: 'Stat',
  group: 'Data',
  status: 'stable',
  pattern: 'Text',
  summary: 'Single KPI label, tabular value, and subtle delta cell.',
  tokens: [
    '--ink',
    '--ink-2',
    '--done',
    '--warn',
    '--del',
    '--text-metric'
  ],
  a11y: ['Tabular numerals prevent layout shift'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Stat
        label='Active Sessions'
        value='418'
        delta='+14% this week'
        deltaTone='done'
      />
    )
  }
]
