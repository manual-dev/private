import { Grid } from './index.tsx'

export const meta = {
  id: 'grid',
  title: 'Grid',
  group: 'Layout',
  status: 'stable',
  pattern: 'Structural',
  summary: 'Responsive CSS Grid with fixed columns or auto-fill minimum item widths.',
  tokens: ['--space-2', '--space-4', '--space-6'],
  a11y: ['Collapses cleanly on tablet and mobile breakpoints'],
  keyboard: []
}

export const stories = [
  {
    id: 'three-col',
    title: '3 Columns',
    render: () => (
      <Grid cols={3} gap={3}>
        <div style='padding:12px;background:var(--surface);border-radius:8px'>One</div>
        <div style='padding:12px;background:var(--surface);border-radius:8px'>Two</div>
        <div style='padding:12px;background:var(--surface);border-radius:8px'>Three</div>
      </Grid>
    )
  }
]
