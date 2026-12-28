CREATE TABLE events_members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  handle TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL,
  city TEXT NOT NULL,
  tz TEXT NOT NULL,
  bio TEXT NOT NULL,
  mutual INTEGER NOT NULL DEFAULT 0,
  avatar TEXT NOT NULL,
  illus INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE TABLE events_items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  format TEXT NOT NULL CHECK (format IN ('virtual', 'physical', 'hybrid')),
  topic TEXT NOT NULL,
  start_iso TEXT NOT NULL,
  duration_min INTEGER NOT NULL DEFAULT 60,
  host_id TEXT NOT NULL REFERENCES events_members(id),
  city TEXT,
  venue TEXT,
  address TEXT,
  transit TEXT,
  lat REAL,
  lng REAL,
  venue_tz TEXT,
  platform TEXT,
  stream_url TEXT,
  capacity INTEGER NOT NULL DEFAULT 0,
  going_count INTEGER NOT NULL DEFAULT 0,
  private_count INTEGER NOT NULL DEFAULT 0,
  listed_guests_json TEXT NOT NULL DEFAULT '[]',
  price TEXT NOT NULL DEFAULT 'Free',
  access_json TEXT NOT NULL DEFAULT '[]',
  image TEXT NOT NULL,
  desc TEXT NOT NULL,
  run_of_show_json TEXT NOT NULL DEFAULT '[]',
  qa_json TEXT NOT NULL DEFAULT '[]'
) STRICT;

CREATE INDEX idx_events_start ON events_items(start_iso ASC);

CREATE TABLE events_rsvps (
  event_id TEXT PRIMARY KEY REFERENCES events_items(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'going',
  plus_one INTEGER NOT NULL DEFAULT 0,
  show_card INTEGER NOT NULL DEFAULT 1,
  note TEXT NOT NULL DEFAULT '',
  reminder INTEGER NOT NULL DEFAULT 1
) STRICT;

CREATE TABLE events_saved (
  event_id TEXT PRIMARY KEY REFERENCES events_items(id) ON DELETE CASCADE
) STRICT;

INSERT INTO events_members (id, name, handle, role, city, tz, bio, mutual, avatar, illus) VALUES
  ('maya', 'Maya Lin', '@mayalin', 'Design Lead', 'Lisbon', 'Europe/Lisbon',
   'Working on low-fatigue reading interfaces and calm color systems.', 6,
   'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160', 0),
  ('daniel', 'Daniel Okafor', '@dokafor', 'Staff Engineer', 'Berlin', 'Europe/Berlin',
   'Browser layout performance, local-first sync, and crisp tooling.', 4,
   'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160', 0),
  ('hana', 'Hana Sato', '@hsato', 'Color & Motion', 'Tokyo', 'Asia/Tokyo',
   'Variable typography, optical balance, and night photography.', 5,
   'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab', 1),
  ('claire', 'Claire Moreau', '@cmoreau', 'Systems', 'London', 'Europe/London',
   'Print architecture, accessibility audits, and quiet coffee walks.', 3,
   'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160', 0),
  ('tomas', 'Tomas Lind', '@tlind', 'Frontend', 'New York', 'America/New_York',
   'Independent zines, CSS grid geometry, and camera gear.', 2,
   'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e', 1),
  ('nina', 'Nina Alvarez', '@nalvarez', 'Editor', 'Tbilisi', 'Asia/Tbilisi',
   'Curating Tempo community gatherings and listening rooms.', 9,
   'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200', 0);

INSERT INTO events_items (
  id, title, format, topic, start_iso, duration_min, host_id,
  city, venue, address, transit, lat, lng, venue_tz, platform, stream_url,
  capacity, going_count, private_count, listed_guests_json, price, access_json,
  image, desc, run_of_show_json, qa_json
) VALUES
  ('ev-1', 'Quiet UI Salon: Dark Surfaces & Night Reading', 'hybrid', 'design', '2026-12-20T14:00:00Z', 120, 'maya',
   'Tbilisi', 'Fabrika Courtyard Hall', 'E. Ninoshvili St 8, Tbilisi 0102', '5 min walk from Marjanishvili Metro', 41.7097, 44.8037, 'Asia/Tbilisi',
   'Tempo Live Room', 'https://meet.tempo.local/quiet-ui-salon',
   60, 48, 11, '["maya","daniel","claire"]', 'Free', '["step-free","captions","quiet-corner"]',
   'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=1200&q=82',
   'An unhurried evening comparing low-fatigue reading themes on OLED laptops and matte displays. In-person tea table in Tbilisi plus a live captioned stream.',
   '[{"offsetMin":0,"label":"Doors, tea, and table setup"},{"offsetMin":25,"label":"Opening talk: retiring noisy chrome"},{"offsetMin":70,"label":"Side-by-side display lab & Q&A"}]',
   '[{"id":"q1","by":"Daniel Okafor","text":"Will we compare OLED black vs espresso at 30% brightness?","votes":9,"anon":false,"createdAt":"2026-12-18T11:20:00Z"},{"id":"q2","by":"Anonymous attendee","text":"Is step-free ramp access via the courtyard entrance?","votes":5,"anon":true,"createdAt":"2026-12-19T08:45:00Z"}]'),

  ('ev-2', 'Live Office Hours: 120Hz Compositor Debugging', 'virtual', 'engineering', '2026-12-20T15:30:00Z', 60, 'daniel',
   NULL, NULL, NULL, NULL, NULL, NULL, NULL,
   'Tempo Live Room', 'https://meet.tempo.local/compositor-hours',
   40, 27, 6, '["daniel","tomas"]', 'Free', '["captions"]',
   'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=1200&q=82',
   'Drop in with Chrome DevTools traces or stubborn CSS layout animations. Screen sharing is optional and audio-only participants are always welcome.',
   '[{"offsetMin":0,"label":"Collect traces from chat"},{"offsetMin":10,"label":"Live profiling & transform fixes"}]',
   '[{"id":"q1","by":"Tomas Lind","text":"Can we look at grid-template-columns animation alternatives?","votes":7,"anon":false,"createdAt":"2026-12-19T14:15:00Z"}]'),

  ('ev-3', 'Morning Coffee & Sketchwalk', 'physical', 'craft', '2026-12-21T09:00:00Z', 120, 'claire',
   'London', 'Clerkenwell Green Bench', 'Clerkenwell Green, London EC1R 0EB', 'Farringdon Station (Elizabeth Line)', 51.5228, -0.1045, 'Europe/London',
   NULL, NULL, 22, 16, 4, '["claire","maya"]', 'Free', '["step-free","quiet-corner"]',
   'https://images.unsplash.com/photo-1453928582365-b6ad33cbcf64?auto=format&fit=crop&w=1200&q=82',
   'Bring a pocket notebook, pen, or film camera for a slow two-hour loop sketching winter shadows and signage around Clerkenwell.',
   '[{"offsetMin":0,"label":"Meet by the fountain with coffee"},{"offsetMin":15,"label":"Slow loop through St John Street"},{"offsetMin":100,"label":"Optional table flip-through"}]',
   '[]'),

  ('ev-4', 'Typography Critique & Variable Fonts Workshop', 'virtual', 'typography', '2026-12-22T17:00:00Z', 90, 'hana',
   NULL, NULL, NULL, NULL, NULL, NULL, NULL,
   'Jitsi Meet', 'https://meet.tempo.local/variable-type',
   30, 30, 9, '["hana","maya","claire"]', 'Free', '["captions"]',
   'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=82',
   'Hands-on optical sizing critique focusing on serif prose, tabular numerals for calendars, and crisp small-label contrast.',
   '[{"offsetMin":0,"label":"Intro to optical size axes"},{"offsetMin":30,"label":"Live critiques of reader screens"}]',
   '[{"id":"q1","by":"Anonymous attendee","text":"Will notes be shared for anyone stuck on the waitlist?","votes":14,"anon":true,"createdAt":"2026-12-19T18:00:00Z"}]'),

  ('ev-5', 'Winter Light Architecture Walk', 'physical', 'architecture', '2026-12-22T10:00:00Z', 120, 'claire',
   'Tbilisi', 'Sololaki Corner Terrace', 'Lado Asatiani St 24, Tbilisi', '10 min walk from Freedom Square', 41.6897, 44.8005, 'Asia/Tbilisi',
   NULL, NULL, 20, 14, 3, '["claire","nina"]', 'Free', '["quiet-corner"]',
   'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=82',
   'Afternoon study of carved timber balconies, limestone facades, and low December sunlight across Old Tbilisi courtyards.',
   '[{"offsetMin":0,"label":"Gather & hand out route cards"},{"offsetMin":90,"label":"Tea stop at Sololaki courtyard"}]',
   '[]'),

  ('ev-6', 'Year-End Print & Zine Swap', 'physical', 'community', '2026-12-23T22:00:00Z', 150, 'tomas',
   'New York', 'DUMBO Reading Loft', '55 Water St, Brooklyn, NY 11201', 'F Train to York Street', 40.7033, -73.9881, 'America/New_York',
   NULL, NULL, 45, 31, 7, '["tomas","daniel"]', 'Free', '["step-free","child-friendly"]',
   'https://images.unsplash.com/photo-1515169067868-5387ec356754?auto=format&fit=crop&w=1200&q=82',
   'Bring extra risograph prints, booklets, or favorite essays to trade. Long tables, warm cider, and zero name-tag networking pressure.',
   '[{"offsetMin":0,"label":"Lay out tables & browse"},{"offsetMin":60,"label":"Five-minute maker show & tell"}]',
   '[]'),

  ('ev-7', 'Ambient Listening Session: Winter Tape Loops', 'virtual', 'audio', '2026-12-25T19:00:00Z', 120, 'nina',
   NULL, NULL, NULL, NULL, NULL, NULL, NULL,
   'Tempo Audio Room', 'https://meet.tempo.local/winter-loops',
   0, 54, 19, '["nina","hana","maya"]', 'Free', '["captions","quiet-corner"]',
   'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=1200&q=82',
   'Cameras off, low-bitrate friendly live audio stream featuring gentle piano loops, field recordings, and quiet text chat.',
   '[{"offsetMin":0,"label":"Set 1 · Cassette rain & felted piano"},{"offsetMin":60,"label":"Set 2 · Open community picks"}]',
   '[]'),

  ('ev-8', 'Small Web Systems Meetup: Local-first Apps', 'hybrid', 'engineering', '2026-12-27T16:00:00Z', 150, 'daniel',
   'Berlin', 'Kreuzberg Project Space', 'Oranienstraße 45, 10969 Berlin', 'U8 Kottbusser Tor', 52.5015, 13.4184, 'Europe/Berlin',
   'Tempo Live Room', NULL, 80, 62, 15, '["daniel","tomas","claire"]', '€12 / Free online', '["step-free","captions"]',
   'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1200&q=82',
   'Two concise demos on offline sync engines and zero-telemetry user preferences, followed by an open hallway conversation.',
   '[{"offsetMin":0,"label":"Check-in & espresso"},{"offsetMin":30,"label":"Talk 1: Browser storage without tears"},{"offsetMin":80,"label":"Talk 2: Privacy-first community cards"}]',
   '[]'),

  ('ev-9', 'Color Contrast & Daylight Theme Clinic', 'virtual', 'design', '2026-12-29T13:00:00Z', 75, 'hana',
   NULL, NULL, NULL, NULL, NULL, NULL, NULL,
   'Tempo Live Room', 'https://meet.tempo.local/daylight-clinic',
   45, 29, 8, '["hana","nina"]', 'Free', '["captions"]',
   'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=82',
   'Testing warm paper themes like Vellum and Matcha directly outdoors on laptop displays so muted text never disappears in sunlight.',
   '[{"offsetMin":0,"label":"Quick luminance calibration"},{"offsetMin":20,"label":"Theme reviews & token tweaks"}]',
   '[]'),

  ('ev-10', 'Midnight Ramen & Photo Walk', 'physical', 'craft', '2026-12-30T11:00:00Z', 150, 'hana',
   'Tokyo', 'Shinjuku East Plaza', '3-38-1 Shinjuku, Tokyo 160-0022', 'JR Shinjuku East Exit', 35.6938, 139.7034, 'Asia/Tokyo',
   NULL, NULL, 16, 13, 5, '["hana","tomas"]', 'Free (pay own meal)', '["quiet-corner"]',
   'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=82',
   'Late-evening street color walk hunting neon reflections against wet asphalt, finishing at a small standing ramen counter.',
   '[{"offsetMin":0,"label":"Meet under the East Exit awning"},{"offsetMin":95,"label":"Ramen stop & card reviews"}]',
   '[]'),

  ('ev-11', '2027 Tempo Community Roadmap Townhall', 'hybrid', 'community', '2027-01-02T15:00:00Z', 120, 'maya',
   'Lisbon', 'Príncipe Real Library Annex', 'Praça do Príncipe Real 14, Lisbon', 'Metro Rato (Yellow Line)', 38.7161, -9.1489, 'Europe/Lisbon',
   'Tempo Live Room', NULL, 150, 94, 28, '["maya","nina","daniel","claire"]', 'Free', '["step-free","captions","quiet-corner","child-friendly"]',
   'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=82',
   'Open planning conversation across forum, chat, blog, and events. Anonymous questions accepted ahead of time with live written summary.',
   '[{"offsetMin":0,"label":"2026 recap & lessons learned"},{"offsetMin":35,"label":"Privacy model: compact cards vs profiles"},{"offsetMin":75,"label":"Open Q&A and next milestones"}]',
   '[{"id":"q1","by":"Anonymous attendee","text":"Can we make member directory opt-out the permanent default?","votes":21,"anon":true,"createdAt":"2026-12-17T09:10:00Z"}]'),

  ('ev-12', 'Post-mortem: Retiring Static Noise Overlays', 'virtual', 'design', '2026-12-14T16:00:00Z', 60, 'maya',
   NULL, NULL, NULL, NULL, NULL, NULL, NULL,
   'Tempo Live Room', 'https://meet.tempo.local/noise-postmortem',
   60, 41, 12, '["maya","hana"]', 'Free', '["captions"]',
   'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=82',
   'Past session reviewing why removing SVG film grain textures immediately improved text crispness and battery life across every theme.',
   '[{"offsetMin":0,"label":"Before/after readability tests"},{"offsetMin":35,"label":"GPU layer notes & Q&A"}]',
   '[]');

INSERT INTO events_rsvps (event_id, status, plus_one, show_card, note, reminder) VALUES
  ('ev-1', 'going', 0, 1, 'Bringing a matte monitor to compare Espresso & Broadsheet.', 1),
  ('ev-2', 'going', 0, 0, 'Joining audio-only for the grid-template trace review.', 1);

INSERT INTO events_saved (event_id) VALUES ('ev-4'), ('ev-7'), ('ev-11');
