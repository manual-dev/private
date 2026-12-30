import { executeSurql } from '#database'

export async function seed(): Promise<void> {
  const query = `
    UPSERT chat_channel:general CONTENT { slug: 'general', name: 'general', topic: 'Everyday community chatter and quick links', kind: 'public', sort_order: 1 };
    UPSERT chat_channel:builds CONTENT { slug: 'builds', name: 'builds', topic: 'Work-in-progress photos and feedback', kind: 'public', sort_order: 2 };
    UPSERT chat_channel:listening CONTENT { slug: 'listening', name: 'listening', topic: 'What is playing right now', kind: 'public', sort_order: 3 };

    RELATE user:elena->member_of->chat_channel:general SET role = 'owner', last_read_at = time::unix(time::now());
    RELATE user:marcus->member_of->chat_channel:general SET role = 'member', last_read_at = time::unix(time::now());
    RELATE user:sara->member_of->chat_channel:general SET role = 'member', last_read_at = time::unix(time::now());
    RELATE user:devon->member_of->chat_channel:general SET role = 'member', last_read_at = time::unix(time::now());
    RELATE user:elena->subscribes->chat_channel:general;
    RELATE user:marcus->subscribes->chat_channel:builds;
    RELATE user:devon->subscribes->chat_channel:listening;

    UPSERT chat_message:m1 CONTENT {
      channel: chat_channel:general,
      author: user:elena,
      body: 'Good morning everyone! The weekend listening session is on the Events calendar.',
      created_at: time::unix(time::now()) - 7200
    };
    RELATE user:elena->authored->chat_message:m1;
    RELATE user:marcus->reacted->chat_message:m1 SET emoji = '☕';

    UPSERT chat_message:m2 CONTENT {
      channel: chat_channel:general,
      author: user:marcus,
      body: 'Count me in! Just finished wiring up my new travel board too.',
      created_at: time::unix(time::now()) - 3600
    };
    RELATE user:marcus->authored->chat_message:m2;
    RELATE chat_message:m2->replied_to->chat_message:m1;
  `
  const [, err] = await executeSurql(query, { asRoot: true })
  if (err) {
    throw new Error(`Chat seed failed: ${err.message}`)
  }
}
