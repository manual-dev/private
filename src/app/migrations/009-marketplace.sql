CREATE TABLE marketplace_sellers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  handle TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL,
  city TEXT NOT NULL,
  response_time TEXT NOT NULL,
  completed INTEGER NOT NULL DEFAULT 0,
  mutual INTEGER NOT NULL DEFAULT 0,
  verified INTEGER NOT NULL DEFAULT 1,
  avatar TEXT NOT NULL,
  illus INTEGER NOT NULL DEFAULT 0,
  bio TEXT NOT NULL
) STRICT;

CREATE TABLE marketplace_listings (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('sale', 'trade', 'free', 'digital', 'iso')),
  category TEXT NOT NULL CHECK (category IN ('keyboards', 'audio', 'cameras', 'displays', 'desk', 'print', 'software')),
  price_usd INTEGER NOT NULL DEFAULT 0,
  original_price_usd INTEGER,
  typical_low_usd INTEGER,
  typical_high_usd INTEGER,
  obo INTEGER NOT NULL DEFAULT 0,
  condition TEXT NOT NULL CHECK (condition IN ('mint', 'like-new', 'good', 'well-loved', 'parts', 'drm-free')),
  fulfillment_json TEXT NOT NULL DEFAULT '[]',
  city TEXT,
  pickup_spot TEXT,
  seller_id TEXT NOT NULL REFERENCES marketplace_sellers(id),
  posted_at TEXT NOT NULL,
  year INTEGER,
  usage_note TEXT,
  flaws TEXT NOT NULL,
  included_json TEXT NOT NULL DEFAULT '[]',
  provenance TEXT NOT NULL,
  trade_for TEXT,
  license TEXT,
  checksum TEXT,
  images_json TEXT NOT NULL DEFAULT '[]',
  description TEXT NOT NULL,
  qa_json TEXT NOT NULL DEFAULT '[]'
) STRICT;

CREATE INDEX idx_marketplace_posted ON marketplace_listings(posted_at DESC);
CREATE INDEX idx_marketplace_mode ON marketplace_listings(mode, category);

CREATE TABLE marketplace_saved (
  listing_id TEXT PRIMARY KEY REFERENCES marketplace_listings(id) ON DELETE CASCADE
) STRICT;

CREATE TABLE marketplace_bag (
  listing_id TEXT PRIMARY KEY REFERENCES marketplace_listings(id) ON DELETE CASCADE,
  fulfillment TEXT NOT NULL CHECK (fulfillment IN ('pickup', 'shipping', 'digital'))
) STRICT;

CREATE TABLE marketplace_offers (
  id TEXT PRIMARY KEY,
  listing_id TEXT NOT NULL REFERENCES marketplace_listings(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('offer', 'trade', 'message', 'iso-reply')),
  amount_usd INTEGER,
  text TEXT NOT NULL,
  created_at TEXT NOT NULL
) STRICT;

INSERT INTO marketplace_sellers (id, name, handle, role, city, response_time, completed, mutual, verified, avatar, illus, bio) VALUES
  ('maya', 'Maya Lin', '@mayalin', 'Design Lead', 'Lisbon', 'Usually ~1h', 14, 6, 1, 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160', 0, 'Rotating through calm desk hardware, mechanical boards, and 35mm film bodies.'),
  ('daniel', 'Daniel Okafor', '@dokafor', 'Staff Engineer', 'Berlin', 'Usually ~2h', 9, 4, 1, 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160', 0, 'Building offline-first software and keeping repairable hardware in circulation.'),
  ('hana', 'Hana Sato', '@hsato', 'Color & Motion', 'Tokyo', 'Usually ~3h', 19, 5, 1, 'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab', 1, 'Camera gear, variable type specimens, and carefully kept studio optics.'),
  ('claire', 'Claire Moreau', '@cmoreau', 'Systems', 'London', 'Usually ~1h', 11, 3, 1, 'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160', 0, 'Auditing reference audio gear and collecting small-press architecture books.'),
  ('tomas', 'Tomas Lind', '@tlind', 'Frontend', 'New York', 'Usually ~4h', 7, 2, 1, 'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e', 1, 'Trading pocket synthesizers, risograph prints, and CSS typography zines.'),
  ('nina', 'Nina Alvarez', '@nalvarez', 'Editor', 'Tbilisi', 'Usually ~30m', 22, 9, 1, 'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200', 0, 'Curating listening rooms, tape loop libraries, and matte studio monitors.');

INSERT INTO marketplace_listings (
  id, title, mode, category, price_usd, original_price_usd, typical_low_usd, typical_high_usd,
  obo, condition, fulfillment_json, city, pickup_spot, seller_id, posted_at, year, usage_note,
  flaws, included_json, provenance, trade_for, license, checksum, images_json, description, qa_json
) VALUES
  ('mk-1', 'HHKB Professional Hybrid Type-S (Charcoal, Blank)', 'sale', 'keyboards', 215, NULL, 230, 275, 1, 'like-new', '["pickup","shipping"]', 'Lisbon', 'Príncipe Real Library Annex', 'maya', '2026-12-23T14:20:00Z', 2024, 'Light studio use (~8 months)',
   'Faint thumb shine on left side of the spacebar; otherwise spotless.',
   '["Original box & manual","Braided coiled USB-C cable","Factory rubber mat pad"]',
   'Bought new from PFU Europe; stabilizers gently lubed with Tribosys 3203.', NULL, NULL, NULL,
   '["https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1100&q=82","https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=1100&q=82"]',
   'Whisper-quiet Topre domes tuned for late-night writing rooms. Only moving it on because I settled on a split ergo layout for travel.',
   '[{"id":"qa-1","by":"Tomas Lind","text":"Does Bluetooth pair cleanly with Linux/Wayland without drop-outs?","time":"2h ago"},{"id":"qa-2","by":"Maya Lin","text":"Yes, tested daily on Fedora and macOS across four host slots.","time":"1h ago","isSeller":true}]'),

  ('mk-2', 'Ashes of Neon — DRM-Free Offline Edition', 'digital', 'software', 16, 25, 18, 25, 0, 'drm-free', '["digital"]', NULL, NULL, 'daniel', '2026-12-23T11:00:00Z', 2026, 'Instant offline download (2.4 GB)',
   'No cloud save daemon included — stores plain save files locally.',
   '["macOS, Linux & Windows offline installers","Original synth soundtrack (FLAC)","Digital artbook PDF"]',
   'Published directly by Kurogane Interactive · verified 45fps handheld.', NULL, 'Lifetime personal offline license · zero launcher', 'sha256:8f4e91c0...b2a7d1',
   '["https://images.unsplash.com/photo-1672872476232-da16b45c9001?auto=format&fit=crop&w=1100&q=82"]',
   'All-time low release week edition. Atmospheric tactical noir built for low-power displays and zero-telemetry local play.',
   '[{"id":"qa-3","by":"Claire Moreau","text":"Will future patch installers stay in my library without expiring?","time":"4h ago"}]'),

  ('mk-3', 'Fujifilm X100V Silver + Weather Filter Kit', 'sale', 'cameras', 1180, NULL, 1220, 1450, 1, 'like-new', '["pickup","shipping"]', 'Tokyo', 'Shinjuku East Exit Plaza', 'hana', '2026-12-22T20:10:00Z', 2023, 'Shutter count: 4,200',
   'Tiny pin-sized brassing mark next to the tripod socket.',
   '["Haoge square lens hood","B+W weather-sealing UV filter","2x NP-W126S batteries & rope strap"]',
   'Single owner from Map Camera Shinjuku; sensor & EVF clean.', NULL, NULL, NULL,
   '["https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1100&q=82","https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1100&q=82"]',
   'Kept in a padded sling for evening street photography. Selling simply to fund a medium-format darkroom enlarger.', '[]'),

  ('mk-4', 'BenQ PD2725U 27" 4K Matte Designer Monitor', 'sale', 'displays', 420, NULL, 450, 560, 0, 'like-new', '["pickup"]', 'Tbilisi', 'Fabrika Courtyard Table, Marjanishvili', 'nina', '2026-12-22T15:00:00Z', 2024, '1,180 panel hours · zero dead pixels',
   'Minor scuff on the underside of the cable cover flap.',
   '["Factory calibration sheet","Thunderbolt 3 cable (65W PD)","Hotkey Puck G2 & original stand"]',
   'Used exclusively for low-brightness color & daylight theme testing.', NULL, NULL, NULL,
   '["https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1100&q=82"]',
   'Crisp matte anti-glare coating that handles both warm espresso dark modes and sunlit Broadsheet paper themes effortlessly. Local pickup only so you can inspect the panel live.', '[]'),

  ('mk-5', 'Sony MDR-7506 Studio Monitor Headphones', 'sale', 'audio', 68, NULL, 65, 92, 0, 'good', '["pickup","shipping"]', 'London', 'Clerkenwell Green Bench, Farringdon', 'claire', '2026-12-22T09:40:00Z', 2021, 'Regular editing use (~2 yrs)',
   'Hairline paint wear on left gimbal screw; fresh earpads installed.',
   '["Yaxi velvet earpads (installed)","Original 1/4\" screw adapter","Soft travel pouch"]',
   'Classic foldable studio workhorse; coiled cable strain relief intact.', NULL, NULL, NULL,
   '["https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1100&q=82"]',
   'Reliable neutral monitoring pair with upgraded velvet pads for long listening sessions. Tested across both channels before listing.', '[]'),

  ('mk-6', 'OP-1 Original (Rev. 2) Portable Synth & Sampler', 'sale', 'audio', 690, NULL, 650, 820, 1, 'good', '["pickup","shipping"]', 'New York', 'DUMBO Reading Loft, Brooklyn', 'tomas', '2026-12-21T18:30:00Z', 2020, 'Desk-bound, battery holds 12h+',
   'Slight yellowing on the ochre encoder cap; OLED display has zero burn-in.',
   '["Analog Cases hard shell","Decksaver smoked cover","Original USB-mini charging cable"]',
   'Firmware 246 installed; all keys bounce evenly.',
   'Open to partial trade for a stereo tape delay or 27" matte display.', NULL, NULL,
   '["https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=1100&q=82"]',
   'Beloved four-track sketchpad that travelled nowhere outside my apartment. Includes protective hard case and cover so it ships safely.', '[]'),

  ('mk-7', 'Artemide Tolomeo Mini Desk Lamp (Aluminum)', 'sale', 'desk', 165, NULL, 185, 245, 0, 'good', '["pickup","shipping"]', 'Berlin', 'Kreuzberg Project Space, Kottbusser Tor', 'daniel', '2026-12-21T11:15:00Z', 2019, 'Home office lamp',
   'Short superficial scratch on the weighted base rim.',
   '["2700K warm high-CRI LED bulb","EU Type-C plug"]',
   'Original spring-balance aluminum arm; holds tension solidly.', NULL, NULL, NULL,
   '["https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1100&q=82"]',
   'Iconic balanced task lamp throwing calm indirect light across paper notes and mechanical keyboards.', '[]'),

  ('mk-8', 'Swiss Grid & Risograph Zine Lot (9 Small-Press Issues)', 'sale', 'print', 38, NULL, 40, 65, 0, 'mint', '["pickup","shipping"]', 'New York', 'DUMBO Reading Loft, Brooklyn', 'tomas', '2026-12-20T16:45:00Z', 2025, 'Read once, stored flat',
   'None — crisp corners, zero annotations.',
   '["9 numbered booklets (A5/B5)","Acid-free archival sleeve"]',
   'Collected at Brooklyn Art Book Fair & Tempo print swaps.', NULL, NULL, NULL,
   '["https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1100&q=82"]',
   'Nine independent essays and layout experiments covering editorial grids, variable optical sizing, and calm web systems.', '[]'),

  ('mk-9', 'Tempo Optical Type Specimen Pack (OTF + Source)', 'digital', 'software', 24, NULL, 24, 38, 0, 'drm-free', '["digital"]', NULL, NULL, 'hana', '2026-12-20T09:00:00Z', 2026, 'Direct download (42 MB)',
   'Cyrillic glyphs slated for v1.2 free update.',
   '["Variable serif & mono fonts","Figma & CSS tokens","Print specimen PDF"]',
   'Independent foundry release by Hana Sato.', NULL, 'Commercial indie license (up to 5 seats)', 'sha256:31a8f7c4...9d0e22',
   '["https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1100&q=82"]',
   'Optical-size reading specimens built specifically for dark espresso interfaces, crisp calendar numerals, and editorial blog layouts.', '[]'),

  ('mk-10', 'Winter Tape Loops Vol. 3 — 24-bit FLAC Stems', 'digital', 'software', 12, NULL, 10, 18, 0, 'drm-free', '["digital"]', NULL, NULL, 'nina', '2026-12-19T19:30:00Z', 2026, '48 lossless loops (680 MB)',
   'Includes gentle analog cassette hiss by design.',
   '["48 WAV/FLAC loops","Ableton & Octatrack slices","Liner notes"]',
   'Recorded live during December listening sessions in Tbilisi.', NULL, 'CC-BY-4.0 royalty-free for personal & indie projects', 'sha256:6b2c0d19...e4f81a',
   '["https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=1100&q=82"]',
   'Felted upright piano, rain on courtyard zinc, and warm cassette saturation ready for ambient sets, podcasts, or focus players.', '[]'),

  ('mk-11', 'Olympus OM-1n 35mm Film Body + 50mm f/1.8', 'trade', 'cameras', 0, NULL, NULL, NULL, 0, 'good', '["pickup","shipping"]', 'Lisbon', 'Príncipe Real Library Annex', 'maya', '2026-12-19T10:15:00Z', 1982, 'CLA & fresh light seals (2025)',
   'Light brassing on bottom plate; meter runs accurately on 1.35V adapter.',
   '["50mm f/1.8 Zuiko MC lens","MR-9 voltage adapter","Leather wrist strap"]',
   'Serviced by Oficina Analógica Lisbon last spring.',
   'Compact field recorder (Zoom H5 / Sony PCM) or small desktop synth.', NULL, NULL,
   '["https://images.unsplash.com/photo-1495121553079-4c61bcce1894?auto=format&fit=crop&w=1100&q=82"]',
   'Mechanical all-metal classic with a huge bright viewfinder. Looking for a fair straight swap rather than cash.', '[]'),

  ('mk-12', 'Spare Keycap Sets + USB-C Coiled Cable Box', 'free', 'keyboards', 0, NULL, NULL, NULL, 0, 'good', '["pickup"]', 'Tbilisi', 'Fabrika Courtyard Table, Marjanishvili', 'nina', '2026-12-18T14:00:00Z', 2025, 'Leftovers from studio keyboard builds',
   'Partial Cherry/MT3 sets — great for 60% boards or macro pads.',
   '["2 partial PBT keycap trays","1 matte beige USB-C cable","Wire puller"]',
   'Community pass-it-on shelf — free to anyone who will put them to use.', NULL, NULL, NULL,
   '["https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1100&q=82"]',
   'Cleaning out the workshop shelf before year-end. Happy to leave it at the Fabrika courtyard table during the next salon.', '[]'),

  ('iso-1', 'ISO: Matte 24"–27" 1440p/4K USB-C Display', 'iso', 'displays', 380, NULL, NULL, NULL, 0, 'good', '["pickup","shipping"]', 'Berlin', NULL, 'daniel', '2026-12-23T09:15:00Z', NULL, NULL,
   'Minor cosmetic casing scuffs totally fine — just zero dead pixels.',
   '["Power cable & stand preferred"]',
   'Buying for a home coding setup; can pick up around Kreuzberg.', NULL, NULL, NULL,
   '["https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1100&q=82"]',
   'Looking for an anti-glare monitor with single-cable USB-C power delivery (60W+). Flexible on brand — Dell UltraSharp, BenQ, or LG all welcome.', '[]'),

  ('iso-2', 'ISO: Sony PCM-D100 or Clean Stereo Field Recorder', 'iso', 'audio', 450, NULL, NULL, NULL, 0, 'good', '["pickup","shipping"]', 'Tbilisi', NULL, 'nina', '2026-12-22T12:40:00Z', NULL, NULL,
   'Missing windscreen okay; clean mic capsules essential.',
   '["Recorder + SD card preferred"]',
   'Cash or trade against tape packs & studio gear.',
   'Cash up to $450 or trade with BenQ PD2725U + difference.', NULL, NULL,
   '["https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=1100&q=82"]',
   'Recording courtyard acoustics and rainy tram rides for Winter Tape Loops Vol. 4.', '[]'),

  ('iso-3', 'ISO: Independent Web-Design & Type Zines (2020–2026)', 'iso', 'print', 45, NULL, NULL, NULL, 0, 'good', '["pickup","shipping"]', 'London', NULL, 'claire', '2026-12-21T08:10:00Z', NULL, NULL,
   'Marginalia or dog-eared pages genuinely welcome.',
   '["Single issues or small bundles"]',
   'Building a small shared reading shelf at the London meetup.', NULL, NULL, NULL,
   '["https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1100&q=82"]',
   'Hunting small-run print booklets about readable interfaces, sustainable web craft, and independent publishing.', '[]'),

  ('iso-4', 'ISO: Quiet Tactile Switch Tester or Project Keyboard', 'iso', 'keyboards', 45, NULL, NULL, NULL, 0, 'parts', '["pickup","shipping"]', 'Tokyo', NULL, 'hana', '2026-12-19T22:00:00Z', NULL, NULL,
   'Broken PCB or missing stabilizers totally fine for modding.',
   '["Case + plate minimum"]',
   'Weekend soldering practice & switch acoustics comparison.', NULL, NULL, NULL,
   '["https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=1100&q=82"]',
   'Looking for an inexpensive aluminum tray or switch tester to compare silent tactile switches.', '[]');

INSERT INTO marketplace_saved (listing_id) VALUES ('mk-1'), ('mk-3'), ('mk-8');
INSERT INTO marketplace_bag (listing_id, fulfillment) VALUES ('mk-2', 'digital');
