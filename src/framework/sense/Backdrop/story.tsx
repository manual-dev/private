import { Backdrop } from './index.tsx'

export const meta = {
  id: 'backdrop',
  title: 'Backdrop',
  group: 'Foundations',
  status: 'stable',
  pattern: 'Overlay',
  summary: 'Dimmed fixed layer placed behind transient panels.',
  tokens: ['--scrim-bg', '--z-scrim', '--dur-base'],
  a11y: ['Hidden from assistive tech via aria-hidden'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Backdrop Preview',
    render: () => (
      <div style='position:relative;height:120px;border-radius:12px;overflow:hidden;border:1px solid var(--line-hair)'>
        <div style='padding:16px'>Underlying content</div>
        <Backdrop style='position:absolute' visible />
      </div>
    )
  }
]
