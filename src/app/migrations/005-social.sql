CREATE TABLE social_members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  handle TEXT NOT NULL UNIQUE,
  role TEXT,
  avatar TEXT NOT NULL,
  banner TEXT NOT NULL,
  online INTEGER NOT NULL DEFAULT 0,
  illustrated INTEGER NOT NULL DEFAULT 0,
  following INTEGER NOT NULL DEFAULT 0,
  bio TEXT NOT NULL,
  location TEXT NOT NULL,
  joined TEXT NOT NULL,
  followers INTEGER NOT NULL DEFAULT 0,
  following_count INTEGER NOT NULL DEFAULT 0,
  website TEXT
) STRICT;

CREATE TABLE social_topics (
  tag TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  posts INTEGER NOT NULL DEFAULT 0,
  trend INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE TABLE social_posts (
  id TEXT PRIMARY KEY,
  author_id TEXT NOT NULL REFERENCES social_members(id),
  time_label TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_arrival INTEGER NOT NULL DEFAULT 0,
  pinned INTEGER NOT NULL DEFAULT 0,
  reposted_by TEXT,
  text TEXT NOT NULL,
  likes INTEGER NOT NULL DEFAULT 0,
  reposts INTEGER NOT NULL DEFAULT 0,
  liked INTEGER NOT NULL DEFAULT 0,
  reposted INTEGER NOT NULL DEFAULT 0,
  saved INTEGER NOT NULL DEFAULT 0,
  photos_json TEXT,
  swatches_json TEXT,
  code_json TEXT,
  poll_json TEXT,
  quote_json TEXT,
  link_json TEXT,
  thread_notes_json TEXT
) STRICT;

CREATE INDEX idx_social_posts_order ON social_posts(is_arrival, sort_order ASC);
CREATE INDEX idx_social_posts_author ON social_posts(author_id);

CREATE TABLE social_replies (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES social_posts(id) ON DELETE CASCADE,
  author_id TEXT NOT NULL REFERENCES social_members(id),
  time_label TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  text TEXT NOT NULL
) STRICT;

CREATE INDEX idx_social_replies_post ON social_replies(post_id, sort_order ASC);

INSERT INTO social_members (
  id, name, handle, role, avatar, banner, online, illustrated,
  following, bio, location, joined, followers, following_count, website
) VALUES
  ('maya', 'Maya Lin', '@mayalin', 'Design',
   'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
   'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=900&q=75',
   1, 0, 1, 'Type systems, quiet interfaces, and afternoon drafting room light.',
   'San Francisco', 'Mar 2024', 418, 92, 'mayalin.design'),
  ('daniel', 'Daniel Okafor', '@dokafor', 'Maintainer',
   'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
   'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=900&q=75',
   1, 0, 1, 'CSS architecture, rendering engines, and fast defaults that age well.',
   'London', 'Jan 2024', 604, 141, 'dokafor.dev'),
  ('hana', 'Hana Sato', '@hsato', 'Editorial',
   'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab',
   'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=75',
   1, 1, 0, 'Curating the weekly Blog digest, slow reads, and community salons.',
   'Kyoto', 'May 2024', 356, 78, NULL),
  ('claire', 'Claire Moreau', '@cmoreau', 'Steward',
   'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160',
   'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=75',
   0, 0, 1, 'Community handbooks, architecture walks, and medium-format film rolls.',
   'Lyon', 'Feb 2024', 512, 118, NULL),
  ('tomas', 'Tomas Lind', '@tlind', 'Themes',
   'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e',
   'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=900&q=75',
   1, 1, 0, 'Palette math, contrast budgets, and 59 themes and counting.',
   'Copenhagen', 'Apr 2024', 489, 64, NULL),
  ('nina', 'Nina Alvarez', '@nalvarez', 'You',
   'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200',
   'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=900&q=75',
   1, 0, 1, 'Building calm software for curious teams.',
   'Seattle', 'Jan 2024', 294, 83, NULL);

INSERT INTO social_topics (tag, category, posts, trend) VALUES
  ('themes', 'Release', 42, 94),
  ('design-systems', 'Craft', 28, 78),
  ('studio', 'Blog', 19, 62),
  ('typography', 'Craft', 16, 55),
  ('photography', 'Gallery', 14, 49),
  ('changelog', 'Platform', 11, 38);

INSERT INTO social_posts (
  id, author_id, time_label, sort_order, is_arrival, pinned, reposted_by, text,
  likes, reposts, liked, reposted, saved,
  photos_json, swatches_json, code_json, poll_json, quote_json, link_json, thread_notes_json
) VALUES
  ('p-themes', 'tomas', '3h', 1, 0, 1, NULL,
   'Finished pulling all 59 #themes into one isolated picker with zero duplicated CSS. Switching between Broadsheet and Vapor in one click feels unreal — tap any chip below to preview it live across the app.',
   84, 19, 1, 0, 0,
   NULL,
   '[{"id":"espresso","name":"Espresso","bg":"#15110e","surface":"#1e1815","accent":"#e59c4c","ink":"#f4efe8"},{"id":"broadsheet","name":"Broadsheet","bg":"#f4efe6","surface":"#e8e0d2","accent":"#9a3412","ink":"#1f1b16"},{"id":"vapor","name":"Vapor","bg":"#161124","surface":"#221a38","accent":"#e879f9","ink":"#f5f3ff"},{"id":"matcha","name":"Matcha","bg":"#eef2ea","surface":"#e1e8da","accent":"#3f6212","ink":"#1d2618"},{"id":"obsidian","name":"Obsidian","bg":"#0d0e11","surface":"#17191f","accent":"#7aa2f7","ink":"#eceff4"}]',
   NULL, NULL, NULL, NULL,
   '[{"id":"tn-themes-2","time":"3h","text":"Big credit to @dokafor for catching the runtime surface drift on light themes. Every single preset now derives hover, rim, and subtle tint ramps from one shared token contract. #changelog #design-systems"}]'),

  ('p-sunlit', 'maya', '18m', 2, 0, 0, NULL,
   'Four o’clock light hit the drafting wall right while we were tuning the #design-systems shadow ramp. Turns out one subtle top rim beats three stacked drop shadows every time. #studio',
   47, 8, 0, 0, 1,
   '[{"src":"https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1400&q=84","alt":"Sunlit minimalist interior with warm afternoon shadows crossing neutral plaster walls and a low wooden drafting table.","caption":"Drafting room around 4:10pm — testing surface contrast against natural shadows.","meta":"35mm · f/2.8 · ISO 200"}]',
   NULL, NULL, NULL, NULL, NULL, NULL),

  ('p-tokens', 'daniel', '1h', 3, 0, 0, NULL,
   'Replaced every hard-coded hover alpha across Forum, Chat, and Blog with a single color-mix() surface recipe. Light #themes stopped looking washed out immediately. #changelog #design-systems',
   63, 24, 0, 1, 0,
   NULL, NULL,
   '{"filename":"tokens/surfaces.css","language":"css","code":".row-interactive {\\n  background: transparent;\\n  border-bottom: 1px solid var(--line-soft);\\n  transition: background 140ms var(--ease);\\n}\\n\\n.row-interactive:hover {\\n  background: color-mix(\\n    in srgb,\\n    var(--ink) 2.2%,\\n    transparent\\n  );\\n}"}',
   NULL, NULL, NULL, NULL),

  ('p-poll', 'hana', '2h', 4, 0, 0, NULL,
   'Quick pulse before we publish Friday’s #studio issue — what rhythm feels best for the weekly community digest? Tag @hsato if you have a section idea.',
   31, 6, 0, 0, 0,
   NULL, NULL, NULL,
   '{"question":"Default weekly digest cadence","closesIn":"18h left","options":[{"id":"opt-fri","label":"Friday morning roundup (5 picks)","votes":46},{"id":"opt-sun","label":"Sunday slow-read edition (2 essays)","votes":34},{"id":"opt-wed","label":"Mid-week brief + Friday photo log","votes":19},{"id":"opt-live","label":"No schedule — only when curated","votes":12}]}',
   NULL, NULL, NULL),

  ('p-gallery', 'claire', '4h', 5, 0, 0, NULL,
   'Three frames from this week’s location scout — concrete courtyard, desk rig after rain, and the quiet ferry crossing back west. #photography #studio',
   92, 15, 0, 0, 1,
   '[{"src":"https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82","alt":"Modern architectural courtyard framed by clean glass walls, pale concrete, and warm cedar beams at sunrise.","caption":"West wing courtyard at dawn.","meta":"28mm · f/4"},{"src":"https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1400&q=82","alt":"Minimal desk setup with open silver laptop sitting in diffuse window light beside a ceramic mug.","caption":"Field editing setup between shoots.","meta":"50mm · f/2"},{"src":"https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=82","alt":"Calm alpine lake at dusk mirroring distant mountain silhouettes under soft layered clouds.","caption":"Last light over the north channel.","meta":"85mm · f/5.6"}]',
   NULL, NULL, NULL, NULL, NULL, NULL),

  ('p-quote', 'tomas', '6h', 6, 0, 0, 'Nina Alvarez',
   'Re-reading this every release cycle. Whenever a view starts feeling noisy, dropping one outer card box or decorative chip solves half the tension immediately. #typography #design-systems',
   58, 14, 0, 0, 0,
   NULL, NULL, NULL, NULL,
   '{"authorId":"maya","time":"Yesterday","text":"Typography, alignment, and whitespace carry ninety percent of hierarchy. Reserve filled accent color for the one thing the user actually came to do."}',
   NULL, NULL),

  ('p-blog-link', 'maya', '9h', 7, 0, 0, NULL,
   'New post is live on the Blog — covers our contrast floor, why rail icons never pulse unnecessarily, and how @tlind tests dark/light #themes side by side. #typography',
   76, 21, 0, 0, 0,
   NULL, NULL, NULL, NULL, NULL,
   '{"href":"/blog","domain":"blog · post","title":"Quiet interfaces and the discipline of one accent","excerpt":"A field guide to building dense creative tools that still breathe across fifty-nine color presets without turning every toolbar into a rainbow.","meta":"7 min read · 4 diagrams","image":"https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=900&q=80"}',
   NULL),

  ('p-night', 'claire', '1d', 8, 0, 0, NULL,
   'Late walk back past the station after the townhall rehearsal. Neon bounces differently off wet asphalt right after midnight. #photography',
   118, 17, 0, 0, 0,
   '[{"src":"https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1400&q=82","alt":"Rain-slicked Tokyo side street at night illuminated by warm amber lanterns and violet storefront signage.","caption":"Side street off Shibuya Crossing, 12:20am.","meta":"35mm · f/1.4 · ISO 1600"}]',
   NULL, NULL, NULL, NULL, NULL, NULL),

  ('p-arr-1', 'hana', 'Just now', 1, 1, 0, NULL,
   'Added three new essays to this Sunday’s reading queue — including an annotated teardown of Swiss train timetables and #typography on e-ink displays. #studio',
   9, 2, 0, 0, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL),

  ('p-arr-2', 'daniel', '2m', 2, 1, 0, NULL,
   'Benchmark note: inline `@mention` and `#topic` parsing on the server renders zero layout shift across all 8 threads in under 0.4ms. #changelog',
   14, 4, 0, 0, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL);

INSERT INTO social_replies (id, post_id, author_id, time_label, sort_order, text) VALUES
  ('r-themes-1', 'p-themes', 'maya', '2h', 1, 'Broadsheet on long Blog reads is genuinely my new default. Zero eye strain.'),
  ('r-themes-2', 'p-themes', 'daniel', '2h', 2, 'Dropping the redundant runtime variables shaved ~40 KB off every cold load too.'),
  ('r-themes-3', 'p-themes', 'claire', '1h', 3, 'Does the picker respect prefers-color-scheme on first visit?'),
  ('r-themes-4', 'p-themes', 'tomas', '54m', 4, 'Yep — falls back gracefully before your cookie is set, then pins your pick.'),
  ('r-sunlit-1', 'p-sunlit', 'hana', '9m', 1, 'That warm plaster tone practically matches the Espresso hairline ramp.'),
  ('r-tokens-1', 'p-tokens', 'tomas', '48m', 1, 'Huge win for White and Newsprint — those two were the trickiest to balance.'),
  ('r-tokens-2', 'p-tokens', 'nina', '32m', 2, 'Using the exact same hairline row rhythm across Social now too.'),
  ('r-poll-1', 'p-poll', 'claire', '1h', 1, 'Sunday slow-read with coffee is unbeatable, even if Friday wins.'),
  ('r-quote-1', 'p-quote', 'maya', '5h', 1, 'Hairline separators beat floating boxes every single time in chronological feeds.'),
  ('r-night-1', 'p-night', 'daniel', '20h', 1, 'Pretty sure this photo single-handedly inspired the Vapor and Dusk themes.'),
  ('r-night-2', 'p-night', 'tomas', '19h', 2, 'Can confirm — sampled the amber sign reflection directly for Dusk.');
