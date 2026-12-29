import { Avatar } from './index.tsx'

export const meta = {
  id: 'avatar',
  title: 'Avatar',
  group: 'Identity',
  status: 'stable',
  pattern: 'Image',
  summary: 'Sized avatar wrapper over #ui Avatar with initials fallback and corner badge slot.',
  tokens: ['--accent-soft', '--accent-ink', '--line-strong', '--r-pill', '--r-art'],
  a11y: ['Always carries alt text on images or role="img" + aria-label on initials fallback'],
  keyboard: []
}

export const stories = [
  {
    id: 'sizes',
    title: 'Sizes & Shapes',
    render: () => (
      <div style='display:grid;grid-auto-flow:column;gap:12px;width:fit-content;align-items:center'>
        <Avatar size='xs' alt='Ada Lovelace' />
        <Avatar size='sm' alt='Grace Hopper' />
        <Avatar size='md' alt='Alan Turing' />
        <Avatar size='lg' alt='Linus Torvalds' shape='rounded' />
        <Avatar size='xl' alt='Margaret Hamilton' />
      </div>
    )
  }
]
