import { Segmented } from './index.tsx'

export const meta = {
  id: 'segmented',
  title: 'Segmented',
  group: 'Forms',
  status: 'stable',
  pattern: 'Radio Group',
  summary:
    'Tactile pill single-select control built with <fieldset> and native radios.',
  tokens: [
    '--r-pill',
    '--row-tint',
    '--panel-solid',
    '--ink',
    '--ink-2'
  ],
  a11y: [
    'Uses fieldset/legend and native radio inputs; route links belong in NavTabs'
  ],
  keyboard: [
    {
      key: 'ArrowLeft / ArrowRight',
      action: 'Change selected segment'
    }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Segmented
        name='demo-density'
        legend='Density'
        value='comfortable'
        options={[
          { value: 'compact', label: 'Compact' },
          { value: 'comfortable', label: 'Comfortable' },
          { value: 'spacious', label: 'Spacious' }
        ]}
      />
    )
  }
]
