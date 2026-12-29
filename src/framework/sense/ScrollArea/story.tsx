import { ScrollArea } from './index.tsx'

export const meta = {
  id: 'scroll-area',
  title: 'ScrollArea',
  group: 'Foundations',
  status: 'stable',
  pattern: 'Structural',
  summary: 'Theme-styled scroll container with stable scrollbar gutter.',
  tokens: ['--scroll-thumb', '--scroll-thumb-hover'],
  a11y: ['Native overflow scrolling preserves keyboard PageUp/PageDown and touch inertia'],
  keyboard: [{ key: 'Arrow / PageUp / PageDown', action: 'Scroll region' }]
}

export const stories = [
  {
    id: 'vertical',
    title: 'Vertical Scroll',
    render: () => (
      <ScrollArea style='max-height:140px;border:1px solid var(--line-hair);border-radius:10px;padding:12px'>
        {Array.from({ length: 12 }, (_, idx) => (
          <p style='padding-block:6px'>Scrollable row {idx + 1}</p>
        ))}
      </ScrollArea>
    )
  }
]
