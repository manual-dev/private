import { Card, CardBody, CardDescription, CardFooter, CardHeader, CardTitle } from './index.tsx'

export const meta = {
  id: 'card',
  title: 'Card',
  group: 'Identity',
  status: 'stable',
  pattern: 'Region / Article',
  summary: 'Elevated container family reserved for standalone surfaces, drill-downs, and gates.',
  tokens: ['--panel-bg', '--surface', '--surface-foot', '--line-hair', '--elev-1'],
  a11y: ['Supports article/section semantics and interactive link cards'],
  keyboard: []
}

export const stories = [
  {
    id: 'composed',
    title: 'Composed Card',
    render: () => (
      <div style='max-width:420px'>
        <Card>
          <CardHeader>
            <CardTitle>Invite Policy</CardTitle>
            <CardDescription>Control who can generate new member invite links.</CardDescription>
          </CardHeader>
          <CardBody>
            <span style='font-size:13px;color:var(--ink)'>Currently restricted to moderators and admins.</span>
          </CardBody>
          <CardFooter align='between'>
            <span style='font-size:12px;color:var(--ink-2)'>Updated today</span>
            <button type='button'>Configure</button>
          </CardFooter>
        </Card>
      </div>
    )
  }
]
