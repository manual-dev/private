import { Meter } from './index.tsx'

export const meta = {
  id: 'meter',
  title: 'Meter',
  group: 'Data',
  status: 'stable',
  pattern: 'Meter',
  summary: 'Native <meter> scalar gauge with optimum/low/high thresholds.',
  tokens: ['--done', '--warn', '--del', '--line-hair'],
  a11y: ['Uses native <meter> element with accessible label'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <div style='max-width:340px'>
        <Meter label='Storage used' value={72} low={60} high={85} optimum={30} readout='7.2 / 10 GB' />
      </div>
    )
  }
]
