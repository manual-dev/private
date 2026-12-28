CREATE TABLE hangouts_members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  handle TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL,
  mood TEXT NOT NULL,
  bio TEXT NOT NULL,
  avatar TEXT NOT NULL,
  illus INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE TABLE hangouts_rooms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  vibe TEXT NOT NULL CHECK (vibe IN ('Live', 'Music', 'Cinema', 'Nature')),
  status TEXT NOT NULL CHECK (status IN ('live', 'replay')) DEFAULT 'live',
  host_id TEXT NOT NULL REFERENCES hangouts_members(id),
  yt_id TEXT NOT NULL,
  nocookie INTEGER NOT NULL DEFAULT 1,
  thumb TEXT NOT NULL,
  now_playing TEXT NOT NULL,
  duration_sec INTEGER NOT NULL DEFAULT 3600,
  elapsed_sec INTEGER NOT NULL DEFAULT 0,
  started_label TEXT NOT NULL,
  desc TEXT NOT NULL,
  pinned TEXT NOT NULL DEFAULT '',
  intermission INTEGER NOT NULL DEFAULT 0,
  intermission_note TEXT NOT NULL DEFAULT '',
  slow_mode INTEGER NOT NULL DEFAULT 0,
  emoji_only INTEGER NOT NULL DEFAULT 0,
  viewers_json TEXT NOT NULL DEFAULT '[]',
  quiet_count INTEGER NOT NULL DEFAULT 0,
  topics_json TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE INDEX idx_hangouts_rooms_vibe ON hangouts_rooms(vibe, sort_order ASC);

CREATE TABLE hangouts_queue (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES hangouts_rooms(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  yt_id TEXT NOT NULL,
  by_name TEXT NOT NULL,
  duration TEXT NOT NULL DEFAULT 'Live',
  thumb TEXT NOT NULL,
  votes INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE INDEX idx_hangouts_queue_room ON hangouts_queue(room_id, votes DESC);

CREATE TABLE hangouts_polls (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES hangouts_rooms(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  options_json TEXT NOT NULL DEFAULT '[]',
  created_at INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE INDEX idx_hangouts_polls_room ON hangouts_polls(room_id, created_at DESC);

CREATE TABLE hangouts_moments (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES hangouts_rooms(id) ON DELETE CASCADE,
  at_sec INTEGER NOT NULL DEFAULT 0,
  label TEXT NOT NULL,
  author_id TEXT NOT NULL REFERENCES hangouts_members(id),
  shared INTEGER NOT NULL DEFAULT 1
) STRICT;

CREATE INDEX idx_hangouts_moments_room ON hangouts_moments(room_id, at_sec ASC);

CREATE TABLE hangouts_messages (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES hangouts_rooms(id) ON DELETE CASCADE,
  author_id TEXT REFERENCES hangouts_members(id),
  time_label TEXT NOT NULL DEFAULT '',
  text TEXT NOT NULL,
  spoiler INTEGER NOT NULL DEFAULT 0,
  reply_to TEXT,
  reactions_json TEXT NOT NULL DEFAULT '{}',
  is_system INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0
) STRICT;

CREATE INDEX idx_hangouts_messages_room ON hangouts_messages(room_id, sort_order ASC);

CREATE TABLE hangouts_saved (
  room_id TEXT PRIMARY KEY REFERENCES hangouts_rooms(id) ON DELETE CASCADE
) STRICT;

INSERT INTO hangouts_members (id, name, handle, role, mood, bio, avatar, illus) VALUES
  ('maya', 'Maya Lin', '@mayalin', 'Design Lead', 'Deep work', 'Late-night lo-fi host, dark UI nerd, and afternoon oolong enthusiast.', 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160', 0),
  ('daniel', 'Daniel Okafor', '@dokafor', 'Maintainer', 'Watching', 'Space feeds, rendering pipelines, and clean browser tooling.', 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160', 0),
  ('hana', 'Hana Sato', '@hsato', 'Editorial', 'Listening', 'Hosting rainy Tokyo walks and indie animation evenings.', 'https://api.dicebear.com/11.x/lorelei/svg?seed=HanaSato&backgroundColor=d8c3ab', 1),
  ('claire', 'Claire Moreau', '@cmoreau', 'Steward', 'Tea break', 'Slow TV, architecture docs, and quiet background rooms.', 'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=160&h=160', 0),
  ('tomas', 'Tomas Lind', '@tlind', 'Themes', 'Listening', 'Synthwave streams, palette math, and cinema soundtracks.', 'https://api.dicebear.com/11.x/notionists/svg?seed=TomasLind&backgroundColor=c5b29e', 1),
  ('nina', 'Nina Alvarez', '@nalvarez', 'Editor', 'Listening', 'Curating shared screenings and calm late-night rooms.', 'https://images.pexels.com/photos/6832641/pexels-photo-6832641.jpeg?auto=compress&cs=tinysrgb&w=200', 0);

INSERT INTO hangouts_rooms (
  id, name, vibe, status, host_id, yt_id, nocookie, thumb, now_playing,
  duration_sec, elapsed_sec, started_label, desc, pinned, intermission,
  intermission_note, slow_mode, emoji_only, viewers_json, quiet_count, topics_json, sort_order
) VALUES
  ('rm-lofi', 'Late-Night Lo-Fi Study Theater', 'Music', 'live', 'maya', 'jfKfPfyJRdk', 1,
   'https://images.unsplash.com/photo-1752867494503-4d536bc665f1?auto=format&fit=crop&w=900&q=80',
   'Tape 04 · Warm Rhodes & Rain Loops', 3600, 1540, 'Started 25m ago',
   'Calm study desk companion running 24/7 instrumental beats. Drop in quietly, mark a favorite moment along the timeline, or keep chat light while everyone works.',
   'Welcome in! Keep spoilers blurred and vote in the poll before we flip vibes at the top of the hour.',
   0, 'Stretch break — next set starts in 5 minutes.', 0, 0,
   '["maya","claire","daniel","tomas"]', 14, '["study","instrumental","calm"]', 1),
  ('rm-iss', 'Earth From Orbit — NASA Watch', 'Nature', 'live', 'daniel', 'ouv1Un1F36A', 1,
   'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80',
   'Orbital Pass · Pacific Night Horizon', 2538, 940, 'Started 15m ago',
   'Official NASA 4K Ultra-HD reel from the International Space Station with calm telemetry-free viewing. Dim the lights for night-side aurora passes.',
   'Turn Lights Dim (L) on for the best night-side Earth contrast.',
   0, 'Waiting for next orbital pass signal lock.', 0, 0,
   '["daniel","maya","hana"]', 22, '["space","4k","orbital"]', 2),
  ('rm-tokyo', 'Tokyo Night Walks 4K', 'Live', 'live', 'hana', 'bBjLvtI_25I', 1,
   'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=900&q=80',
   'Shibuya Crossing → Omoide Yokocho', 3484, 1210, 'Started 20m ago',
   'Unedited 4K HDR evening walk with natural street audio — no narration, no music overlay. Built for winding down after a long build.',
   'Next route queued: Shimbashi past Green Tokyo Tower.',
   0, 'Switching routes to Tokyo Tower walk.', 10, 0,
   '["hana","tomas","claire"]', 9, '["tokyo","slow-tv","street"]', 3),
  ('rm-cinema', 'Short Film Club: Cosmos Laundromat', 'Cinema', 'replay', 'nina', 'fZDPckGn8Jk', 1,
   'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=900&q=80',
   'CC-BY Short Screening · First Cycle', 730, 285, 'Screening #14',
   'Creative Commons animated short by the Blender Institute, followed by a relaxed spoiler-veiled discussion about lighting, pacing, and sound design.',
   'Use the spoiler toggle when talking about the final act!',
   0, 'Discussion intermission — share your favorite frame.', 0, 0,
   '["nina","maya","claire","tomas"]', 6, '["cinema","cc-by","animation"]', 4),
  ('rm-synth', 'Midnight Synthwave Lounge', 'Music', 'live', 'tomas', 'MVPTGNGiI-4', 1,
   'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=900&q=80',
   'Side B · Analog Arpeggios', 3600, 2110, 'Started 35m ago',
   'Analog synths and steady late-night basslines. Pairs nicely with dim theater lighting and Vapor or Noir themes.',
   'Try Lights Dim (L) if you are coding late.',
   0, 'Flipping the cassette tape.', 0, 0,
   '["tomas","daniel"]', 11, '["synthwave","analog","night"]', 5),
  ('rm-sleep', 'Quiet Sleep & Rain Radio', 'Nature', 'live', 'claire', 'DWcJFNfaw9c', 1,
   'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80',
   'Ambient Rain · Low-Text Sanctuary', 3600, 680, 'Started 11m ago',
   'Soft ambient rain stream with emoji-only chat enabled so the room stays quiet, unhurried, and easy on the eyes.',
   'Peaceful emoji reactions only in this room.',
   0, 'Resting gently.', 0, 1,
   '["claire","maya"]', 19, '["rain","emoji-only","ambient"]', 6);

INSERT INTO hangouts_queue (id, room_id, title, yt_id, by_name, duration, thumb, votes, created_at) VALUES
  ('rm-lofi-q1', 'rm-lofi', 'Synthwave Radio — Analog Night Drive', 'MVPTGNGiI-4', 'Tomas Lind', 'Live', 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=480&q=70', 7, 1),
  ('rm-lofi-q2', 'rm-lofi', 'Sleep Beats — Deep Ambient Rain', 'DWcJFNfaw9c', 'Claire Moreau', 'Live', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=480&q=70', 5, 2),
  ('rm-lofi-q3', 'rm-lofi', 'Shibuya → Shinjuku 4K Night Walk', 'bBjLvtI_25I', 'Hana Sato', '58:04', 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=480&q=70', 4, 3),
  ('rm-iss-q1', 'rm-iss', 'ISS Live 24/7 Earth & Comms', 't8B3ACpcNfc', 'Daniel Okafor', 'Live', 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=480&q=70', 6, 1),
  ('rm-tokyo-q1', 'rm-tokyo', 'Tokyo Night Walk & Tokyo Tower', 'Lomi9pORVqk', 'Hana Sato', '46:12', 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=480&q=70', 9, 1);

INSERT INTO hangouts_polls (id, room_id, question, options_json, created_at) VALUES
  ('pl-1', 'rm-lofi', 'Switch vibes at the top of the hour?', '[{"label":"Stay on Lo-Fi Study","votes":11},{"label":"Swap to Synthwave Radio","votes":7},{"label":"Shinjuku 4K Night Walk","votes":4}]', 1),
  ('pl-c1', 'rm-cinema', 'Next Sunday screening?', '[{"label":"Spring (2019)","votes":8},{"label":"Tears of Steel","votes":5},{"label":"Sintel (Restored)","votes":6}]', 1);

INSERT INTO hangouts_moments (id, room_id, at_sec, label, author_id, shared) VALUES
  ('mo-1', 'rm-lofi', 492, 'Rain layer fades in under upright piano', 'maya', 1),
  ('mo-2', 'rm-lofi', 1185, 'Soft tape flip & muted brass chords', 'claire', 1),
  ('mo-3', 'rm-lofi', 1510, 'Quiet focus sprint — CSS polish pass', 'nina', 0),
  ('mo-iss-1', 'rm-iss', 320, 'Thin blue atmosphere rim over dusk', 'daniel', 1),
  ('mo-iss-2', 'rm-iss', 890, 'City light lattice approaching Japan', 'hana', 1),
  ('mo-tk-1', 'rm-tokyo', 640, 'Rain reflections down side alley', 'hana', 1),
  ('mo-c1', 'rm-cinema', 138, 'First wide shot of the island', 'nina', 1),
  ('mo-c2', 'rm-cinema', 412, 'Color palette shift in the laundry hall', 'maya', 1);

INSERT INTO hangouts_messages (id, room_id, author_id, time_label, text, spoiler, reply_to, reactions_json, is_system, sort_order) VALUES
  ('rm-lofi-m1', 'rm-lofi', 'maya', '07:42', 'Doors are open — glad to have a quiet crew here tonight.', 0, NULL, '{"☕":4,"❤️":3}', 0, 1),
  ('rm-lofi-m2', 'rm-lofi', 'maya', '07:43', 'Check 08:12 when the rain layer kicks in, best transition on this tape.', 0, NULL, '{"✨":2}', 0, 2),
  ('rm-lofi-m3', 'rm-lofi', 'daniel', '07:44', 'Working through storage schema cleanup while this loops in the background.', 0, NULL, '{"👏":2}', 0, 3),
  ('rm-lofi-m4', 'rm-lofi', 'claire', '07:48', 'Love how gentle the ambient glow feels behind the screen in Espresso.', 0, 'rm-lofi-m1', '{"✨":3}', 0, 4),
  ('rm-lofi-m5', 'rm-lofi', 'tomas', '07:53', 'Ending plot twist note from last night’s short: the sheep literally signs away the whole island.', 1, NULL, '{"😂":2}', 0, 5),
  ('rm-iss-m1', 'rm-iss', 'daniel', '07:31', 'Orbital sunrise looks unreal around 05:20.', 0, NULL, '{"🪐":5,"✨":4}', 0, 1),
  ('rm-iss-m2', 'rm-iss', 'hana', '07:39', 'Watching this on Lights Dim feels like sitting in an observatory.', 0, NULL, '{"🥹":3}', 0, 2),
  ('rm-tokyo-m1', 'rm-tokyo', 'hana', '07:18', 'The natural street ambiance in Omoide Yokocho is pure calm.', 0, NULL, '{"🌃":3}', 0, 1),
  ('rm-cinema-m1', 'rm-cinema', 'nina', '06:55', 'Welcome to Sunday short club. Twelve minutes long, pure craft.', 0, NULL, '{"🍿":6,"🎬":4}', 0, 1),
  ('rm-synth-m1', 'rm-synth', 'tomas', '07:10', 'Bassline sitting right in the pocket tonight.', 0, NULL, '{"🎧":4,"🔥":2}', 0, 1),
  ('rm-sleep-m1', 'rm-sleep', 'claire', '06:40', '🌙🍵✨', 0, NULL, '{"❤️":4}', 0, 1),
  ('rm-sleep-m2', 'rm-sleep', 'maya', '06:49', '🌧️🕯️🎧', 0, NULL, '{"🥹":3}', 0, 2);

INSERT INTO hangouts_saved (room_id) VALUES ('rm-lofi'), ('rm-iss');
