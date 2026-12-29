import { Scrim } from './index.tsx'

export const meta = {
  id: 'scrim',
  title: 'Scrim',
  group: 'Foundations',
  status: 'stable',
  pattern: 'Button',
  summary: 'Accessible button scrim used to light-dismiss drawers and sheets.',
  tokens: ['--scrim-bg', '--z-scrim'],
  a11y: ['Rendered as native <button type="button"> with aria-label'],
  keyboard: [{ key: 'Enter / Space', action: 'Dismiss overlay' }]
}

export const stories = [
  {
    id: 'preview',
    title: 'Active Scrim',
    render: () => (
      <div style='position:relative;height:120px;border-radius:12px;overflow:hidden;border:1px solid var(--line-hair)'>
        <div style='padding:16px'>Behind scrim</div>
        <Scrim open style='position:absolute' />
      </div>
    )
  }
]
