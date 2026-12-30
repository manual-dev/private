import { getSystemDb } from '../../../framework/system-db.ts'

export async function seed(): Promise<void> {
  const db = await getSystemDb()
  await db
    .query(`
      UPSERT event:listening_night CONTENT {
        host: user:devon,
        title: 'Sunday Ambient Listening Session',
        description: 'Bring a favorite field recording or tape loop and listen together in the main hangout room.',
        format: 'virtual',
        topic: 'audio',
        starts_at: time::now() + 3d,
        ends_at: time::now() + 3d + 2h,
        duration_min: 120,
        city: 'Austin',
        venue: 'Main Hangout Room',
        platform: 'Hangouts',
        lat: NONE,
        lng: NONE,
        capacity: 40,
        going_count: 0,
        price: 'Free',
        access: ['captions', 'replay'],
        image: '',
        run_of_show: [
          { offsetMin: 0, label: 'Doors & ambient warm-up' },
          { offsetMin: 15, label: 'Community tape loop showcase' },
          { offsetMin: 90, label: 'Open Q&A and gear notes' }
        ],
        qa: [],
        created_at: time::now() - 5d
      };

      IF count(SELECT id FROM attends WHERE in = user:devon AND out = event:listening_night) == 0 { RELATE user:devon->attends->event:listening_night SET status = 'host', plus_one = 0, show_card = true, note = '', reminder = true; };
      IF count(SELECT id FROM attends WHERE in = user:elena AND out = event:listening_night) == 0 { RELATE user:elena->attends->event:listening_night SET status = 'going', plus_one = 0, show_card = true, note = '', reminder = true; };
      IF count(SELECT id FROM attends WHERE in = user:marcus AND out = event:listening_night) == 0 { RELATE user:marcus->attends->event:listening_night SET status = 'going', plus_one = 0, show_card = true, note = '', reminder = true; };
      IF count(SELECT id FROM attends WHERE in = user:sara AND out = event:listening_night) == 0 { RELATE user:sara->attends->event:listening_night SET status = 'interested', plus_one = 0, show_card = true, note = '', reminder = false; };
      IF count(SELECT id FROM tagged WHERE in = event:listening_night AND out = tag:audio) == 0 { RELATE event:listening_night->tagged->tag:audio; };
      IF count(SELECT id FROM tagged WHERE in = event:listening_night AND out = tag:community) == 0 { RELATE event:listening_night->tagged->tag:community; };

      UPDATE event:listening_night SET going_count = count(SELECT id FROM attends WHERE out = event:listening_night AND status IN ['going', 'host']);
    `)
    .collect()
}
