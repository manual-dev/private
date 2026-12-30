import { FileDrop } from './index.tsx'

export const meta = {
  id: 'file-drop',
  title: 'FileDrop',
  group: 'Forms',
  status: 'stable',
  pattern: 'File Input',
  summary:
    'Accessible file picker and drop target wrapping native <input type="file">.',
  tokens: [
    '--line-strong',
    '--row-tint',
    '--accent-ring',
    '--accent-soft'
  ],
  a11y: ['Full keyboard activation via native file input overlay'],
  keyboard: [
    { key: 'Enter / Space', action: 'Open file picker dialog' }
  ]
}

export const stories = [
  {
    id: 'default',
    title: 'Image & Multiple Upload',
    render: () => (
      <div data-s='mid'>
        <div data-s='stack'>
          <FileDrop
            id='fd-cover'
            accept='image/*'
            label='Drop cover artwork here'
            hint='PNG, JPG, or WebP up to 10 MB'
          />
          <FileDrop
            id='fd-disabled'
            accept='.pdf,.md'
            label='Attachments locked'
            hint='Disabled state preview'
            disabled
          />
        </div>
      </div>
    )
  }
]
