import { Lightbox } from './index.tsx'

export const meta = {
  id: 'lightbox',
  title: 'Lightbox',
  group: 'Overlays',
  status: 'stable',
  pattern: 'Dialog (Gallery)',
  summary:
    'Native <dialog> media gallery viewer replacing all duplicate LightboxDialog clones.',
  tokens: [
    '--panel-solid',
    '--line-strong',
    '--elev-4',
    '--scrim-bg',
    '--z-dialog'
  ],
  a11y: [
    'Supports ArrowLeft/ArrowRight navigation and Escape dismiss'
  ],
  keyboard: [
    { key: 'ArrowLeft / ArrowRight', action: 'Step between slides' },
    { key: 'Escape', action: 'Close viewer' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Lightbox
        id='story-lightbox'
        items={[]}
      />
    )
  }
]
