import { MetricStrip } from './index.tsx'

export const meta = {
  id: 'metric-strip',
  title: 'MetricStrip',
  group: 'Data',
  status: 'stable',
  pattern: 'Region',
  summary: 'Unified horizontal hairline KPI band replacing boxed stat card grids.',
  tokens: ['--line-hair'],
  a11y: ['Reflows cleanly to 2 columns on narrow mobile viewports'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <MetricStrip>
        <div style='padding:12px 16px'><div style='font-size:11px;color:var(--ink-2)'>Members</div><div style='font-size:22px;font-weight:600;color:var(--ink)'>1,284</div></div>
        <div style='padding:12px 16px'><div style='font-size:11px;color:var(--ink-2)'>Active</div><div style='font-size:22px;font-weight:600;color:var(--ink)'>312</div></div>
        <div style='padding:12px 16px'><div style='font-size:11px;color:var(--ink-2)'>Invites</div><div style='font-size:22px;font-weight:600;color:var(--ink)'>19</div></div>
      </MetricStrip>
    )
  }
]
