import { edge, t, table } from 'surqlize'

// ---------------------------------------------------------------------------
// Shared nested value schemas (single source of truth for embedded objects)
// ---------------------------------------------------------------------------

export const chatQuoteSchema = t.object({
  authorId: t.string(),
  snippet: t.string()
})

export const chatMediaSchema = t.object({
  url: t.string(),
  alt: t.string(),
  caption: t.string()
})

export const chatCodeSchema = t.object({
  filename: t.string(),
  lang: t.string(),
  code: t.string()
})

export const chatFileSchema = t.object({
  ext: t.string(),
  name: t.string(),
  meta: t.string(),
  summary: t.string()
})

export const simplePollOptionSchema = t.object({
  label: t.string(),
  votes: t.number()
})

export const keyedPollOptionSchema = t.object({
  id: t.string(),
  label: t.string(),
  votes: t.number()
})

export const socialPhotoSchema = t.object({
  src: t.string(),
  alt: t.string(),
  caption: t.string(),
  meta: t.option(t.string())
})

export const socialSwatchSchema = t.object({
  id: t.string(),
  name: t.string(),
  bg: t.string(),
  surface: t.string(),
  accent: t.string(),
  ink: t.string()
})

export const socialCodeSchema = t.object({
  filename: t.string(),
  language: t.string(),
  code: t.string()
})

export const socialQuoteSchema = t.object({
  postId: t.option(t.string()),
  authorId: t.string(),
  time: t.string(),
  text: t.string()
})

export const socialLinkSchema = t.object({
  href: t.string(),
  domain: t.string(),
  title: t.string(),
  excerpt: t.string(),
  meta: t.string(),
  image: t.string()
})

export const socialThreadNoteSchema = t.object({
  id: t.string(),
  time: t.string(),
  text: t.string()
})

export const eventRunOfShowItemSchema = t.object({
  label: t.string(),
  offsetMin: t.number()
})

export const blogBlockSchema = t.union([
  t.object({
    id: t.option(t.string()),
    type: t.literal('p'),
    text: t.string()
  }),
  t.object({
    id: t.option(t.string()),
    type: t.literal('h2'),
    text: t.string()
  }),
  t.object({
    id: t.option(t.string()),
    type: t.literal('quote'),
    text: t.string(),
    cite: t.option(t.string())
  }),
  t.object({
    id: t.option(t.string()),
    type: t.literal('code'),
    text: t.string(),
    filename: t.option(t.string()),
    lang: t.option(t.string())
  }),
  t.object({
    id: t.option(t.string()),
    type: t.literal('callout'),
    title: t.string(),
    text: t.string()
  }),
  t.object({
    id: t.option(t.string()),
    type: t.literal('ul'),
    items: t.array(t.string())
  })
])

// ---------------------------------------------------------------------------
// Core tables
// ---------------------------------------------------------------------------

export const user = table('user', {
  email: t.option(t.string()),
  name: t.string(),
  handle: t.string(),
  role: t.string(),
  avatar: t.string(),
  banner: t.string(),
  bio: t.string(),
  location: t.string(),
  tz: t.string(),
  joined: t.string(),
  website: t.option(t.string()),
  response_time: t.option(t.string()),
  completed: t.option(t.number()),
  online: t.bool(),
  presence: t.string(),
  mood: t.string(),
  illustrated: t.bool(),
  show_in_directory: t.bool(),
  show_city: t.bool(),
  auto_veil_spoilers: t.bool(),
  read_receipts: t.bool(),
  notify_mentions: t.bool(),
  notify_events: t.bool(),
  notify_wiki: t.bool(),
  verified: t.option(t.bool()),
  is_admin: t.option(t.bool()),
  status: t.string(),
  token_version: t.option(t.number()),
  created_at: t.option(t.date()),
  last_seen_at: t.option(t.date())
})

export const auth_session = table('auth_session', {
  user: t.record('user'),
  jti: t.string(),
  token_version: t.number(),
  label: t.string(),
  created_at: t.date(),
  expires_at: t.date(),
  revoked_at: t.option(t.date())
})

export const auth_pending = table('auth_pending', {
  user: t.record('user'),
  created_at: t.date(),
  expires_at: t.date()
})

export const notification = table('notification', {
  recipient: t.record('user'),
  actor: t.option(t.record('user')),
  kind: t.string(),
  title: t.string(),
  href: t.string(),
  read: t.bool(),
  created_at: t.date()
})

export const tag = table('tag', {
  slug: t.string(),
  label: t.string(),
  color: t.string(),
  created_at: t.date()
})

export const upload = table('upload', {
  owner: t.option(t.record('user')),
  url: t.string(),
  filename: t.string(),
  mime: t.string(),
  size: t.number(),
  created_at: t.date()
})

// ---------------------------------------------------------------------------
// Admin tables
// ---------------------------------------------------------------------------

export const admin_config = table('admin_config', {
  site_name: t.string(),
  site_tagline: t.string(),
  site_description: t.string(),
  support_email: t.string(),
  default_timezone: t.string(),
  maintenance_mode: t.bool(),
  maintenance_message: t.string(),
  allow_registration: t.bool(),
  require_invite_code: t.bool(),
  default_role: t.string(),
  min_password_length: t.number(),
  session_ttl_days: t.number(),
  max_sessions_per_user: t.number(),
  allow_custom_avatars: t.bool(),
  allow_profile_banners: t.bool(),
  terms_url: t.string(),
  privacy_url: t.string(),
  code_of_conduct_url: t.string(),
  updated_at: t.date(),
  updated_by: t.option(t.record('user'))
})

export const admin_setting_section = table('admin_setting_section', {
  key: t.string(),
  title: t.string(),
  subtitle: t.string(),
  icon: t.string(),
  sort_order: t.number()
})

export const admin_setting = table('admin_setting', {
  key: t.string(),
  value: t.string(),
  section: t.string(),
  group_label: t.string(),
  label: t.string(),
  description: t.string(),
  input_type: t.union([
    t.literal('text'),
    t.literal('textarea'),
    t.literal('email'),
    t.literal('url'),
    t.literal('number'),
    t.literal('select'),
    t.literal('toggle')
  ]),
  options: t.array(t.string()),
  placeholder: t.string(),
  icon: t.string(),
  min_val: t.option(t.number()),
  max_val: t.option(t.number()),
  is_required: t.bool(),
  sort_order: t.number(),
  updated_at: t.date(),
  updated_by: t.option(t.record('user'))
})

export const admin_invite = table('admin_invite', {
  code: t.string(),
  role: t.string(),
  email: t.option(t.string()),
  max_uses: t.number(),
  uses: t.number(),
  note: t.string(),
  expires_at: t.option(t.date()),
  revoked_at: t.option(t.date()),
  created_by: t.option(t.record('user')),
  created_at: t.date()
})

export const admin_audit_log = table('admin_audit_log', {
  actor: t.option(t.record('user')),
  actor_name: t.string(),
  actor_handle: t.string(),
  action: t.string(),
  category: t.string(),
  target_type: t.string(),
  target_id: t.string(),
  target_label: t.string(),
  summary: t.string(),
  metadata: t.object({}),
  created_at: t.date()
})

// ---------------------------------------------------------------------------
// Blog tables
// ---------------------------------------------------------------------------

export const blog_series = table('blog_series', {
  title: t.string(),
  description: t.string(),
  sort_order: t.number(),
  created_at: t.date()
})

export const blog_post = table('blog_post', {
  slug: t.string(),
  author: t.record('user'),
  title: t.string(),
  excerpt: t.string(),
  body: t.string(),
  category: t.string(),
  status: t.string(),
  featured: t.bool(),
  read_min: t.number(),
  series: t.option(t.record('blog_series')),
  series_part: t.option(t.number()),
  image: t.string(),
  image_caption: t.option(t.string()),
  alt: t.string(),
  tags: t.array(t.string()),
  blocks: t.array(blogBlockSchema),
  likes: t.number(),
  comment_count: t.number(),
  published_at: t.date(),
  created_at: t.date()
})

export const blog_comment = table('blog_comment', {
  post: t.record('blog_post'),
  author: t.record('user'),
  body: t.string(),
  likes: t.number(),
  sort_order: t.number(),
  created_at: t.date()
})

// ---------------------------------------------------------------------------
// Chat tables
// ---------------------------------------------------------------------------

export const chat_channel = table('chat_channel', {
  slug: t.string(),
  name: t.string(),
  topic: t.string(),
  kind: t.string(),
  member_id: t.option(t.record('user')),
  typing_text: t.option(t.string()),
  live_huddle_count: t.number(),
  date_label: t.string(),
  sort_order: t.number(),
  created_at: t.date()
})

export const chat_message = table('chat_message', {
  channel: t.record('chat_channel'),
  author: t.record('user'),
  body: t.string(),
  kind: t.union([
    t.literal('default'),
    t.literal('decision'),
    t.literal('system')
  ]),
  decision_status: t.option(
    t.union([t.literal('Agreed'), t.literal('Open')])
  ),
  pinned: t.bool(),
  edited: t.bool(),
  quote: t.option(chatQuoteSchema),
  media: t.array(chatMediaSchema),
  code: t.option(chatCodeSchema),
  file: t.option(chatFileSchema),
  mention_ids: t.array(t.string()),
  sort_order: t.number(),
  created_at: t.date()
})

export const chat_poll = table('chat_poll', {
  message: t.record('chat_message'),
  question: t.string(),
  options: t.array(simplePollOptionSchema),
  created_at: t.date()
})

// ---------------------------------------------------------------------------
// Events tables
// ---------------------------------------------------------------------------

export const event = table('event', {
  host: t.record('user'),
  title: t.string(),
  description: t.string(),
  format: t.string(),
  topic: t.string(),
  starts_at: t.date(),
  ends_at: t.option(t.date()),
  duration_min: t.number(),
  city: t.option(t.string()),
  venue: t.option(t.string()),
  platform: t.option(t.string()),
  lat: t.option(t.number()),
  lng: t.option(t.number()),
  capacity: t.number(),
  going_count: t.number(),
  price: t.string(),
  access: t.array(t.string()),
  image: t.string(),
  run_of_show: t.array(eventRunOfShowItemSchema),
  created_at: t.date()
})

export const event_question = table('event_question', {
  event: t.record('event'),
  author: t.record('user'),
  body: t.string(),
  upvotes: t.number(),
  answer: t.option(t.string()),
  answered_at: t.option(t.date()),
  created_at: t.date()
})

// ---------------------------------------------------------------------------
// Forum tables
// ---------------------------------------------------------------------------

export const forum_board = table('forum_board', {
  slug: t.string(),
  name: t.string(),
  description: t.string(),
  sort_order: t.number(),
  created_at: t.date()
})

export const forum_thread = table('forum_thread', {
  num: t.string(),
  board: t.record('forum_board'),
  author: t.record('user'),
  kind: t.union([
    t.literal('discussion'),
    t.literal('question'),
    t.literal('rfc'),
    t.literal('release')
  ]),
  title: t.string(),
  body: t.string(),
  preview: t.string(),
  pinned: t.bool(),
  locked: t.bool(),
  solved: t.bool(),
  views: t.number(),
  votes: t.number(),
  reply_count: t.number(),
  read_min: t.number(),
  figure_src: t.option(t.string()),
  figure_alt: t.option(t.string()),
  figure_caption: t.option(t.string()),
  code_filename: t.option(t.string()),
  code_language: t.option(t.string()),
  code_body: t.option(t.string()),
  created_at: t.date(),
  updated_at: t.date()
})

export const forum_reply = table('forum_reply', {
  thread: t.record('forum_thread'),
  author: t.record('user'),
  parent: t.option(t.record('forum_reply')),
  body: t.string(),
  is_solution: t.bool(),
  votes: t.number(),
  sort_order: t.number(),
  created_at: t.date()
})

export const forum_poll = table('forum_poll', {
  thread: t.record('forum_thread'),
  question: t.string(),
  status_label: t.string(),
  closes_in: t.string(),
  options: t.array(keyedPollOptionSchema),
  created_at: t.date()
})

// ---------------------------------------------------------------------------
// Hangouts tables
// ---------------------------------------------------------------------------

export const hangout_room = table('hangout_room', {
  host: t.record('user'),
  name: t.string(),
  vibe: t.string(),
  status: t.string(),
  yt_id: t.string(),
  nocookie: t.bool(),
  thumb: t.string(),
  now_playing: t.string(),
  duration_sec: t.number(),
  elapsed_sec: t.number(),
  started_at: t.date(),
  description: t.string(),
  pinned: t.string(),
  intermission: t.bool(),
  intermission_note: t.string(),
  slow_mode: t.number(),
  emoji_only: t.bool(),
  quiet_count: t.number(),
  topics: t.array(t.string()),
  sort_order: t.number(),
  created_at: t.date()
})

export const hangout_message = table('hangout_message', {
  room: t.record('hangout_room'),
  author: t.option(t.record('user')),
  body: t.string(),
  spoiler: t.bool(),
  reply_to: t.option(t.record('hangout_message')),
  is_system: t.bool(),
  sort_order: t.number(),
  created_at: t.date()
})

export const hangout_moment = table('hangout_moment', {
  room: t.record('hangout_room'),
  author: t.record('user'),
  time_sec: t.number(),
  note: t.string(),
  created_at: t.date()
})

export const hangout_poll = table('hangout_poll', {
  room: t.record('hangout_room'),
  question: t.string(),
  options: t.array(simplePollOptionSchema),
  created_at: t.date()
})

export const hangout_queue_item = table('hangout_queue_item', {
  room: t.record('hangout_room'),
  author: t.record('user'),
  title: t.string(),
  duration_sec: t.number(),
  votes: t.number(),
  status: t.string(),
  yt_id: t.option(t.string()),
  sort_order: t.number(),
  created_at: t.date()
})

// ---------------------------------------------------------------------------
// Marketplace tables
// ---------------------------------------------------------------------------

export const marketplace_listing = table('marketplace_listing', {
  seller: t.record('user'),
  title: t.string(),
  description: t.string(),
  mode: t.string(),
  category: t.string(),
  price_usd: t.number(),
  original_price_usd: t.option(t.number()),
  typical_low_usd: t.option(t.number()),
  typical_high_usd: t.option(t.number()),
  currency: t.string(),
  obo: t.bool(),
  condition: t.string(),
  fulfillment: t.array(t.string()),
  city: t.option(t.string()),
  pickup_spot: t.option(t.string()),
  year: t.option(t.number()),
  usage_note: t.option(t.string()),
  flaws: t.string(),
  included: t.array(t.string()),
  provenance: t.string(),
  trade_for: t.option(t.string()),
  license: t.option(t.string()),
  checksum: t.option(t.string()),
  images: t.array(t.string()),
  status: t.string(),
  posted_at: t.date(),
  created_at: t.date()
})

export const marketplace_wanted = table('marketplace_wanted', {
  author: t.record('user'),
  title: t.string(),
  description: t.string(),
  category: t.string(),
  budget_usd: t.option(t.number()),
  created_at: t.date()
})

export const marketplace_question = table('marketplace_question', {
  listing: t.record('marketplace_listing'),
  author: t.record('user'),
  question: t.string(),
  answer: t.option(t.string()),
  answered_at: t.option(t.date()),
  created_at: t.date()
})

export const marketplace_bag_item = table('marketplace_bag_item', {
  owner: t.record('user'),
  listing: t.record('marketplace_listing'),
  fulfillment: t.string(),
  created_at: t.date()
})

// ---------------------------------------------------------------------------
// Social tables
// ---------------------------------------------------------------------------

export const social_topic = table('social_topic', {
  tag: t.string(),
  category: t.string(),
  posts: t.number(),
  trend: t.number()
})

export const social_post = table('social_post', {
  author: t.record('user'),
  body: t.string(),
  is_arrival: t.bool(),
  pinned: t.bool(),
  reposted_by: t.option(t.record('user')),
  likes: t.number(),
  reposts: t.number(),
  reply_count: t.number(),
  photos: t.option(t.array(socialPhotoSchema)),
  swatches: t.option(t.array(socialSwatchSchema)),
  code: t.option(socialCodeSchema),
  quote: t.option(socialQuoteSchema),
  link: t.option(socialLinkSchema),
  thread_notes: t.option(t.array(socialThreadNoteSchema)),
  sort_order: t.number(),
  created_at: t.date()
})

export const social_reply = table('social_reply', {
  post: t.record('social_post'),
  author: t.record('user'),
  body: t.string(),
  sort_order: t.number(),
  created_at: t.date()
})

export const social_poll = table('social_poll', {
  post: t.record('social_post'),
  question: t.string(),
  closes_in: t.string(),
  options: t.array(keyedPollOptionSchema),
  created_at: t.date()
})

// ---------------------------------------------------------------------------
// Wiki tables
// ---------------------------------------------------------------------------

export const wiki_page = table('wiki_page', {
  slug: t.string(),
  title: t.string(),
  folder: t.string(),
  author: t.record('user'),
  body: t.string(),
  status: t.union([
    t.literal('verified'),
    t.literal('stale'),
    t.literal('draft')
  ]),
  pinned: t.bool(),
  banner: t.string(),
  is_custom: t.bool(),
  rev: t.number(),
  updated_at: t.date(),
  created_at: t.date()
})

export const wiki_revision = table('wiki_revision', {
  page: t.record('wiki_page'),
  rev_id: t.string(),
  rev_order: t.number(),
  author: t.record('user'),
  note: t.string(),
  body: t.string(),
  created_at: t.date()
})

// ---------------------------------------------------------------------------
// Graph edges
// ---------------------------------------------------------------------------

export const attends = edge('user', 'attends', 'event', {
  status: t.union([
    t.literal('host'),
    t.literal('going'),
    t.literal('maybe'),
    t.literal('interested'),
    t.literal('waitlist')
  ]),
  plus_one: t.number(),
  show_card: t.bool(),
  note: t.string(),
  reminder: t.bool(),
  created_at: t.date()
})

export const edited = edge('user', 'edited', 'wiki_page', {
  summary: t.string(),
  rev: t.number(),
  created_at: t.date()
})

export const follows = edge('user', 'follows', 'user', {
  created_at: t.date()
})

export const joined_room = edge('user', 'joined_room', 'hangout_room', {
  created_at: t.date()
})

export const links_to = edge('wiki_page', 'links_to', 'wiki_page', {
  label: t.string(),
  created_at: t.date()
})

export const member_of = edge('user', 'member_of', 'chat_channel', {
  role: t.union([
    t.literal('owner'),
    t.literal('moderator'),
    t.literal('member')
  ]),
  created_at: t.date()
})

export const offered = edge('user', 'offered', 'marketplace_listing', {
  amount: t.number(),
  message: t.string(),
  status: t.union([
    t.literal('pending'),
    t.literal('accepted'),
    t.literal('declined'),
    t.literal('withdrawn')
  ]),
  created_at: t.date()
})

// Polymorphic multi-target edges — Surqlize 0.1.0 accepts a single endpoint
// table name; undefined lets runtime RecordId validation accept any allowed
// target while SurrealDB's .surql IN/OUT schema enforces the exact union.
const ANY_TABLE = undefined as unknown as string

export const bookmarked = edge('user', 'bookmarked', ANY_TABLE, {
  created_at: t.date()
})

export const mentions = edge(ANY_TABLE, 'mentions', 'user', {
  created_at: t.date()
})

export const reacted = edge('user', 'reacted', ANY_TABLE, {
  emoji: t.string(),
  created_at: t.date()
})

export const read_state = edge('user', 'read_state', ANY_TABLE, {
  last_read_at: t.date()
})

export const replied_to = edge(ANY_TABLE, 'replied_to', ANY_TABLE, {
  created_at: t.date()
})

export const subscribes = edge('user', 'subscribes', ANY_TABLE, {
  created_at: t.date()
})

export const tagged = edge(ANY_TABLE, 'tagged', 'tag', {
  created_at: t.date()
})

export const voted = edge('user', 'voted', ANY_TABLE, {
  option_id: t.option(t.string()),
  created_at: t.date()
})

// ---------------------------------------------------------------------------
// Unified schema tuple
// ---------------------------------------------------------------------------

export const schema = [
  // core
  user,
  auth_session,
  auth_pending,
  notification,
  tag,
  upload,
  // admin
  admin_config,
  admin_setting_section,
  admin_setting,
  admin_invite,
  admin_audit_log,
  // blog
  blog_series,
  blog_post,
  blog_comment,
  // chat
  chat_channel,
  chat_message,
  chat_poll,
  // events
  event,
  event_question,
  // forum
  forum_board,
  forum_thread,
  forum_reply,
  forum_poll,
  // hangouts
  hangout_room,
  hangout_message,
  hangout_moment,
  hangout_poll,
  hangout_queue_item,
  // marketplace
  marketplace_listing,
  marketplace_wanted,
  marketplace_question,
  marketplace_bag_item,
  // social
  social_topic,
  social_post,
  social_reply,
  social_poll,
  // wiki
  wiki_page,
  wiki_revision,
  // edges
  attends,
  bookmarked,
  edited,
  follows,
  joined_room,
  links_to,
  member_of,
  mentions,
  offered,
  reacted,
  read_state,
  replied_to,
  subscribes,
  tagged,
  voted
] as const

// ---------------------------------------------------------------------------
// Inferred record & embedded value types (single source of truth)
// ---------------------------------------------------------------------------

export type ChatQuote = t.infer<typeof chatQuoteSchema>
export type ChatMedia = t.infer<typeof chatMediaSchema>
export type ChatCodeBlock = t.infer<typeof chatCodeSchema>
export type ChatFile = t.infer<typeof chatFileSchema>
export type SimplePollOption = t.infer<typeof simplePollOptionSchema>
export type KeyedPollOption = t.infer<typeof keyedPollOptionSchema>
export type SocialPhoto = t.infer<typeof socialPhotoSchema>
export type SocialSwatch = t.infer<typeof socialSwatchSchema>
export type SocialCode = t.infer<typeof socialCodeSchema>
export type SocialQuote = t.infer<typeof socialQuoteSchema>
export type SocialLink = t.infer<typeof socialLinkSchema>
export type SocialThreadNote = t.infer<typeof socialThreadNoteSchema>
export type EventRunOfShowItem = t.infer<typeof eventRunOfShowItemSchema>
export type BlogBlockRecord = t.infer<typeof blogBlockSchema>

export type UserRecord = t.infer<(typeof user)['schema']>
export type AuthSessionRecord = t.infer<(typeof auth_session)['schema']>
export type AdminConfigRecord = t.infer<(typeof admin_config)['schema']>
export type AdminSettingSectionRecord = t.infer<
  (typeof admin_setting_section)['schema']
>
export type AdminSettingRecord = t.infer<(typeof admin_setting)['schema']>
export type AdminInviteRecord = t.infer<(typeof admin_invite)['schema']>
export type AdminAuditLogRecord = t.infer<(typeof admin_audit_log)['schema']>
export type BlogSeriesRecord = t.infer<(typeof blog_series)['schema']>
export type BlogPostRecord = t.infer<(typeof blog_post)['schema']>
export type BlogCommentRecord = t.infer<(typeof blog_comment)['schema']>
export type ChatChannelRecord = t.infer<(typeof chat_channel)['schema']>
export type ChatMessageRecord = t.infer<(typeof chat_message)['schema']>
export type ChatPollRecord = t.infer<(typeof chat_poll)['schema']>
export type EventRecord = t.infer<(typeof event)['schema']>
export type EventQuestionRecord = t.infer<(typeof event_question)['schema']>
export type ForumBoardRecord = t.infer<(typeof forum_board)['schema']>
export type ForumThreadRecord = t.infer<(typeof forum_thread)['schema']>
export type ForumReplyRecord = t.infer<(typeof forum_reply)['schema']>
export type ForumPollRecord = t.infer<(typeof forum_poll)['schema']>
export type HangoutRoomRecord = t.infer<(typeof hangout_room)['schema']>
export type HangoutMessageRecord = t.infer<(typeof hangout_message)['schema']>
export type HangoutMomentRecord = t.infer<(typeof hangout_moment)['schema']>
export type HangoutPollRecord = t.infer<(typeof hangout_poll)['schema']>
export type HangoutQueueItemRecord = t.infer<
  (typeof hangout_queue_item)['schema']
>
export type MarketplaceListingRecord = t.infer<
  (typeof marketplace_listing)['schema']
>
export type MarketplaceWantedRecord = t.infer<
  (typeof marketplace_wanted)['schema']
>
export type MarketplaceQuestionRecord = t.infer<
  (typeof marketplace_question)['schema']
>
export type MarketplaceBagItemRecord = t.infer<
  (typeof marketplace_bag_item)['schema']
>
export type SocialTopicRecord = t.infer<(typeof social_topic)['schema']>
export type SocialPostRecord = t.infer<(typeof social_post)['schema']>
export type SocialReplyRecord = t.infer<(typeof social_reply)['schema']>
export type SocialPollRecord = t.infer<(typeof social_poll)['schema']>
export type WikiPageRecord = t.infer<(typeof wiki_page)['schema']>
export type WikiRevisionRecord = t.infer<(typeof wiki_revision)['schema']>
