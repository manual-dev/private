import { Tabs } from './index.tsx'

export const meta = {
  id: 'tabs',
  title: 'Tabs',
  group: 'Navigation',
  status: 'stable',
  pattern: 'Tabs',
  summary: 'Full APG tablist/tab/tabpanel primitive with roving tabindex and arrow navigation.',
  tokens: ['--line-hair', '--accent', '--panel-solid', '--ink', '--ink-2'],
  a11y: ['Wires aria-selected, aria-controls, aria-labelledby, and roving tabindex'],
  keyboard: [
    { key: 'ArrowLeft / ArrowRight', action: 'Switch active tab' },
    { key: 'Home / End', action: 'Jump to first or last tab' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Underline',
    render: () => (
      <Tabs
        id='story-tabs'
        ariaLabel='Specimen tabs'
        items={[
          { id: 'preview', label: 'Preview', content: <p style='margin:0;color:var(--ink-2);font-size:13px'>Live interactive preview panel.</p> },
          { id: 'spec', label: 'Spec', badge: 4, content: <p style='margin:0;color:var(--ink-2);font-size:13px'>APG and token specifications.</p> }
        ]}
      />
    )
  }
]
