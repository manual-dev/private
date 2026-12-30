import { Notice } from './index.tsx'

export const meta = {
  id: 'notice',
  title: 'Notice',
  group: 'Feedback',
  status: 'stable',
  pattern: 'Alert',
  summary:
    'Bordered inline callout using bare boolean tone props for info, success, warning, and error messages.',
  tokens: [
    '--accent-soft',
    '--done-soft',
    '--warn-soft',
    '--del-soft',
    '--ink'
  ],
  a11y: [
    'Sets role="alert" aria-live="assertive" for del/alert notices'
  ],
  keyboard: []
}

export const stories = [
  {
    id: 'tones',
    title: 'All Tones',
    render: () => (
      <div data-s='wide'>
        <div data-s='stack'>
          <Notice
            accent
            title='Tip'
          >
            Press Cmd+K from anywhere in the workspace to jump between
            sections.
          </Notice>
          <Notice
            done
            title='Published'
          >
            Your changes are live and indexed for workspace search.
          </Notice>
          <Notice
            warn
            title='Action required'
          >
            Two-factor authentication has not been enabled on this
            account yet.
          </Notice>
          <Notice
            del
            title='Upload failed'
          >
            File exceeds the 10 MB workspace limit. Compress the asset
            and try again.
          </Notice>
        </div>
      </div>
    )
  }
]
