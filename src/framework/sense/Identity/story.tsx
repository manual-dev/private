import { Identity } from './index.tsx'

export const meta = {
  id: 'identity',
  title: 'Identity',
  group: 'Identity',
  status: 'stable',
  pattern: 'List Item / Link',
  summary: 'Avatar + name + handle/meta row across compact, default, and profile densities.',
  tokens: ['--ink', '--ink-2', '--accent-ink', '--space-2', '--space-3', '--space-4'],
  a11y: ['Truncates overflow cleanly while preserving readable contrast'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Identity
        avatar={<span style='inline-size:36px;block-size:36px;border-radius:999px;background:var(--accent-soft);display:inline-grid;place-items:center;border:1px solid var(--line-strong);font-size:12px'>AL</span>}
        name='Ada Lovelace'
        meta='@ada · Administrator'
      />
    )
  }
]
