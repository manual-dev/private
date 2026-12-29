import { ProgressBar } from './index.tsx'

export const meta = {
  id: 'progress-bar',
  title: 'ProgressBar',
  group: 'Data',
  status: 'stable',
  pattern: 'Progressbar',
  summary: 'Sleek 4px native <progress> bar with optional inline label and percentage readout.',
  tokens: ['--accent', '--done', '--warn', '--del', '--line-hair'],
  a11y: ['Uses native <progress> with accessible label and fallback percentage text'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Tones',
    render: () => (
      <div style='display:grid;gap:12px;max-width:340px'>
        <ProgressBar label='Upload progress' value={68} showValue />
        <ProgressBar label='Migration complete' value={100} tone='done' showValue />
      </div>
    )
  }
]
