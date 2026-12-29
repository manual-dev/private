import { Canvas } from './index.tsx'

export const meta = {
  id: 'canvas',
  title: 'Canvas',
  group: 'Layout',
  status: 'stable',
  pattern: 'Structural',
  summary: 'Centered max-width open canvas with responsive inline padding.',
  tokens: ['--space-4', '--space-6'],
  a11y: ['Reflows down to 320px without horizontal overflow'],
  keyboard: []
}

export const stories = [
  {
    id: 'widths',
    title: 'Widths',
    render: () => (
      <Canvas width='narrow' style='border:1px dashed var(--line);border-radius:10px'>
        Narrow centered canvas (680px max)
      </Canvas>
    )
  }
]
