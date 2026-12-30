import { getSystemDb } from '../../../framework/system-db.ts'

export async function seed(): Promise<void> {
  const db = await getSystemDb()
  await db
    .query(`
      UPSERT hangout_room:tape_lounge CONTENT {
        host: user:devon,
        name: 'Tape Lounge',
        vibe: 'Music',
        status: 'live',
        yt_id: 'jfKfPfyJRdk',
        nocookie: true,
        thumb: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=900&q=80',
        now_playing: 'Warm synth drones and quiet co-working',
        duration_sec: 3600,
        elapsed_sec: 420,
        started_at: time::now() - 420s,
        description: 'Warm synth drones and quiet co-working.',
        pinned: 'Drop a track link for the next hour queue.',
        intermission: false,
        intermission_note: 'Back shortly.',
        slow_mode: 0,
        emoji_only: false,
        viewers: ['devon', 'elena'],
        quiet_count: 1,
        topics: ['audio', 'ambient'],
        queue: [],
        moments: [],
        sort_order: 1,
        created_at: time::now() - 1d
      };

      UPSERT hangout_message:hm1 CONTENT {
        room: hangout_room:tape_lounge,
        author: user:devon,
        body: 'Welcome to the evening tape lounge! Settling in with a fresh reel.',
        spoiler: false,
        reply_to: NONE,
        is_system: false,
        sort_order: 1,
        created_at: time::now() - 10m
      };

      IF count(SELECT id FROM joined_room WHERE in = user:devon AND out = hangout_room:tape_lounge) == 0 { RELATE user:devon->joined_room->hangout_room:tape_lounge; };
      IF count(SELECT id FROM joined_room WHERE in = user:elena AND out = hangout_room:tape_lounge) == 0 { RELATE user:elena->joined_room->hangout_room:tape_lounge; };
      IF count(SELECT id FROM subscribes WHERE in = user:marcus AND out = hangout_room:tape_lounge) == 0 { RELATE user:marcus->subscribes->hangout_room:tape_lounge; };
    `)
    .collect()
}
