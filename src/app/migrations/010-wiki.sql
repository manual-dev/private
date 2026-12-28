CREATE TABLE IF NOT EXISTS wiki_members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  handle TEXT NOT NULL,
  role TEXT NOT NULL,
  bio TEXT NOT NULL,
  avatar TEXT NOT NULL,
  illus INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE TABLE IF NOT EXISTS wiki_pages (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  folder TEXT NOT NULL,
  author_id TEXT NOT NULL REFERENCES wiki_members(id),
  status TEXT NOT NULL DEFAULT 'draft',
  pinned INTEGER NOT NULL DEFAULT 0,
  banner TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL,
  is_custom INTEGER NOT NULL DEFAULT 0,
  body TEXT NOT NULL
) STRICT;

CREATE TABLE IF NOT EXISTS wiki_revisions (
  id TEXT NOT NULL,
  page_id TEXT NOT NULL REFERENCES wiki_pages(id) ON DELETE CASCADE,
  rev_order INTEGER NOT NULL,
  date TEXT NOT NULL,
  author_id TEXT NOT NULL REFERENCES wiki_members(id),
  note TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (page_id, id)
) STRICT;

CREATE INDEX IF NOT EXISTS idx_wiki_pages_folder ON wiki_pages(folder);
CREATE INDEX IF NOT EXISTS idx_wiki_pages_status ON wiki_pages(status);
CREATE INDEX IF NOT EXISTS idx_wiki_revisions_page_order ON wiki_revisions(page_id, rev_order);

INSERT OR IGNORE INTO wiki_members (id, name, handle, role, bio, avatar, illus) VALUES
  ('maya', 'Maya Lin', '@mayalin', 'Design Lead', 'Low-fatigue reading systems, color polarity, and calm tokens.', 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160', 0),
  ('daniel', 'Daniel Okafor', '@dokafor', 'Staff Engineer', 'Local-first storage, browser compositors, and fast interfaces.', 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160', 0),
  ('hana', 'Hana Sato', '@hsato', 'Color & Motion', 'Optical typography, theme audits, and daylight legibility.', 'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab', 1),
  ('claire', 'Claire Moreau', '@cmoreau', 'Systems', 'Accessibility, event checklists, and community governance.', 'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160', 0),
  ('nina', 'Nina Alvarez', '@nalvarez', 'Editor', 'Curating handbooks, listening rooms, and community guides.', 'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200', 0);

INSERT OR IGNORE INTO wiki_pages (id, title, folder, author_id, status, pinned, banner, updated_at, is_custom, body) VALUES
  ('welcome', 'Welcome to Tempo Handbook', 'Start Here', 'nina', 'verified', 1, 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1400&q=82', '2026-12-18', 0, '> [!TIP]
> Everything here is editable directly in the browser, connected with `[[double brackets]]`, and exportable as plain Markdown or a portable JSON backup.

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
3. **Plain ownership.** See [[Zero-Noise Surface Policy]] for why clarity beats decorative effects.'),

  ('privacy-cards', 'Privacy & Compact Cards', 'Community Norms', 'claire', 'verified', 1, '', '2026-12-15', 0, '> [!NOTE]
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

See also: [[Moderation & Conflict Care]] and [[Welcome to Tempo Handbook]].'),

  ('moderation-care', 'Moderation & Conflict Care', 'Community Norms', 'claire', 'stale', 0, '', '2026-08-29', 0, '> [!WARNING]
> This guide has not been re-verified since August 2026. Review escalation steps before the January townhall.

We favor quiet, restorative conversation over public call-outs. Most friction comes from missing context rather than malice.

## Response checklist

- [ ] Pause and read the full thread before stepping in
- [ ] Offer a private note first when the issue is tone or clarity
- [ ] Record durable policy clarifications back in [[Privacy & Compact Cards]]
- [ ] Rotate moderation stewardship every quarter to prevent burnout

## Unresolved edge cases

Anonymous Q&A during [[Hosting Physical & Hybrid Events]] protects shy attendees, so stewards should review flagged submissions without trying to de-anonymize them.'),

  ('theme-contrast', 'Theme & Contrast Standards', 'Design System', 'hana', 'verified', 1, 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82', '2026-12-17', 0, 'Every app ships **Espresso**, **OLED Black**, and **Pure White** as anchor baselines, plus curated editorial themes tuned for long reading.

## Contrast minimums

| Token pair | Minimum ratio | Target |
| --- | --- | --- |
| `--ink` on `--panel-solid` | 7.0 : 1 (AAA) | 14+ : 1 |
| `--ink-2` on `--surface` | 6.0 : 1 | 9+ : 1 |
| `--ink-3` on `--panel-solid` | 4.5 : 1 (AA) | 5.2+ : 1 |

## Code-well polarity

Never drop a dark `#1e1e1e` rectangle into a light paper theme. Bind `--code-bg`, `--code-bar`, and `--code-ink` straight inside every theme file:

```css
:root {
  --code-bg: rgb(237, 236, 232);
  --code-bar: rgb(229, 227, 222);
  --code-ink: #121210;
}
```

Pair this with [[Zero-Noise Surface Policy]] and [[Compositor & Scroll Performance]].'),

  ('zero-noise', 'Zero-Noise Surface Policy', 'Design System', 'maya', 'verified', 0, '', '2026-12-14', 0, 'Decorative noise overlays and thick stacked borders mask weak hierarchy and waste laptop battery life.

## Three rules

1. **Continuous datum hairline.** Sidebars, stage topbars, and companion panes share one exact `52px` height.
2. **Pure tonal steps.** Separate outer tray (`--bg`), panels (`--panel-bg`), inset wells (`--input-well`), and surfaces (`--surface`) with luminance alone.
3. **Zero static grain.** Crisp typography beats synthetic paper texture on every display we tested.

> [!TIP]
> If a layout looks flat, shift luminance between `--bg` and `--panel-bg` by 3% before reaching for another shadow.

Related: [[Theme & Contrast Standards]] and [[Welcome to Tempo Handbook]].'),

  ('local-storage-spec', 'Local-First Storage Spec', 'Engineering', 'daniel', 'verified', 0, 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1400&q=82', '2026-12-16', 0, 'Preferences, checklists, drafts, and edits live locally in the browser so every click responds instantaneously.

## Export schema

Every Wiki backup downloads one readable JSON bundle:

```json
{
  "schema": "wiki-vault-v2",
  "exportedAt": "2026-12-23T03:00:00Z",
  "pages": []
}
```

## Guardrails

- [x] Wrap `localStorage` calls in `try / catch` for private browsing windows
- [x] Offer one-click JSON backup and Markdown download per page
- [ ] Add optional passphrase-encrypted import across devices

See [[Compositor & Scroll Performance]] and [[Welcome to Tempo Handbook]].'),

  ('compositor-perf', 'Compositor & Scroll Performance', 'Engineering', 'daniel', 'verified', 0, '', '2026-12-12', 0, 'Smooth scrolling comes from avoiding layout reflow during motion.

## Preferred patterns

- Animate sliding panels with `translate3d()` instead of changing `left` or `width`
- Reserve `scrollbar-gutter: stable` on scrollable columns so text never shifts sideways
- Throttle scroll-spy heading tracking through `requestAnimationFrame`

> [!NOTE]
> Even a subtle `width` transition over long prose columns forces every paragraph to re-wrap 60 times a second.

Pair with [[Zero-Noise Surface Policy]] and [[Local-First Storage Spec]].'),

  ('hosting-events', 'Hosting Physical & Hybrid Events', 'Events & Ops', 'nina', 'verified', 0, 'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1400&q=82', '2026-12-19', 0, 'Great community salons respect everyone''s time, bandwidth, and privacy.

## Pre-event checklist

- [x] Publish exact venue address, nearest transit stop, and accessibility tags
- [ ] Show venue local time alongside viewer timezone conversion
- [ ] Enable anonymous Q&A and opt-out attendee visibility per [[Privacy & Compact Cards]]
- [ ] Test pre-join room defaults (mic **OFF**, camera **OFF**)

## After the event

Write a short summary and link back to [[Welcome to Tempo Handbook]] or any policy update agreed in the room.'),

  ('writing-docs', 'Writing Clear Documentation', 'Start Here', 'maya', 'draft', 0, '', '2026-12-19', 0, 'Write for a tired colleague arriving at midnight with one specific question.

## Practical habits

- Lead with the answer or checklist before background history
- Keep headings scannable so the right-hand Outline tells the whole story
- Connect related docs naturally with `[[double brackets]]` — try [[Theme & Contrast Standards]] or [[Local-First Storage Spec]]

When you mention another doc by exact title without brackets, open the **Links** tab to convert it in one click.'),

  ('audio-licensing', 'Audio Licensing Notes', 'Events & Ops', 'nina', 'verified', 0, '', '2026-12-05', 0, 'All music streamed inside the audio dock uses verified Creative Commons recordings hosted on the Internet Archive.

## Current rotation

- *Forgive Me* — Eva & Manu
- *Forever Blue* — Fabrizio Paterlini & March Rosetta
- *Pop* — Pisu

Keep this page current whenever rotating tracks so attribution stays accurate and clear.');

INSERT OR IGNORE INTO wiki_revisions (id, page_id, rev_order, date, author_id, note, body) VALUES
  ('r1', 'welcome', 1, '2026-11-04', 'nina', 'Initial handbook index', 'Welcome to Tempo.

## How this wiki is organized

Start reading [[Privacy & Compact Cards]] and [[Theme & Contrast Standards]].'),
  ('r2', 'welcome', 2, '2026-12-18', 'nina', 'Added onboarding checklist and space review table', ''),
  ('r1', 'privacy-cards', 1, '2026-10-20', 'claire', 'Drafted opt-out policy', 'Members may hide their card from directories at any time.

No public follower counts.'),
  ('r2', 'privacy-cards', 2, '2026-12-15', 'claire', 'Clarified per-RSVP visibility and mutual events', ''),
  ('r1', 'moderation-care', 1, '2026-08-29', 'claire', 'Initial moderation notes', ''),
  ('r1', 'theme-contrast', 1, '2026-11-12', 'hana', 'Initial contrast table', 'Target 4.5:1 on body text.

Keep code wells light in light themes.'),
  ('r2', 'theme-contrast', 2, '2026-12-17', 'hana', 'Added AAA baseline and code token example', ''),
  ('r1', 'zero-noise', 1, '2026-12-14', 'maya', 'Published surface policy', ''),
  ('r1', 'local-storage-spec', 1, '2026-12-01', 'daniel', 'Drafted key naming conventions', 'Use versioned keys ending in `_v2`.'),
  ('r2', 'local-storage-spec', 2, '2026-12-16', 'daniel', 'Documented vault export JSON schema', ''),
  ('r1', 'compositor-perf', 1, '2026-12-12', 'daniel', 'Captured scroll-gutter and rAF rules', ''),
  ('r1', 'hosting-events', 1, '2026-12-19', 'nina', 'Unified hybrid pre-event checklist', ''),
  ('r1', 'writing-docs', 1, '2026-12-19', 'maya', 'Initial style draft', ''),
  ('r1', 'audio-licensing', 1, '2026-12-05', 'nina', 'Documented Creative Commons rotation credits', '');
