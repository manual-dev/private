import { Ledger, LedgerRow } from './index.tsx'

export const meta = {
  id: 'ledger',
  title: 'Ledger',
  group: 'Data',
  status: 'stable',
  pattern: 'List / Description List',
  summary: 'Open hairline directory or key/value ledger without boxed card soup.',
  tokens: ['--line-hair', '--row-tint', '--ink', '--ink-2'],
  a11y: ['Supports semantic <ul> directory and <dl> key/value modes'],
  keyboard: []
}

export const stories = [
  {
    id: 'rows',
    title: 'Directory Rows',
    render: () => (
      <Ledger>
        <LedgerRow title='Ada Lovelace' meta='@ada · Administrator' trailing={<span style='font-size:12px;color:var(--ink-2)'>2m ago</span>} />
        <LedgerRow title='Grace Hopper' meta='@grace · Moderator' trailing={<span style='font-size:12px;color:var(--ink-2)'>14m ago</span>} />
      </Ledger>
    )
  }
]
