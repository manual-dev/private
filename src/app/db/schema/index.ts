import {
  admin_audit_log,
  admin_config,
  admin_invite,
  admin_setting,
  admin_setting_section
} from './admin.ts'
import { blog_comment, blog_post, blog_series } from './blog.ts'
import { chat_channel, chat_message, chat_poll } from './chat.ts'
import {
  auth_pending,
  auth_session,
  notification,
  tag,
  upload,
  user
} from './core.ts'
import {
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
} from './edges.ts'
import { event, event_question } from './events.ts'
import {
  forum_board,
  forum_poll,
  forum_reply,
  forum_thread
} from './forum.ts'
import {
  hangout_message,
  hangout_moment,
  hangout_poll,
  hangout_queue_item,
  hangout_room
} from './hangouts.ts'
import {
  marketplace_bag_item,
  marketplace_listing,
  marketplace_question,
  marketplace_wanted
} from './marketplace.ts'
import {
  social_poll,
  social_post,
  social_reply,
  social_topic
} from './social.ts'
import { wiki_page, wiki_revision } from './wiki.ts'

import type { t } from 'surqlize'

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

export {
  admin_audit_log,
  admin_config,
  admin_invite,
  admin_setting,
  admin_setting_section,
  attends,
  auth_pending,
  auth_session,
  blog_comment,
  blog_post,
  blog_series,
  bookmarked,
  chat_channel,
  chat_message,
  chat_poll,
  edited,
  event,
  event_question,
  follows,
  forum_board,
  forum_poll,
  forum_reply,
  forum_thread,
  hangout_message,
  hangout_moment,
  hangout_poll,
  hangout_queue_item,
  hangout_room,
  joined_room,
  links_to,
  marketplace_bag_item,
  marketplace_listing,
  marketplace_question,
  marketplace_wanted,
  member_of,
  mentions,
  notification,
  offered,
  reacted,
  read_state,
  replied_to,
  social_poll,
  social_post,
  social_reply,
  social_topic,
  subscribes,
  tag,
  tagged,
  upload,
  user,
  voted,
  wiki_page,
  wiki_revision
}

// Inferred record types — single source of truth across APIs & views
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
