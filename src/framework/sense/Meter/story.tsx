import { Meter } from './index.tsx'

export const meta = {
  id: 'meter',
  title: 'Meter',
  group: 'Data',
  status: 'stable',
  pattern: 'Meter',
  summary:
    'Scalar gauge backed by native <meter> with semantic low/high/optimum ranges.',
  tokens: [
    '--done',
    '--warn',
    '--del',
    '--input-well',
    '--line-hair'
  ],
  a11y: [
    'Uses native <meter> with explicit label and formatted readout'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'ranges',
    title: 'Threshold Ranges',
    render: () => (
      <div data-s='mid'>
        <div data-s='stack'>
          <Meter
            value={28}
            min={0}
            max={100}
            low={40}
            high={80}
            optimum={20}
            label='Storage usage'
            readout='28 GB / 100 GB'
          />
          <Meter
            value={68}
            min={0}
            max={100}
            low={40}
            high={80}
            optimum={20}
            label='Memory allocation'
            readout='68%'
          />
          <Meter
            value={92}
            min={0}
            max={100}
            low={40}
            high={80}
            optimum={20}
            label='Rate limit budget'
            readout='92%'
          />
        </div>
      </div>
    )
  }
]
