import { getSystemDb } from '../../../framework/system-db.ts'

export async function seed(): Promise<void> {
  const db = await getSystemDb()
  await db
    .query(`
      UPSERT chat_channel:general CONTENT { slug: 'general', name: 'general', topic: 'Everyday community chatter and quick links', kind: 'channel', sort_order: 1, date_label: 'Today', live_huddle_count: 0, created_at: time::now() - 30d };
      UPSERT chat_channel:builds CONTENT { slug: 'builds', name: 'builds', topic: 'Work-in-progress photos and feedback', kind: 'channel', sort_order: 2, date_label: 'Today', live_huddle_count: 0, created_at: time::now() - 25d };
      UPSERT chat_channel:listening CONTENT { slug: 'listening', name: 'listening', topic: 'What is playing right now', kind: 'channel', sort_order: 3, date_label: 'Today', live_huddle_count: 1, created_at: time::now() - 20d };

      IF count(SELECT id FROM member_of WHERE in = user:elena AND out = chat_channel:general) == 0 { RELATE user:elena->member_of->chat_channel:general SET role = 'owner', last_read_at = time::now(); };
      IF count(SELECT id FROM member_of WHERE in = user:marcus AND out = chat_channel:general) == 0 { RELATE user:marcus->member_of->chat_channel:general SET role = 'member', last_read_at = time::now(); };
      IF count(SELECT id FROM member_of WHERE in = user:sara AND out = chat_channel:general) == 0 { RELATE user:sara->member_of->chat_channel:general SET role = 'member', last_read_at = time::now(); };
      IF count(SELECT id FROM member_of WHERE in = user:devon AND out = chat_channel:general) == 0 { RELATE user:devon->member_of->chat_channel:general SET role = 'member', last_read_at = time::now(); };
      IF count(SELECT id FROM subscribes WHERE in = user:elena AND out = chat_channel:general) == 0 { RELATE user:elena->subscribes->chat_channel:general; };
      IF count(SELECT id FROM subscribes WHERE in = user:marcus AND out = chat_channel:builds) == 0 { RELATE user:marcus->subscribes->chat_channel:builds; };
      IF count(SELECT id FROM subscribes WHERE in = user:devon AND out = chat_channel:listening) == 0 { RELATE user:devon->subscribes->chat_channel:listening; };

      UPSERT chat_message:m1 CONTENT {
        channel: chat_channel:general,
        author: user:elena,
        body: 'Good morning everyone! The weekend listening session is on the Events calendar.',
        kind: 'default',
        pinned: true,
        edited: false,
        media: [],
        mention_ids: [],
        sort_order: 1,
        created_at: time::now() - 2h
      };

      UPSERT chat_message:m2 CONTENT {
        channel: chat_channel:general,
        author: user:marcus,
        body: 'Count me in! Just finished wiring up my new travel board too.',
        kind: 'default',
        pinned: false,
        edited: false,
        media: [],
        mention_ids: [],
        sort_order: 2,
        created_at: time::now() - 1h
      };

      IF count(SELECT id FROM reacted WHERE in = user:marcus AND out = chat_message:m1 AND emoji = '☕') == 0 { RELATE user:marcus->reacted->chat_message:m1 SET emoji = '☕'; };
      IF count(SELECT id FROM replied_to WHERE in = chat_message:m2 AND out = chat_message:m1) == 0 { RELATE chat_message:m2->replied_to->chat_message:m1; };
    `)
    .collect()
}
