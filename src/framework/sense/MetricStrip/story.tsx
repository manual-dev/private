import { MetricStrip } from './index.tsx'

export const meta = {
  id: 'metric-strip',
  title: 'MetricStrip',
  group: 'Data',
  status: 'stable',
  pattern: 'Metrics',
  summary:
    'Responsive hairline-divided KPI strip using boolean cols2, cols3, or cols4 props.',
  tokens: ['--line-hair', '--ink', '--ink-2', '--text-xl'],
  a11y: ['Use tabular figures so changing metrics stay aligned'],
  keyboard: []
}

export const stories = [
  {
    id: 'three-up',
    title: 'Three-Column Strip',
    render: () => (
      <div data-s='wide'>
        <MetricStrip cols3>
          <div data-s='stat-cell'>
            <div data-s='stat-label'>Members</div>
            <div data-s='stat-val'>1,284</div>
          </div>
          <div data-s='stat-cell'>
            <div data-s='stat-label'>Active today</div>
            <div data-s='stat-val'>312</div>
          </div>
          <div data-s='stat-cell'>
            <div data-s='stat-label'>Open invites</div>
            <div data-s='stat-val'>19</div>
          </div>
        </MetricStrip>
      </div>
    )
  },
  {
    id: 'four-up',
    title: 'Four-Column Strip',
    render: () => (
      <div data-s='wide'>
        <MetricStrip cols4>
          <div data-s='stat-cell'>
            <div data-s='stat-label'>Components</div>
            <div data-s='stat-val'>98</div>
          </div>
          <div data-s='stat-cell'>
            <div data-s='stat-label'>Themes</div>
            <div data-s='stat-val'>59</div>
          </div>
          <div data-s='stat-cell'>
            <div data-s='stat-label'>AA Pass</div>
            <div data-s='stat-val'>100%</div>
          </div>
          <div data-s='stat-cell'>
            <div data-s='stat-label'>Inline styles</div>
            <div data-s='stat-val'>0</div>
          </div>
        </MetricStrip>
      </div>
    )
  }
]
