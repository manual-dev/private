import { CodeBlock } from './index.tsx'

export const meta = {
  id: 'code-block',
  title: 'CodeBlock',
  group: 'Typography',
  status: 'stable',
  pattern: 'Code',
  summary: 'Framed code surface with optional language/filename bar and clipboard copy button.',
  tokens: ['--code-bg', '--code-bar', '--code-ink', '--line-hair', '--done'],
  a11y: ['Provides polite live region feedback when copied', '44px copy target on mobile'],
  keyboard: [{ key: 'Enter / Space', action: 'Copy code snippet to clipboard' }]
}

export const stories = [
  {
    id: 'default',
    title: 'With Filename & Copy',
    render: () => (
      <CodeBlock
        filename='example.tsx'
        code={`import { Button, Stack } from '#sense'\n\nexport function Example() {\n  return <Button variant='primary'>Save changes</Button>\n}`}
      />
    )
  }
]
