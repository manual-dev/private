import { FileDrop } from './index.tsx'

export const meta = {
  id: 'file-drop',
  title: 'FileDrop',
  group: 'Forms',
  status: 'stable',
  pattern: 'File Input',
  summary: 'Accessible file picker and drop target wrapping native <input type="file">.',
  tokens: ['--line-strong', '--row-tint', '--accent-ring', '--accent-soft'],
  a11y: ['Full keyboard activation via native file input overlay'],
  keyboard: [{ key: 'Enter / Space', action: 'Open file picker dialog' }]
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <div style='max-width:420px'>
        <FileDrop accept='image/*' hint='PNG, JPG, or WebP up to 10 MB' />
      </div>
    )
  }
]
