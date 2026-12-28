CREATE TABLE blog_authors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  handle TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL,
  bio TEXT NOT NULL,
  avatar TEXT NOT NULL,
  illustrated INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE TABLE blog_series (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE TABLE blog_posts (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Engineering', 'Design', 'Product')),
  author_id TEXT NOT NULL REFERENCES blog_authors(id),
  date_label TEXT NOT NULL,
  published_at INTEGER NOT NULL,
  read_min INTEGER NOT NULL DEFAULT 4,
  series_id TEXT REFERENCES blog_series(id),
  series_part INTEGER,
  featured INTEGER NOT NULL DEFAULT 0,
  image TEXT NOT NULL,
  image_caption TEXT,
  alt TEXT NOT NULL,
  tags_json TEXT NOT NULL DEFAULT '[]',
  saved INTEGER NOT NULL DEFAULT 0,
  likes INTEGER NOT NULL DEFAULT 0,
  blocks_json TEXT NOT NULL DEFAULT '[]'
) STRICT;

CREATE INDEX idx_blog_posts_published ON blog_posts(published_at DESC);
CREATE INDEX idx_blog_posts_category ON blog_posts(category);

CREATE TABLE blog_comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES blog_posts(id) ON DELETE CASCADE,
  author_id TEXT NOT NULL REFERENCES blog_authors(id),
  time_label TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  text TEXT NOT NULL,
  likes INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE INDEX idx_blog_comments_post ON blog_comments(post_id, sort_order ASC);

INSERT INTO blog_authors (id, name, handle, role, bio, avatar, illustrated) VALUES
  ('maya', 'Maya Lin', '@mayalin', 'Design Lead',
   'Writing about surface contrast, dark and light theme calibration, and calm reading interfaces.',
   'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160', 0),
  ('daniel', 'Daniel Okafor', '@dokafor', 'Staff Engineer',
   'Browser rendering internals, compositor animations, and keeping interactive apps fast.',
   'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160', 0),
  ('hana', 'Hana Sato', '@hsato', 'Editor',
   'Shaping product stories, release posts, and photography across the community.',
   'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab', 1),
  ('claire', 'Claire Moreau', '@cmoreau', 'Type & Systems',
   'Typography rhythm, accessible contrast scales, and shared CSS token contracts.',
   'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160', 0),
  ('tomas', 'Tomas Lind', '@tlind', 'Frontend Engineer',
   'Theme architecture, syntax-well polarity, and testing UIs across 59 palettes.',
   'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e', 1),
  ('nina', 'Nina Alvarez', '@nalvarez', 'Product Lead',
   'Publishing product notes, community updates, and practical engineering write-ups.',
   'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200', 0);

INSERT INTO blog_series (id, title, description, sort_order) VALUES
  ('surface-craft', 'Surface Craft', 'Dark rooms, light paper themes, and disciplined accent color.', 0),
  ('fast-ui', 'Fast Interfaces', 'Compositor motion, lightweight DOM updates, and zero-jank layouts.', 1),
  ('practical-design', 'Practical Design', 'Typography, code blocks, and stripping features nobody uses.', 2);

INSERT INTO blog_posts (
  id, slug, title, excerpt, category, author_id, date_label, published_at, read_min,
  series_id, series_part, featured, image, image_caption, alt, tags_json, saved, likes, blocks_json
) VALUES
  ('b-1', 'dark-reading-surfaces', 'Designing dark reading surfaces that stay quiet for hours',
   'Lowering surface contrast, dropping decorative grain overlays, and leaning on color-mix() hairlines cuts late-night eye fatigue right away.',
   'Design', 'maya', 'Dec 20, 2026', 1766217600, 6, 'surface-craft', 1, 1,
   'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1400&q=84',
   'Afternoon timber light — the tonal reference behind Espresso.',
   'Warm sunlit studio interior with timber shadows',
   '["themes","css","typography"]', 1, 64,
   '[{"id":"b1-p1","type":"p","text":"Most dark modes fail the moment you sit down to read more than three paragraphs. Pure white text on pitch black creates a subtle halo that forces your eyes to keep adjusting across every line."},{"id":"b1-h1","type":"h2","text":"Drop the card boxes, keep the hairline"},{"id":"b1-p2","type":"p","text":"When every post, tag, and sidebar row gets its own rounded box, half your visual bandwidth goes toward tracking containers instead of reading sentences. Single-pixel hairlines derived from the ink color keep the layout structured across both dark and paper-light themes."},{"id":"b1-q1","type":"quote","text":"Good reading interfaces get out of the way of the sentence. The chrome should stay quiet while the writing carries the room.","cite":"Design Review · Autumn 2026"},{"id":"b1-h2","type":"h2","text":"Four ink levels instead of ten"},{"id":"b1-p3","type":"p","text":"We trimmed background noise completely and standardized on four ink levels: crisp primary text for headlines, relaxed secondary copy for body prose, muted labels for dates and bylines, and faint hairlines calculated straight from --ink."},{"id":"b1-c1","type":"code","filename":"espresso.css","lang":"css","text":":root {\n  --bg: #0e0b09;\n  --panel-bg: #15110e;\n  --ink: #f4efe8;\n  --ink-2: rgb(186, 181, 175);\n  --line: color-mix(in srgb, var(--ink) 10%, transparent);\n}"},{"id":"b1-callout","type":"callout","title":"Takeaway","text":"Before adding another surface shade or shadow layer, try shifting body text one notch softer and replacing border boxes with bottom hairlines."}]'),

  ('b-2', 'compositor-first-layouts', 'Compositor-first layouts: why smooth sidebars avoid grid reflow',
   'Swapping animated track widths for transform glides keeps scrolling and panel switches steady at 120Hz on integrated graphics.',
   'Engineering', 'daniel', 'Dec 18, 2026', 1766044800, 5, 'fast-ui', 1, 0,
   'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1400&q=82',
   'Testing 120Hz drawer motion on a matte daylight display.',
   'Minimalist laptop workspace setup near natural window light',
   '["performance","css"]', 1, 41,
   '[{"id":"b2-p1","type":"p","text":"Nothing makes a web app feel sluggish faster than a sidebar that stutters midway across the screen. Almost always, the root cause is animating width, margin, or grid-template-columns directly."},{"id":"b2-h1","type":"h2","text":"Animate transform, not layout"},{"id":"b2-p2","type":"p","text":"Whenever you animate translate3d() or scaleX(), the browser updates a single compositor layer without invalidating text wrapping or sibling metrics inside the column."},{"id":"b2-c1","type":"code","filename":"drawer.css","lang":"css","text":".sidebar-drawer {\n  transform: translate3d(-100%, 0, 0);\n  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);\n}\n\n.sidebar-drawer[data-open=''true''] {\n  transform: translate3d(0, 0, 0);\n}"},{"id":"b2-ul","type":"ul","items":["Keep layout shifts to discrete state switches rather than frame-by-frame interpolation.","Prefer CSS color-mix() hover states so themes switch with zero runtime style churn.","Respect prefers-reduced-motion across every sliding panel and fade."]}]'),

  ('b-3', 'light-theme-contrast', 'What alpine photography taught us about light theme contrast',
   'Subtle warm mid-tones cut glare on bright displays without flattening light paper themes into muddy beige.',
   'Design', 'claire', 'Dec 11, 2026', 1765440000, 4, 'surface-craft', 3, 0,
   'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=82',
   'High-altitude daylight balance across shadow and reflective water.',
   'Calm alpine lake reflecting sunlit mountain peaks',
   '["themes","accessibility"]', 0, 33,
   '[{"id":"b3-p1","type":"p","text":"Landscape photographers protect highlight detail so bright snow never clips into a flat white slab. Light UI themes benefit from the same restraint."},{"id":"b3-h1","type":"h2","text":"Anchor the ink before warming the paper"},{"id":"b3-p2","type":"p","text":"Dropping background brightness by just three or four percent lets dark charcoal headlines feel printed instead of backlit, while a single crimson or cobalt accent reads clearly without shouting."}]'),

  ('b-4', 'accent-restraint', 'Neon restraint: letting one accent carry dark themes',
   'Framing deep neutral surfaces so interactive buttons, active tabs, and links register in a single calm glance.',
   'Design', 'hana', 'Dec 04, 2026', 1764835200, 5, 'surface-craft', 2, 0,
   'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1400&q=82',
   'Evening rain in Shinjuku — small saturated cues inside quiet shadows.',
   'Rainy night street in Tokyo lit by glowing neon signage',
   '["themes","product"]', 0, 52,
   '[{"id":"b4-p1","type":"p","text":"City signage stays readable at night precisely because the surrounding streets are dark and quiet. Accent tokens follow the exact same rule."},{"id":"b4-h1","type":"h2","text":"One color for action, zero colors for decoration"},{"id":"b4-p2","type":"p","text":"When static category labels stop competing for color, every real button, active tab, and link stands out immediately without needing heavy borders or pills."}]'),

  ('b-5', 'code-well-polarity', 'Matching code block polarity inside light and dark blogs',
   'Hardcoded black terminals punch jarring holes through light themes. Tonal recessed wells keep snippets legible on every palette.',
   'Engineering', 'tomas', 'Nov 28, 2026', 1764230400, 4, 'practical-design', 1, 0,
   'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82',
   'Clean architectural surfaces without harsh contrast seams.',
   'Minimalist concrete and glass architectural residence',
   '["css","engineering"]', 0, 29,
   '[{"id":"b5-p1","type":"p","text":"Whenever a light blog drops a hardcoded #1e1e1e code block in the middle of an article, readers have to re-adapt to dark contrast twice per scroll. Binding code wells to --code-bg and --code-ink eliminates that jolt completely."},{"id":"b5-c1","type":"code","filename":"code-well.css","lang":"css","text":".blog-code {\n  background: var(--code-bg);\n  color: var(--code-ink);\n  border: 1px solid var(--line);\n}"},{"id":"b5-p2","type":"p","text":"Adding a one-click copy button in the snippet header turns technical posts into something people actually keep open beside their editor."}]'),

  ('b-6', 'line-measure-and-rhythm', 'Why line measure matters more than typeface choice',
   'Capping article prose between 60 and 68 characters prevents lost lines and makes long technical posts easy to finish.',
   'Engineering', 'daniel', 'Nov 21, 2026', 1763625600, 5, 'fast-ui', 2, 0,
   'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=1400&q=82',
   'Print layouts settled on comfortable reading measure centuries before monitors.',
   'Open book pages illuminated by soft side light',
   '["typography","accessibility"]', 0, 47,
   '[{"id":"b6-p1","type":"p","text":"Ask ten developers why a docs page feels tiring and nine blame the font. Set that exact same font across a 1200px viewport and even great typography turns into horizontal neck exercise."},{"id":"b6-h1","type":"h2","text":"Keep prose inside 66ch"},{"id":"b6-p2","type":"p","text":"Using max-width: 66ch lets the article column breathe gracefully on wide monitors while keeping every return jump effortless on the eyes."},{"id":"b6-q1","type":"quote","text":"Line measure sets the tempo of a post. Every extra twelve characters slows comprehension before anyone notices why."}]'),

  ('b-7', 'cutting-features-nobody-uses', 'Cutting clever features nobody actually asks for',
   'Why we stripped reading percentages, margin-note gimmicks, and fake audio chrome to ship a faster, cleaner blog.',
   'Product', 'nina', 'Nov 14, 2026', 1763020800, 4, 'practical-design', 2, 0,
   'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1400&q=82',
   'Clarity comes from knowing what to leave off the shelf.',
   'Warm library bookshelves receding into quiet depth',
   '["product","typography"]', 0, 59,
   '[{"id":"b7-p1","type":"p","text":"It is easy to keep piling hypothetical features onto a reading app — percentage counters, highlighter colors, fake audio bars. Most readers ignore all of them and just want clear posts, quick search, bookmarks, and real comments."},{"id":"b7-h1","type":"h2","text":"Keep the core loop obvious"},{"id":"b7-ul","type":"ul","items":["Browse by category, tag, series, or author without fighting a cluttered toolbar.","Read comfortably with real headings, code copy buttons, and clean section links.","Discuss directly in comments, bookmark for later, or publish a new post in seconds."]},{"id":"b7-p2","type":"p","text":"Every feature we deleted made the layout calmer, faster to load, and far easier to maintain across themes."}]');

INSERT INTO blog_comments (id, post_id, author_id, time_label, sort_order, text, likes) VALUES
  ('bc-1', 'b-1', 'claire', '2h ago', 1, 'Switching to Newsreader on Broadsheet changed how long I stay on a post without skimming.', 9),
  ('bc-2', 'b-1', 'daniel', '48m ago', 2, 'Removing the noise overlay also cut repaint time on older laptops right away.', 5),
  ('bc-21', 'b-2', 'tomas', 'Yesterday', 1, 'Moved our poll bars over to scaleX too — instant difference when rapid-toggling options.', 6),
  ('bc-41', 'b-4', 'maya', '3d ago', 1, 'Dropping pill backgrounds around static tags cleaned up the whole feed overnight.', 8),
  ('bc-71', 'b-7', 'hana', '5d ago', 1, 'Best simplification we made all quarter. Publishing a post feels effortless now.', 11);
