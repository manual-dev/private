export type PresenceState = 'Active' | 'Deep focus' | 'In a huddle' | 'Away'
export type NavFilter = 'all' | 'unread' | 'mentions' | 'saved'
export type ContextTab = 'thread' | 'decisions' | 'files' | 'people'
export type MessageKind = 'default' | 'decision'
export type DecisionStatus = 'Agreed' | 'Open'

export interface ChatMember {
  id: string
  name: string
  handle: string
  role: string
  avatar: string
  presence: PresenceState
  illustrated?: boolean
}

export interface ChatMedia {
  url: string
  alt: string
  caption: string
}

export interface ChatFile {
  ext: string
  name: string
  meta: string
  summary: string
}

export interface ChatCodeBlock {
  filename: string
  lang: string
  code: string
}

export interface ChatPollOption {
  label: string
  votes: number
}

export interface ChatPoll {
  id: string
  question: string
  options: ChatPollOption[]
}

export interface ChatReply {
  id: string
  authorId: string
  time: string
  text: string
  photo?: ChatMedia
}

export interface ChatMessage {
  id: string
  authorId: string
  time: string
  text: string
  kind?: MessageKind
  decisionStatus?: DecisionStatus
  pinned?: boolean
  bookmarked?: boolean
  mentionIds?: string[]
  quote?: { authorId: string; snippet: string }
  media?: ChatMedia[]
  code?: ChatCodeBlock
  file?: ChatFile
  poll?: ChatPoll
  reactions: Record<string, number>
  replies: ChatReply[]
  edited?: boolean
}

export interface ChatConversation {
  id: string
  kind: 'channel' | 'dm'
  name: string
  topic: string
  memberId?: string
  unread: number
  lastReadLabel?: string
  catchupSummary?: string
  typingText?: string
  muted?: boolean
  liveHuddleCount?: number
  dateLabel: string
  messages: ChatMessage[]
}

export interface SlashCommand {
  cmd: string
  label: string
  desc: string
}

export interface ChatInitialPayload {
  currentUserId: string
  members: Record<string, ChatMember>
  conversations: ChatConversation[]
  quickEmojis: string[]
  emojiCats: Record<string, string[]>
  samplePhotos: ChatMedia[]
  slashCommands: SlashCommand[]
  presenceOptions: PresenceState[]
}

export const CURRENT_USER_ID = 'nina'

export const PRESENCE_OPTIONS: PresenceState[] = [
  'Active',
  'Deep focus',
  'In a huddle',
  'Away'
]

export const QUICK_EMOJIS = ['☕', '✨', '👍', '🔥', '✅', '👀']

export const EMOJI_CATS: Record<string, string[]> = {
  React: ['☕', '✨', '👍', '🔥', '✅', '👀', '❤️', '👏', '🙌', '🚀', '💡', '🎯'],
  Studio: ['🎨', '📐', '🎧', '⌨️', '📝', '📎', '📌', '🗂️', '⚡', '🌙', '☀️', '🔍']
}

export const SLASH_COMMANDS: SlashCommand[] = [
  { cmd: '/poll', label: 'New poll', desc: 'Open a quick team vote in this stream' },
  { cmd: '/decision', label: 'Log decision', desc: 'Highlight the next message as a team decision' },
  { cmd: '/code', label: 'Code snippet', desc: 'Insert a fenced inline code block' },
  { cmd: '/photo', label: 'Share frame', desc: 'Attach a sample studio reference image' },
  { cmd: '/shrug', label: 'Shrug', desc: 'Append ¯\\_(ツ)_/¯ to your draft' }
]

export const SAMPLE_PHOTOS: ChatMedia[] = [
  {
    url: 'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1200&q=82',
    alt: 'Warm sunlit living room with timber shadows',
    caption: 'Warm sunlit interior — Espresso & Cream reference'
  },
  {
    url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=82',
    alt: 'Minimalist concrete and glass residence',
    caption: 'Architectural neutral — Broadsheet & Porcelain reference'
  },
  {
    url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1200&q=82',
    alt: 'Laptop desk setup in natural daylight',
    caption: 'Daylight check on matte display'
  }
]

export const MEMBERS: Record<string, ChatMember> = {
  maya: {
    id: 'maya',
    name: 'Maya Lin',
    handle: '@mayalin',
    role: 'Design Lead',
    avatar:
      'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    presence: 'Active'
  },
  daniel: {
    id: 'daniel',
    name: 'Daniel Okafor',
    handle: '@dokafor',
    role: 'Maintainer',
    avatar:
      'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    presence: 'Deep focus'
  },
  hana: {
    id: 'hana',
    name: 'Hana Sato',
    handle: '@hsato',
    role: 'Editorial',
    avatar:
      'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
    presence: 'Active',
    illustrated: true
  },
  claire: {
    id: 'claire',
    name: 'Claire Moreau',
    handle: '@cmoreau',
    role: 'Systems',
    avatar:
      'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
    presence: 'In a huddle'
  },
  tomas: {
    id: 'tomas',
    name: 'Tomas Lind',
    handle: '@tlind',
    role: 'Themes',
    avatar:
      'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
    presence: 'Away',
    illustrated: true
  },
  nina: {
    id: 'nina',
    name: 'Nina Alvarez',
    handle: '@nalvarez',
    role: 'Product',
    avatar:
      'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200',
    presence: 'Active'
  }
}

const CSS_SNIPPET = `.shell[data-preset="espresso"] {
  --bg: #0e0b09;
  --panel-bg: #15110e;
  --surface: #1e1815;
  --accent: #e59c4c;
}`

const SCROLL_SNIPPET = `.stream-scroll {
  scrollbar-gutter: stable;
}
@media (max-width: 860px) {
  .stream-scroll {
    scrollbar-gutter: auto;
  }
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

const INLINE_TOKEN_RE = /(`[^`]+`|@[a-z0-9_]+|#[a-z0-9-]+)/gi

export interface InlineToken {
  type: 'text' | 'code' | 'mention' | 'channel'
  value: string
}

export function tokenizeMessageText(text: string): InlineToken[] {
  const tokens: InlineToken[] = []
  let lastIndex = 0
  INLINE_TOKEN_RE.lastIndex = 0
  let match = INLINE_TOKEN_RE.exec(text)
  while (match !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, match.index) })
    }
    const raw = match[0]
    if (raw.startsWith('`') && raw.endsWith('`') && raw.length > 2) {
      tokens.push({ type: 'code', value: raw.slice(1, -1) })
    } else if (raw.startsWith('@')) {
      tokens.push({ type: 'mention', value: raw })
    } else if (raw.startsWith('#')) {
      tokens.push({ type: 'channel', value: raw })
    } else {
      tokens.push({ type: 'text', value: raw })
    }
    lastIndex = match.index + raw.length
    match = INLINE_TOKEN_RE.exec(text)
  }
  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) })
  }
  return tokens
}

export function formatTimeLabel(date: Date): string {
  let hours = date.getHours()
  const mins = String(date.getMinutes()).padStart(2, '0')
  const suffix = hours >= 12 ? 'PM' : 'AM'
  hours = hours % 12
  if (hours === 0) hours = 12
  return `${hours}:${mins} ${suffix}`
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds))
  const m = String(Math.floor(safe / 60)).padStart(2, '0')
  const s = String(safe % 60).padStart(2, '0')
  return `${m}:${s}`
}

export function slugifyChannelName(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-\s]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

export function serializeInitialData(): string {
  const payload: ChatInitialPayload = {
    currentUserId: CURRENT_USER_ID,
    members: MEMBERS,
    conversations: INITIAL_CONVERSATIONS,
    quickEmojis: QUICK_EMOJIS,
    emojiCats: EMOJI_CATS,
    samplePhotos: SAMPLE_PHOTOS,
    slashCommands: SLASH_COMMANDS,
    presenceOptions: PRESENCE_OPTIONS
  }
  return JSON.stringify(payload)
}
