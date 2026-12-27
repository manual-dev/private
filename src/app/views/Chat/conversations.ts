import { SAMPLE_PHOTOS } from './Composer/data.ts'
import type { ChatConversation } from './types.ts'

const CSS_SNIPPET = `:root {
  --surface: color-mix(in srgb, var(--panel-solid) 94%, var(--ink));
  --accent-soft: color-mix(in srgb, var(--accent) 14%, transparent);
}`

const SCROLL_SNIPPET = `.scroll-region {
  min-height: 0;
  overflow-y: auto;
  scrollbar-gutter: stable;
}`

export const INITIAL_CONVERSATIONS: ChatConversation[] = [
  {
    id: 'design-systems',
    kind: 'channel',
    name: 'design-systems',
    topic: 'Color tokens, hairline rhythm, and surface polarity',
    unread: 0,
    typingText: 'Claire Moreau is typing…',
    dateLabel: 'Today · December 23',
    messages: [
      {
        id: 'm-1',
        authorId: 'maya',
        time: '10:14 AM',
        text: 'Locked the refined palette polarity pass this morning. Stripped out background noise completely and kept surface separation strictly to clean tonal hairlines — daylight frames side by side:',
        kind: 'decision',
        decisionStatus: 'Agreed',
        pinned: true,
        bookmarked: true,
        media: [SAMPLE_PHOTOS[0], SAMPLE_PHOTOS[1]],
        reactions: { '☕': 6, '✨': 4 },
        replies: [
          {
            id: 'r-1',
            authorId: 'hana',
            time: '10:16 AM',
            text: 'Broadsheet and Espresso both feel noticeably calmer without the grain layer.'
          },
          {
            id: 'r-2',
            authorId: 'daniel',
            time: '10:19 AM',
            text: 'Confirmed on OLED Black too — true #000 panels stay flat and sharp.'
          },
          {
            id: 'r-3',
            authorId: 'claire',
            time: '10:28 AM',
            text: 'Sharing a quick desk shot before we finalize defaults.',
            photo: SAMPLE_PHOTOS[2]
          }
        ]
      },
      {
        id: 'm-2',
        authorId: 'daniel',
        time: '10:21 AM',
        text: 'Replaced the dynamic hue math with crisp solid HEX tokens across every theme so contrast never drifts between dark and light polarity:',
        code: {
          filename: 'espresso.css',
          lang: 'css',
          code: CSS_SNIPPET
        },
        reactions: {},
        replies: []
      },
      {
        id: 'm-2b',
        authorId: 'daniel',
        time: '10:22 AM',
        text: 'Also scoped `scrollbar-gutter` cleanly so narrow mobile viewports never reserve empty right-side margin.',
        reactions: { '✅': 8 },
        replies: []
      },
      {
        id: 'm-3',
        authorId: 'hana',
        time: '10:29 AM',
        text: 'Hey @nina — exported the finalized token bundle below. Matching light code wells on Broadsheet and Cream made Forum, Hangouts, and #engineering click together.',
        mentionIds: ['nina'],
        quote: {
          authorId: 'maya',
          snippet: 'Locked the refined palette polarity pass this morning…'
        },
        file: {
          ext: 'CSS',
          name: 'tempo-themes-v3.css',
          meta: '4.8 KB · 8 core presets',
          summary: 'Token bundle tempo-themes-v3.css (4.8 KB, 8 presets)'
        },
        reactions: { '👍': 5 },
        replies: []
      },
      {
        id: 'm-4',
        authorId: 'tomas',
        time: '10:34 AM',
        text: 'Checked on my matte desk monitor at half brightness — Espresso and Broadsheet both stay effortless to read.',
        poll: {
          id: 'pl-ds-1',
          question: 'Default landing density for Chat & Forum?',
          options: [
            { label: 'Balanced hairline (current)', votes: 9 },
            { label: 'Compact high-density', votes: 3 },
            { label: 'Airy reading room', votes: 4 }
          ]
        },
        reactions: {},
        replies: []
      }
    ]
  },
  {
    id: 'general',
    kind: 'channel',
    name: 'general',
    topic: 'Daily check-ins, studio notes, and ship updates',
    unread: 2,
    lastReadLabel: 'Yesterday',
    catchupSummary: 'Hangouts v2 shipped with synced moments; weekly design critique moves to 4:00 PM.',
    dateLabel: 'Today · December 23',
    messages: [
      {
        id: 'g-1',
        authorId: 'hana',
        time: '09:12 AM',
        text: 'Morning crew! Hangouts v2 is live with synced screening timelines and spoiler veils — drop in for the late-night study tape whenever.',
        reactions: { '✨': 5, '🎧': 3 },
        replies: [
          {
            id: 'gr-1',
            authorId: 'maya',
            time: '09:18 AM',
            text: 'Loved the single-row presence strip on desktop.'
          }
        ]
      },
      {
        id: 'g-2',
        authorId: 'claire',
        time: '09:44 AM',
        text: 'Quick note @nina — moving today’s design critique from 3:30 PM to 4:00 PM so everyone can finish the Chat pass first.',
        mentionIds: ['nina'],
        kind: 'decision',
        decisionStatus: 'Open',
        pinned: true,
        reactions: { '👍': 4 },
        replies: []
      }
    ]
  },
  {
    id: 'engineering',
    kind: 'channel',
    name: 'engineering',
    topic: 'Rendering performance, CSS architecture, and reviews',
    unread: 3,
    lastReadLabel: '2h ago',
    catchupSummary: 'Mobile scrollbar-gutter fix landed; SSR payload escaping remains clean via data-json.',
    dateLabel: 'Today · December 23',
    messages: [
      {
        id: 'e-1',
        authorId: 'daniel',
        time: '08:50 AM',
        text: 'Small CSS pattern we standardized across Forum and Hangouts to avoid asymmetric padding on 390px screens:',
        code: {
          filename: 'layout.css',
          lang: 'css',
          code: SCROLL_SNIPPET
        },
        kind: 'decision',
        decisionStatus: 'Agreed',
        pinned: true,
        reactions: { '🔥': 6, '✅': 4 },
        replies: []
      },
      {
        id: 'e-2',
        authorId: 'tomas',
        time: '09:05 AM',
        text: 'Reminder for @nina and everyone building views: keep initial payloads in a hidden `data-json` attribute so `Bun.escapeHTML()` never mangles quotes.',
        mentionIds: ['nina'],
        bookmarked: true,
        reactions: { '👀': 3 },
        replies: []
      }
    ]
  },
  {
    id: 'show-and-tell',
    kind: 'channel',
    name: 'show-and-tell',
    topic: 'Work in progress and shipped screenshots',
    unread: 0,
    dateLabel: 'Today · December 23',
    messages: [
      {
        id: 's-1',
        authorId: 'maya',
        time: 'Yesterday',
        text: 'Comparing dark Espresso and light Broadsheet side by side on the screening lounge curtain:',
        media: [SAMPLE_PHOTOS[2]],
        reactions: { '☕': 5, '✨': 7 },
        replies: []
      }
    ]
  },
  {
    id: 'critique',
    kind: 'channel',
    name: 'critique',
    topic: 'Honest peer feedback on live screens',
    unread: 0,
    liveHuddleCount: 3,
    dateLabel: 'Today · December 23',
    messages: [
      {
        id: 'c-1',
        authorId: 'claire',
        time: '11:02 AM',
        text: 'Open desk huddle running right now — hopping through Forum, Hangouts, and Chat spacing passes together.',
        reactions: { '🙌': 4 },
        replies: []
      }
    ]
  },
  {
    id: 'dm-maya',
    kind: 'dm',
    memberId: 'maya',
    name: 'Maya Lin',
    topic: '@mayalin · Design Lead',
    unread: 0,
    dateLabel: 'Today · December 23',
    messages: [
      {
        id: 'dm-m-1',
        authorId: 'maya',
        time: '09:50 AM',
        text: 'Sent over the updated contrast notes — let me know how the unboxed Chat stream feels once you wire Decisions.',
        reactions: { '✨': 2 },
        replies: []
      }
    ]
  },
  {
    id: 'dm-claire',
    kind: 'dm',
    memberId: 'claire',
    name: 'Claire Moreau',
    topic: '@cmoreau · Systems',
    unread: 0,
    typingText: 'Claire Moreau is typing…',
    dateLabel: 'Today · December 23',
    messages: [
      {
        id: 'dm-c-1',
        authorId: 'claire',
        time: '10:08 AM',
        text: 'Jumping into #critique in five if you want to review the slash-command menu together.',
        reactions: { '👍': 1 },
        replies: []
      }
    ]
  },
  {
    id: 'dm-daniel',
    kind: 'dm',
    memberId: 'daniel',
    name: 'Daniel Okafor',
    topic: '@dokafor · Maintainer',
    unread: 1,
    dateLabel: 'Today · December 23',
    messages: [
      {
        id: 'dm-d-1',
        authorId: 'daniel',
        time: '10:25 AM',
        text: 'Typecheck passed cleanly on Hangouts — ready whenever you push Chat v2.',
        reactions: {},
        replies: []
      }
    ]
  },
  {
    id: 'dm-hana',
    kind: 'dm',
    memberId: 'hana',
    name: 'Hana Sato',
    topic: '@hsato · Editorial',
    unread: 0,
    dateLabel: 'Today · December 23',
    messages: [
      {
        id: 'dm-h-1',
        authorId: 'hana',
        time: '08:40 AM',
        text: 'Pushed the light code well tweak for Broadsheet and Porcelain!',
        reactions: { '☕': 2 },
        replies: []
      }
    ]
  }
]
