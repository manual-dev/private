CREATE TABLE chat_members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  handle TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL,
  avatar TEXT NOT NULL,
  presence TEXT NOT NULL DEFAULT 'Active' CHECK (presence IN ('Active', 'Deep focus', 'In a huddle', 'Away')),
  illustrated INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE TABLE chat_conversations (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('channel', 'dm')),
  name TEXT NOT NULL,
  topic TEXT NOT NULL,
  member_id TEXT REFERENCES chat_members(id),
  unread INTEGER NOT NULL DEFAULT 0,
  last_read_label TEXT,
  catchup_summary TEXT,
  typing_text TEXT,
  muted INTEGER NOT NULL DEFAULT 0,
  live_huddle_count INTEGER NOT NULL DEFAULT 0,
  date_label TEXT NOT NULL DEFAULT 'Today',
  sort_order INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE TABLE chat_messages (
  id TEXT PRIMARY KEY,
  conv_id TEXT NOT NULL REFERENCES chat_conversations(id) ON DELETE CASCADE,
  author_id TEXT NOT NULL REFERENCES chat_members(id),
  time_label TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  text TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'default' CHECK (kind IN ('default', 'decision')),
  decision_status TEXT CHECK (decision_status IN ('Agreed', 'Open')),
  pinned INTEGER NOT NULL DEFAULT 0,
  bookmarked INTEGER NOT NULL DEFAULT 0,
  mention_ids_json TEXT,
  quote_author_id TEXT,
  quote_snippet TEXT,
  media_json TEXT,
  code_filename TEXT,
  code_lang TEXT,
  code_body TEXT,
  file_ext TEXT,
  file_name TEXT,
  file_meta TEXT,
  file_summary TEXT,
  edited INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE INDEX idx_chat_messages_conv ON chat_messages(conv_id, sort_order ASC);

CREATE TABLE chat_replies (
  id TEXT PRIMARY KEY,
  message_id TEXT NOT NULL REFERENCES chat_messages(id) ON DELETE CASCADE,
  author_id TEXT NOT NULL REFERENCES chat_members(id),
  time_label TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  text TEXT NOT NULL,
  photo_json TEXT
) STRICT;

CREATE INDEX idx_chat_replies_msg ON chat_replies(message_id, sort_order ASC);

CREATE TABLE chat_reactions (
  message_id TEXT NOT NULL REFERENCES chat_messages(id) ON DELETE CASCADE,
  emoji TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (message_id, emoji)
) STRICT;

CREATE TABLE chat_polls (
  id TEXT PRIMARY KEY,
  message_id TEXT NOT NULL UNIQUE REFERENCES chat_messages(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  picked_option_idx INTEGER
) STRICT;

CREATE TABLE chat_poll_options (
  poll_id TEXT NOT NULL REFERENCES chat_polls(id) ON DELETE CASCADE,
  idx INTEGER NOT NULL,
  label TEXT NOT NULL,
  votes INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (poll_id, idx)
) STRICT;

INSERT INTO chat_members (id, name, handle, role, avatar, presence, illustrated) VALUES
  ('maya', 'Maya Lin', '@mayalin', 'Design Lead',
   'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
   'Active', 0),
  ('daniel', 'Daniel Okafor', '@dokafor', 'Maintainer',
   'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
   'Deep focus', 0),
  ('hana', 'Hana Sato', '@hsato', 'Editorial',
   'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
   'Active', 1),
  ('claire', 'Claire Moreau', '@cmoreau', 'Systems',
   'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
   'In a huddle', 0),
  ('tomas', 'Tomas Lind', '@tlind', 'Themes',
   'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
   'Away', 1),
  ('nina', 'Nina Alvarez', '@nalvarez', 'Product',
   'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200',
   'Active', 0);

INSERT INTO chat_conversations (
  id, kind, name, topic, member_id, unread, last_read_label,
  catchup_summary, typing_text, muted, live_huddle_count, date_label, sort_order
) VALUES
  ('design-systems', 'channel', 'design-systems', 'Color tokens, hairline rhythm, and surface polarity',
   NULL, 0, NULL, NULL, 'Claire Moreau is typing…', 0, 0, 'Today · December 23', 0),
  ('general', 'channel', 'general', 'Daily check-ins, studio notes, and ship updates',
   NULL, 2, 'Yesterday', 'Hangouts v2 shipped with synced moments; weekly design critique moves to 4:00 PM.', NULL, 0, 0, 'Today · December 23', 1),
  ('engineering', 'channel', 'engineering', 'Rendering performance, CSS architecture, and reviews',
   NULL, 3, '2h ago', 'Mobile scrollbar-gutter fix landed; SSR payload escaping remains clean via data-json.', NULL, 0, 0, 'Today · December 23', 2),
  ('show-and-tell', 'channel', 'show-and-tell', 'Work in progress and shipped screenshots',
   NULL, 0, NULL, NULL, NULL, 0, 0, 'Today · December 23', 3),
  ('critique', 'channel', 'critique', 'Honest peer feedback on live screens',
   NULL, 0, NULL, NULL, NULL, 0, 3, 'Today · December 23', 4),
  ('dm-maya', 'dm', 'Maya Lin', '@mayalin · Design Lead',
   'maya', 0, NULL, NULL, NULL, 0, 0, 'Today · December 23', 5),
  ('dm-claire', 'dm', 'Claire Moreau', '@cmoreau · Systems',
   'claire', 0, NULL, NULL, 'Claire Moreau is typing…', 0, 0, 'Today · December 23', 6),
  ('dm-daniel', 'dm', 'Daniel Okafor', '@dokafor · Maintainer',
   'daniel', 1, NULL, NULL, NULL, 0, 0, 'Today · December 23', 7),
  ('dm-hana', 'dm', 'Hana Sato', '@hsato · Editorial',
   'hana', 0, NULL, NULL, NULL, 0, 0, 'Today · December 23', 8);

INSERT INTO chat_messages (
  id, conv_id, author_id, time_label, sort_order, text, kind, decision_status,
  pinned, bookmarked, mention_ids_json, quote_author_id, quote_snippet,
  media_json, code_filename, code_lang, code_body,
  file_ext, file_name, file_meta, file_summary, edited
) VALUES
  ('m-1', 'design-systems', 'maya', '10:14 AM', 1,
   'Locked the refined palette polarity pass this morning. Stripped out background noise completely and kept surface separation strictly to clean tonal hairlines — daylight frames side by side:',
   'decision', 'Agreed', 1, 1, NULL, NULL, NULL,
   '[{"url":"https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1200&q=82","alt":"Warm sunlit living room with timber shadows","caption":"Warm sunlit interior — Espresso & Cream reference"},{"url":"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=82","alt":"Minimalist concrete and glass residence","caption":"Architectural neutral — Broadsheet & Porcelain reference"}]',
   NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0),
  ('m-2', 'design-systems', 'daniel', '10:21 AM', 2,
   'Replaced the dynamic hue math with crisp solid HEX tokens across every theme so contrast never drifts between dark and light polarity:',
   'default', NULL, 0, 0, NULL, NULL, NULL, NULL,
   'espresso.css', 'css',
   ':root {\n  --surface: color-mix(in srgb, var(--panel-solid) 94%, var(--ink));\n  --accent-soft: color-mix(in srgb, var(--accent) 14%, transparent);\n}',
   NULL, NULL, NULL, NULL, 0),
  ('m-2b', 'design-systems', 'daniel', '10:22 AM', 3,
   'Also scoped `scrollbar-gutter` cleanly so narrow mobile viewports never reserve empty right-side margin.',
   'default', NULL, 0, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0),
  ('m-3', 'design-systems', 'hana', '10:29 AM', 4,
   'Hey @nina — exported the finalized token bundle below. Matching light code wells on Broadsheet and Cream made Forum, Hangouts, and #engineering click together.',
   'default', NULL, 0, 0, '["nina"]', 'maya', 'Locked the refined palette polarity pass this morning…',
   NULL, NULL, NULL, NULL,
   'CSS', 'tempo-themes-v3.css', '4.8 KB · 8 core presets', 'Token bundle tempo-themes-v3.css (4.8 KB, 8 presets)', 0),
  ('m-4', 'design-systems', 'tomas', '10:34 AM', 5,
   'Checked on my matte desk monitor at half brightness — Espresso and Broadsheet both stay effortless to read.',
   'default', NULL, 0, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0),
  ('g-1', 'general', 'hana', '09:12 AM', 1,
   'Morning crew! Hangouts v2 is live with synced screening timelines and spoiler veils — drop in for the late-night study tape whenever.',
   'default', NULL, 0, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0),
  ('g-2', 'general', 'claire', '09:44 AM', 2,
   'Quick note @nina — moving today’s design critique from 3:30 PM to 4:00 PM so everyone can finish the Chat pass first.',
   'decision', 'Open', 1, 0, '["nina"]', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0),
  ('e-1', 'engineering', 'daniel', '08:50 AM', 1,
   'Small CSS pattern we standardized across Forum and Hangouts to avoid asymmetric padding on 390px screens:',
   'decision', 'Agreed', 1, 0, NULL, NULL, NULL, NULL,
   'layout.css', 'css',
   '.scroll-region {\n  min-height: 0;\n  overflow-y: auto;\n  scrollbar-gutter: stable;\n}',
   NULL, NULL, NULL, NULL, 0),
  ('e-2', 'engineering', 'tomas', '09:05 AM', 2,
   'Reminder for @nina and everyone building views: keep initial payloads in a hidden `data-json` attribute so `Bun.escapeHTML()` never mangles quotes.',
   'default', NULL, 0, 1, '["nina"]', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0),
  ('s-1', 'show-and-tell', 'maya', 'Yesterday', 1,
   'Comparing dark Espresso and light Broadsheet side by side on the screening lounge curtain:',
   'default', NULL, 0, 0, NULL, NULL, NULL,
   '[{"url":"https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1200&q=82","alt":"Laptop desk setup in natural daylight","caption":"Daylight check on matte display"}]',
   NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0),
  ('c-1', 'critique', 'claire', '11:02 AM', 1,
   'Open desk huddle running right now — hopping through Forum, Hangouts, and Chat spacing passes together.',
   'default', NULL, 0, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0),
  ('dm-m-1', 'dm-maya', 'maya', '09:50 AM', 1,
   'Sent over the updated contrast notes — let me know how the unboxed Chat stream feels once you wire Decisions.',
   'default', NULL, 0, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0),
  ('dm-c-1', 'dm-claire', 'claire', '10:08 AM', 1,
   'Jumping into #critique in five if you want to review the slash-command menu together.',
   'default', NULL, 0, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0),
  ('dm-d-1', 'dm-daniel', 'daniel', '10:25 AM', 1,
   'Typecheck passed cleanly on Hangouts — ready whenever you push Chat v2.',
   'default', NULL, 0, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0),
  ('dm-h-1', 'dm-hana', 'hana', '08:40 AM', 1,
   'Pushed the light code well tweak for Broadsheet and Porcelain!',
   'default', NULL, 0, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0);

INSERT INTO chat_replies (id, message_id, author_id, time_label, sort_order, text, photo_json) VALUES
  ('r-1', 'm-1', 'hana', '10:16 AM', 1, 'Broadsheet and Espresso both feel noticeably calmer without the grain layer.', NULL),
  ('r-2', 'm-1', 'daniel', '10:19 AM', 2, 'Confirmed on OLED Black too — true #000 panels stay flat and sharp.', NULL),
  ('r-3', 'm-1', 'claire', '10:28 AM', 3, 'Sharing a quick desk shot before we finalize defaults.',
   '{"url":"https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1200&q=82","alt":"Laptop desk setup in natural daylight","caption":"Daylight check on matte display"}'),
  ('gr-1', 'g-1', 'maya', '09:18 AM', 1, 'Loved the single-row presence strip on desktop.', NULL);

INSERT INTO chat_reactions (message_id, emoji, count, active) VALUES
  ('m-1', '☕', 6, 0),
  ('m-1', '✨', 4, 0),
  ('m-2b', '✅', 8, 0),
  ('m-3', '👍', 5, 0),
  ('g-1', '✨', 5, 0),
  ('g-1', '🎧', 3, 0),
  ('g-2', '👍', 4, 0),
  ('e-1', '🔥', 6, 0),
  ('e-1', '✅', 4, 0),
  ('e-2', '👀', 3, 0),
  ('s-1', '☕', 5, 0),
  ('s-1', '✨', 7, 0),
  ('c-1', '🙌', 4, 0),
  ('dm-m-1', '✨', 2, 0),
  ('dm-c-1', '👍', 1, 0),
  ('dm-h-1', '☕', 2, 0);

INSERT INTO chat_polls (id, message_id, question) VALUES
  ('pl-ds-1', 'm-4', 'Default landing density for Chat & Forum?');

INSERT INTO chat_poll_options (poll_id, idx, label, votes) VALUES
  ('pl-ds-1', 0, 'Balanced hairline (current)', 9),
  ('pl-ds-1', 1, 'Compact high-density', 3),
  ('pl-ds-1', 2, 'Airy reading room', 4);
