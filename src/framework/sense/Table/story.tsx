import { Table } from './index.tsx'

export const meta = {
  id: 'table',
  title: 'Table',
  group: 'Data',
  status: 'stable',
  pattern: 'Table',
  summary:
    'Semantic hairline table with tabular numerals, optional caption, and horizontal scroll wrapper.',
  tokens: [
    '--line-hair',
    '--row-tint',
    '--panel-solid',
    '--ink',
    '--ink-2'
  ],
  a11y: [
    'Supports <caption> and expects <th scope="col|row"> headers'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'default',
    title: 'Default',
    render: () => (
      <Table caption='Recent invites'>
        <thead>
          <tr>
            <th scope='col'>Code</th>
            <th scope='col'>Uses</th>
            <th scope='col'>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>NORTH-48</td>
            <td>3 / 10</td>
            <td>Active</td>
          </tr>
          <tr>
            <td>BETA-12</td>
            <td>5 / 5</td>
            <td>Exhausted</td>
          </tr>
        </tbody>
      </Table>
    )
  }
]
