import { Stepper } from './index.tsx'

export const meta = {
  id: 'stepper',
  title: 'Stepper',
  group: 'Navigation',
  status: 'stable',
  pattern: 'List',
  summary:
    'Ordered multi-step progress indicator using aria-current="step".',
  tokens: [
    '--line',
    '--accent-soft',
    '--accent-ring',
    '--done-soft',
    '--done'
  ],
  a11y: ['Marks the active step with aria-current="step"'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Stepper
        steps={[
          { label: 'Account', status: 'done' },
          { label: 'Preferences', status: 'current' },
          { label: 'Review', status: 'upcoming' }
        ]}
      />
    )
  }
]
