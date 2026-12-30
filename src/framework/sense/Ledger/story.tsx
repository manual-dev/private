import { Badge } from '../Badge/index.tsx'
import { Text } from '../Text/index.tsx'
import { Ledger, LedgerRow } from './index.tsx'

export const meta = {
  id: 'ledger',
  title: 'Ledger',
  group: 'Data',
  status: 'stable',
  pattern: 'List',
  summary:
    'Borderless hairline key-value / activity list for audit rows, directories, and summaries.',
  tokens: ['--line-hair', '--ink', '--ink-2', '--row-tint'],
  a11y: ['Uses semantic <ul> or <dl> depending on content'],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Member Activity',
    render: () => (
      <div data-s='wide'>
        <Ledger>
          <LedgerRow
            title='Ada Lovelace'
            meta='@ada · Administrator'
            trailing={<Badge done>Active</Badge>}
          />
          <LedgerRow
            title='Grace Hopper'
            meta='@grace · Moderator'
            trailing={
              <Text
                muted
                xs
              >
                14m ago
              </Text>
            }
          />
          <LedgerRow
            title='Alan Turing'
            meta='@alan · Research Lead'
            trailing={
              <Text
                muted
                xs
              >
                2h ago
              </Text>
            }
          />
        </Ledger>
      </div>
    )
  }
]
