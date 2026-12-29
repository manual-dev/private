import { Sheet } from './index.tsx'

export const meta = {
  id: 'sheet',
  title: 'Sheet',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Dialog (Modal)',
  summary: 'Bottom sheet dialog with grab handle and safe-area inset for mobile actions.',
  tokens: ['--panel-solid', '--r-win', '--line-strong', '--elev-4', '--z-dialog'],
  a11y: ['Uses native <dialog> top-layer modal semantics'],
  keyboard: [{ key: 'Escape', action: 'Dismiss sheet' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Sheet id='story-sheet' labelledBy='story-sheet-title' title='Share item'>
        <p style='margin:0;color:var(--ink-2);font-size:13px'>Bottom sheet content respects safe-area insets on mobile.</p>
      </Sheet>
    )
  }
]
