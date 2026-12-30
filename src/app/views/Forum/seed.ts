import { executeSurql } from '#database'

export async function seed(): Promise<void> {
  const query = `
    UPSERT forum_board:general CONTENT { slug: 'general', name: 'General', description: 'Community announcements and open conversations.', sort_order: 1 };
    UPSERT forum_board:craft CONTENT { slug: 'craft', name: 'Craft & Build', description: 'Hardware, keyboards, printmaking, and workshops.', sort_order: 2 };
    UPSERT forum_board:audio CONTENT { slug: 'audio', name: 'Sound & Audio', description: 'Modular synths, field recordings, and listening rooms.', sort_order: 3 };

    UPSERT forum_thread:welcome_graph CONTENT {
      board: forum_board:general,
      author: user:elena,
      title: 'Welcome to the connected community graph',
      body: 'Every thread, blog essay, chat channel, event, and wiki page now shares one SurrealDB graph. Subscribe to anything and mention @marcus or @sara to try cross-feature notifications.',
      pinned: true,
      locked: false,
      views: 128,
      created_at: time::unix(time::now()) - 86400 * 7
    };
    RELATE user:elena->authored->forum_thread:welcome_graph;
    RELATE user:elena->subscribes->forum_thread:welcome_graph;
    RELATE user:marcus->subscribes->forum_thread:welcome_graph;
    RELATE user:sara->subscribes->forum_thread:welcome_graph;
    RELATE forum_thread:welcome_graph->tagged->tag:community;
    RELATE forum_thread:welcome_graph->mentions->user:marcus;
    RELATE forum_thread:welcome_graph->mentions->user:sara;
    RELATE user:marcus->reacted->forum_thread:welcome_graph SET emoji = '🔥';
    RELATE user:sara->reacted->forum_thread:welcome_graph SET emoji = '✨';

    UPSERT forum_reply:welcome_r1 CONTENT {
      thread: forum_thread:welcome_graph,
      author: user:marcus,
      body: 'Love how clean this is! I linked our keyboard workshop notes from the wiki directly to this thread.',
      created_at: time::unix(time::now()) - 86400 * 6
    };
    RELATE user:marcus->authored->forum_reply:welcome_r1;
    RELATE forum_reply:welcome_r1->replied_to->forum_thread:welcome_graph;

    UPSERT forum_reply:welcome_r2 CONTENT {
      thread: forum_thread:welcome_graph,
      author: user:sara,
      parent: forum_reply:welcome_r1,
      body: 'Seconding that — having shared tags across Forum, Blog, and Wiki makes browsing feel effortless.',
      created_at: time::unix(time::now()) - 86400 * 5
    };
    RELATE user:sara->authored->forum_reply:welcome_r2;
    RELATE forum_reply:welcome_r2->replied_to->forum_reply:welcome_r1;

    UPSERT forum_thread:split_keyboard CONTENT {
      board: forum_board:craft,
      author: user:marcus,
      title: 'Building a low-profile split keyboard for travel',
      body: 'Sharing my build log, switch choices, and tentative keymap for the upcoming Seattle meetup.',
      pinned: false,
      locked: false,
      views: 84,
      created_at: time::unix(time::now()) - 86400 * 4
    };
    RELATE user:marcus->authored->forum_thread:split_keyboard;
    RELATE user:marcus->subscribes->forum_thread:split_keyboard;
    RELATE user:devon->bookmarked->forum_thread:split_keyboard;
    RELATE forum_thread:split_keyboard->tagged->tag:hardware;
    RELATE forum_thread:split_keyboard->tagged->tag:design;

    UPSERT notification:n_welcome_marcus CONTENT {
      recipient: user:marcus,
      actor: user:elena,
      kind: 'mention',
      title: 'Elena Vance mentioned you in Welcome to the connected community graph',
      href: '/forum/thread/welcome_graph',
      read: false,
      created_at: time::unix(time::now()) - 86400 * 7
    };
  `
  const [, err] = await executeSurql(query, { asRoot: true })
  if (err) {
    throw new Error(`Forum seed failed: ${err.message}`)
  }
}
