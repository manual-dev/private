import { getSystemDb } from '../../../framework/system-db.ts'

export async function seed(): Promise<void> {
  const db = await getSystemDb()
  await db
    .query(`
      UPSERT forum_board:general CONTENT { slug: 'general', name: 'General', description: 'Community announcements and open conversations.', sort_order: 1, created_at: time::now() - 30d };
      UPSERT forum_board:craft CONTENT { slug: 'craft', name: 'Craft & Build', description: 'Hardware, keyboards, printmaking, and workshops.', sort_order: 2, created_at: time::now() - 30d };
      UPSERT forum_board:audio CONTENT { slug: 'audio', name: 'Sound & Audio', description: 'Modular synths, field recordings, and listening rooms.', sort_order: 3, created_at: time::now() - 30d };

      UPSERT forum_thread:welcome_graph CONTENT {
        num: '#101',
        board: forum_board:general,
        author: user:elena,
        kind: 'discussion',
        title: 'Welcome to the connected community graph',
        body: 'Every thread, blog essay, chat channel, event, and wiki page now shares one SurrealDB graph. Subscribe to anything and mention @marcus or @sara to try cross-feature notifications.',
        preview: 'Every thread, blog essay, chat channel, event, and wiki page now shares one SurrealDB graph.',
        paragraphs: [
          'Every thread, blog essay, chat channel, event, and wiki page now shares one SurrealDB graph.',
          'Subscribe to anything and mention @marcus or @sara to try cross-feature notifications.'
        ],
        pinned: true,
        locked: false,
        solved: false,
        views: 128,
        votes: 4,
        reply_count: 0,
        read_min: 2,
        created_at: time::now() - 7d,
        updated_at: time::now() - 5d
      };

      IF count(SELECT id FROM forum_reply WHERE id = forum_reply:welcome_r1) == 0 {
        CREATE forum_reply:welcome_r1 CONTENT {
          thread: forum_thread:welcome_graph,
          author: user:marcus,
          body: 'Love how clean this is! I linked our keyboard workshop notes from the wiki directly to this thread.',
          paragraphs: ['Love how clean this is! I linked our keyboard workshop notes from the wiki directly to this thread.'],
          is_solution: false,
          votes: 2,
          sort_order: 1,
          created_at: time::now() - 6d
        };
      };

      IF count(SELECT id FROM forum_reply WHERE id = forum_reply:welcome_r2) == 0 {
        CREATE forum_reply:welcome_r2 CONTENT {
          thread: forum_thread:welcome_graph,
          author: user:sara,
          parent: forum_reply:welcome_r1,
          body: 'Seconding that — having shared tags across Forum, Blog, and Wiki makes browsing feel effortless.',
          paragraphs: ['Seconding that — having shared tags across Forum, Blog, and Wiki makes browsing feel effortless.'],
          is_solution: false,
          votes: 1,
          sort_order: 2,
          created_at: time::now() - 5d
        };
      };

      UPSERT forum_thread:split_keyboard CONTENT {
        num: '#102',
        board: forum_board:craft,
        author: user:marcus,
        kind: 'discussion',
        title: 'Building a low-profile split keyboard for travel',
        body: 'Sharing my build log, switch choices, and tentative keymap for the upcoming Seattle meetup.',
        preview: 'Sharing my build log, switch choices, and tentative keymap for the upcoming Seattle meetup.',
        paragraphs: [
          'Sharing my build log, switch choices, and tentative keymap for the upcoming Seattle meetup.'
        ],
        pinned: false,
        locked: false,
        solved: false,
        views: 84,
        votes: 3,
        reply_count: 0,
        read_min: 3,
        created_at: time::now() - 4d,
        updated_at: time::now() - 4d
      };

      UPSERT notification:n_welcome_marcus CONTENT {
        recipient: user:marcus,
        actor: user:elena,
        kind: 'mention',
        title: 'Elena Vance mentioned you in Welcome to the connected community graph',
        href: '/forum/welcome_graph',
        read: false,
        created_at: time::now() - 7d
      };

      -- Idempotent graph edges (no redundant authored edges)
      IF count(SELECT id FROM subscribes WHERE in = user:elena AND out = forum_thread:welcome_graph) == 0 { RELATE user:elena->subscribes->forum_thread:welcome_graph; };
      IF count(SELECT id FROM subscribes WHERE in = user:marcus AND out = forum_thread:welcome_graph) == 0 { RELATE user:marcus->subscribes->forum_thread:welcome_graph; };
      IF count(SELECT id FROM subscribes WHERE in = user:sara AND out = forum_thread:welcome_graph) == 0 { RELATE user:sara->subscribes->forum_thread:welcome_graph; };
      IF count(SELECT id FROM subscribes WHERE in = user:marcus AND out = forum_thread:split_keyboard) == 0 { RELATE user:marcus->subscribes->forum_thread:split_keyboard; };
      IF count(SELECT id FROM bookmarked WHERE in = user:devon AND out = forum_thread:split_keyboard) == 0 { RELATE user:devon->bookmarked->forum_thread:split_keyboard; };
      IF count(SELECT id FROM tagged WHERE in = forum_thread:welcome_graph AND out = tag:community) == 0 { RELATE forum_thread:welcome_graph->tagged->tag:community; };
      IF count(SELECT id FROM tagged WHERE in = forum_thread:split_keyboard AND out = tag:hardware) == 0 { RELATE forum_thread:split_keyboard->tagged->tag:hardware; };
      IF count(SELECT id FROM tagged WHERE in = forum_thread:split_keyboard AND out = tag:design) == 0 { RELATE forum_thread:split_keyboard->tagged->tag:design; };
      IF count(SELECT id FROM mentions WHERE in = forum_thread:welcome_graph AND out = user:marcus) == 0 { RELATE forum_thread:welcome_graph->mentions->user:marcus; };
      IF count(SELECT id FROM mentions WHERE in = forum_thread:welcome_graph AND out = user:sara) == 0 { RELATE forum_thread:welcome_graph->mentions->user:sara; };
      IF count(SELECT id FROM reacted WHERE in = user:marcus AND out = forum_thread:welcome_graph AND emoji = '🔥') == 0 { RELATE user:marcus->reacted->forum_thread:welcome_graph SET emoji = '🔥'; };
      IF count(SELECT id FROM reacted WHERE in = user:sara AND out = forum_thread:welcome_graph AND emoji = '✨') == 0 { RELATE user:sara->reacted->forum_thread:welcome_graph SET emoji = '✨'; };
      IF count(SELECT id FROM replied_to WHERE in = forum_reply:welcome_r1 AND out = forum_thread:welcome_graph) == 0 { RELATE forum_reply:welcome_r1->replied_to->forum_thread:welcome_graph; };
      IF count(SELECT id FROM replied_to WHERE in = forum_reply:welcome_r2 AND out = forum_reply:welcome_r1) == 0 { RELATE forum_reply:welcome_r2->replied_to->forum_reply:welcome_r1; };

      -- Sync exact reply_count in case of re-seed
      UPDATE forum_thread:welcome_graph SET reply_count = count(SELECT id FROM forum_reply WHERE thread = forum_thread:welcome_graph);
      UPDATE forum_thread:split_keyboard SET reply_count = count(SELECT id FROM forum_reply WHERE thread = forum_thread:split_keyboard);
    `)
    .collect()
}
