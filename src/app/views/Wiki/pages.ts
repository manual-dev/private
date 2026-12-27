import type { WikiPage } from './types.ts'

export const SEED_PAGES: WikiPage[] = [
  {
    id: 'welcome',
    title: 'Welcome to Tempo Handbook',
    folder: 'Start Here',
    authorId: 'nina',
    status: 'verified',
    pinned: true,
    banner:
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1400&q=82',
    updatedAt: '2026-12-18',
    body: `> [!TIP]
> Everything here is editable directly in the browser, connected with \`[[double brackets]]\`, and exportable as plain Markdown or a portable JSON backup.

Tempo is built around **calm, user-owned tools**. Forum answers scroll away and chat moves fast, so evergreen decisions, guides, and standards live here.

## Quick start checklist

- [x] Read [[Privacy & Compact Cards]] before inviting guests
- [ ] Review [[Theme & Contrast Standards]] when adding a color preset
- [ ] Bookmark [[Local-First Storage Spec]] for backup format details
- [ ] Open the **Graph** view to spot isolated or unlinked docs

## How this wiki is organized

| Space | Purpose | Review cycle |
| --- | --- | --- |
| Start Here | Onboarding and writing habits | Quarterly |
| Community Norms | Privacy, opt-out directory, care | Every 90 days |
| Design System | Tokens, spacing, surface craft | Per release |
| Engineering | Storage schemas & performance | Per milestone |
| Events & Ops | Physical, virtual, and hybrid hosting | Before events |

## Core principles

1. **Zero dark patterns.** Never gate reading behind logins or streaks.
2. **Trustworthy dates.** Every doc records when someone last verified it. Outdated guides surface a calm warning instead of quietly misleading readers.
3. **Plain ownership.** See [[Zero-Noise Surface Policy]] for why clarity beats decorative effects.`,
    revisions: [
      {
        id: 'r1',
        date: '2026-11-04',
        authorId: 'nina',
        note: 'Initial handbook index',
        body: 'Welcome to Tempo.\n\n## How this wiki is organized\n\nStart reading [[Privacy & Compact Cards]] and [[Theme & Contrast Standards]].'
      },
      {
        id: 'r2',
        date: '2026-12-18',
        authorId: 'nina',
        note: 'Added onboarding checklist and space review table',
        body: ''
      }
    ]
  },
  {
    id: 'privacy-cards',
    title: 'Privacy & Compact Cards',
    folder: 'Community Norms',
    authorId: 'claire',
    status: 'verified',
    pinned: true,
    banner: '',
    updatedAt: '2026-12-15',
    body: `> [!NOTE]
> Full-blown public profiles duplicate information, invite comparison, and feel invasive. Tempo replaces them with small, opt-out member cards.

## What a compact card includes

- Display name, handle, and community role
- Optional short one-line note written by the member
- City or timezone **only** if explicitly enabled
- Mutual events count when viewing an event guest list

## What we leave out

- Follower counts or "popular member" leaderboards
- Public contribution heatmaps or "last seen online" timestamps
- Aggregated cross-app post dossiers

When people join an event from [[Hosting Physical & Hybrid Events]], they can toggle **Show my card in attendee list** independently on every RSVP. Guests who opt out still count toward capacity as private attendees.

See also: [[Moderation & Conflict Care]] and [[Welcome to Tempo Handbook]].`,
    revisions: [
      {
        id: 'r1',
        date: '2026-10-20',
        authorId: 'claire',
        note: 'Drafted opt-out policy',
        body: 'Members may hide their card from directories at any time.\n\nNo public follower counts.'
      },
      {
        id: 'r2',
        date: '2026-12-15',
        authorId: 'claire',
        note: 'Clarified per-RSVP visibility and mutual events',
        body: ''
      }
    ]
  },
  {
    id: 'moderation-care',
    title: 'Moderation & Conflict Care',
    folder: 'Community Norms',
    authorId: 'claire',
    status: 'stale',
    pinned: false,
    banner: '',
    updatedAt: '2026-08-29',
    body: `> [!WARNING]
> This guide has not been re-verified since August 2026. Review escalation steps before the January townhall.

We favor quiet, restorative conversation over public call-outs. Most friction comes from missing context rather than malice.

## Response checklist

- [ ] Pause and read the full thread before stepping in
- [ ] Offer a private note first when the issue is tone or clarity
- [ ] Record durable policy clarifications back in [[Privacy & Compact Cards]]
- [ ] Rotate moderation stewardship every quarter to prevent burnout

## Unresolved edge cases

Anonymous Q&A during [[Hosting Physical & Hybrid Events]] protects shy attendees, so stewards should review flagged submissions without trying to de-anonymize them.`,
    revisions: [
      {
        id: 'r1',
        date: '2026-08-29',
        authorId: 'claire',
        note: 'Initial moderation notes',
        body: ''
      }
    ]
  },
  {
    id: 'theme-contrast',
    title: 'Theme & Contrast Standards',
    folder: 'Design System',
    authorId: 'hana',
    status: 'verified',
    pinned: true,
    banner:
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82',
    updatedAt: '2026-12-17',
    body: `Every app ships **Espresso**, **OLED Black**, and **Pure White** as anchor baselines, plus curated editorial themes tuned for long reading.

## Contrast minimums

| Token pair | Minimum ratio | Target |
| --- | --- | --- |
| \`--ink\` on \`--panel-solid\` | 7.0 : 1 (AAA) | 14+ : 1 |
| \`--ink-2\` on \`--surface\` | 6.0 : 1 | 9+ : 1 |
| \`--ink-3\` on \`--panel-solid\` | 4.5 : 1 (AA) | 5.2+ : 1 |

## Code-well polarity

Never drop a dark \`#1e1e1e\` rectangle into a light paper theme. Bind \`--code-bg\`, \`--code-bar\`, and \`--code-ink\` straight inside every theme file:

\`\`\`css
:root {
  --code-bg: rgb(237, 236, 232);
  --code-bar: rgb(229, 227, 222);
  --code-ink: #121210;
}
\`\`\`

Pair this with [[Zero-Noise Surface Policy]] and [[Compositor & Scroll Performance]].`,
    revisions: [
      {
        id: 'r1',
        date: '2026-11-12',
        authorId: 'hana',
        note: 'Initial contrast table',
        body: 'Target 4.5:1 on body text.\n\nKeep code wells light in light themes.'
      },
      {
        id: 'r2',
        date: '2026-12-17',
        authorId: 'hana',
        note: 'Added AAA baseline and code token example',
        body: ''
      }
    ]
  },
  {
    id: 'zero-noise',
    title: 'Zero-Noise Surface Policy',
    folder: 'Design System',
    authorId: 'maya',
    status: 'verified',
    pinned: false,
    banner: '',
    updatedAt: '2026-12-14',
    body: `Decorative noise overlays and thick stacked borders mask weak hierarchy and waste laptop battery life.

## Three rules

1. **Continuous datum hairline.** Sidebars, stage topbars, and companion panes share one exact \`52px\` height.
2. **Pure tonal steps.** Separate outer tray (\`--bg\`), panels (\`--panel-bg\`), inset wells (\`--input-well\`), and surfaces (\`--surface\`) with luminance alone.
3. **Zero static grain.** Crisp typography beats synthetic paper texture on every display we tested.

> [!TIP]
> If a layout looks flat, shift luminance between \`--bg\` and \`--panel-bg\` by 3% before reaching for another shadow.

Related: [[Theme & Contrast Standards]] and [[Welcome to Tempo Handbook]].`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-14',
        authorId: 'maya',
        note: 'Published surface policy',
        body: ''
      }
    ]
  },
  {
    id: 'local-storage-spec',
    title: 'Local-First Storage Spec',
    folder: 'Engineering',
    authorId: 'daniel',
    status: 'verified',
    pinned: false,
    banner:
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1400&q=82',
    updatedAt: '2026-12-16',
    body: `Preferences, checklists, drafts, and edits live locally in the browser so every click responds instantaneously.

## Export schema

Every Wiki backup downloads one readable JSON bundle:

\`\`\`json
{
  "schema": "wiki-vault-v2",
  "exportedAt": "2026-12-23T03:00:00Z",
  "pages": []
}
\`\`\`

## Guardrails

- [x] Wrap \`localStorage\` calls in \`try / catch\` for private browsing windows
- [x] Offer one-click JSON backup and Markdown download per page
- [ ] Add optional passphrase-encrypted import across devices

See [[Compositor & Scroll Performance]] and [[Welcome to Tempo Handbook]].`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-01',
        authorId: 'daniel',
        note: 'Drafted key naming conventions',
        body: 'Use versioned keys ending in `_v2`.'
      },
      {
        id: 'r2',
        date: '2026-12-16',
        authorId: 'daniel',
        note: 'Documented vault export JSON schema',
        body: ''
      }
    ]
  },
  {
    id: 'compositor-perf',
    title: 'Compositor & Scroll Performance',
    folder: 'Engineering',
    authorId: 'daniel',
    status: 'verified',
    pinned: false,
    banner: '',
    updatedAt: '2026-12-12',
    body: `Smooth scrolling comes from avoiding layout reflow during motion.

## Preferred patterns

- Animate sliding panels with \`translate3d()\` instead of changing \`left\` or \`width\`
- Reserve \`scrollbar-gutter: stable\` on scrollable columns so text never shifts sideways
- Throttle scroll-spy heading tracking through \`requestAnimationFrame\`

> [!NOTE]
> Even a subtle \`width\` transition over long prose columns forces every paragraph to re-wrap 60 times a second.

Pair with [[Zero-Noise Surface Policy]] and [[Local-First Storage Spec]].`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-12',
        authorId: 'daniel',
        note: 'Captured scroll-gutter and rAF rules',
        body: ''
      }
    ]
  },
  {
    id: 'hosting-events',
    title: 'Hosting Physical & Hybrid Events',
    folder: 'Events & Ops',
    authorId: 'nina',
    status: 'verified',
    pinned: false,
    banner:
      'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1400&q=82',
    updatedAt: '2026-12-19',
    body: `Great community salons respect everyone's time, bandwidth, and privacy.

## Pre-event checklist

- [x] Publish exact venue address, nearest transit stop, and accessibility tags
- [ ] Show venue local time alongside viewer timezone conversion
- [ ] Enable anonymous Q&A and opt-out attendee visibility per [[Privacy & Compact Cards]]
- [ ] Test pre-join room defaults (mic **OFF**, camera **OFF**)

## After the event

Write a short summary and link back to [[Welcome to Tempo Handbook]] or any policy update agreed in the room.`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-19',
        authorId: 'nina',
        note: 'Unified hybrid pre-event checklist',
        body: ''
      }
    ]
  },
  {
    id: 'writing-docs',
    title: 'Writing Clear Documentation',
    folder: 'Start Here',
    authorId: 'maya',
    status: 'draft',
    pinned: false,
    banner: '',
    updatedAt: '2026-12-19',
    body: `Write for a tired colleague arriving at midnight with one specific question.

## Practical habits

- Lead with the answer or checklist before background history
- Keep headings scannable so the right-hand Outline tells the whole story
- Connect related docs naturally with \`[[double brackets]]\` — try [[Theme & Contrast Standards]] or [[Local-First Storage Spec]]

When you mention another doc by exact title without brackets, open the **Links** tab to convert it in one click.`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-19',
        authorId: 'maya',
        note: 'Initial style draft',
        body: ''
      }
    ]
  },
  {
    id: 'audio-licensing',
    title: 'Audio Licensing Notes',
    folder: 'Events & Ops',
    authorId: 'nina',
    status: 'verified',
    pinned: false,
    banner: '',
    updatedAt: '2026-12-05',
    body: `All music streamed inside the audio dock uses verified Creative Commons recordings hosted on the Internet Archive.

## Current rotation

- *Forgive Me* — Eva & Manu
- *Forever Blue* — Fabrizio Paterlini & March Rosetta
- *Pop* — Pisu

Keep this page current whenever rotating tracks so attribution stays accurate and clear.`,
    revisions: [
      {
        id: 'r1',
        date: '2026-12-05',
        authorId: 'nina',
        note: 'Documented Creative Commons rotation credits',
        body: ''
      }
    ]
  }
]
