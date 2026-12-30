import { getSystemDb } from '../../../framework/system-db.ts'

export async function seed(): Promise<void> {
  const db = await getSystemDb()
  await db
    .query(`
      UPSERT wiki_page:home CONTENT {
        slug: 'home',
        title: 'Community Field Guide',
        folder: 'Start Here',
        author: user:sara,
        body: 'Welcome to the shared wiki. Start with [[keyboard-notes]] or explore [[audio-basics]].',
        status: 'verified',
        pinned: true,
        banner: '',
        is_custom: false,
        rev: 1,
        updated_at: time::now() - 4d,
        created_at: time::now() - 10d
      };

      UPSERT wiki_page:keyboard_notes CONTENT {
        slug: 'keyboard-notes',
        title: 'Keyboard Build Notes',
        folder: 'Craft',
        author: user:marcus,
        body: 'Reference pinouts, switch lubricants, and firmware tips linked from the [[home]] guide.',
        status: 'verified',
        pinned: false,
        banner: '',
        is_custom: false,
        rev: 1,
        updated_at: time::now() - 3d,
        created_at: time::now() - 8d
      };

      UPSERT wiki_page:audio_basics CONTENT {
        slug: 'audio-basics',
        title: 'Field Recording Basics',
        folder: 'Audio',
        author: user:devon,
        body: 'Starter checklist for portable stereo rigs, windscreens, and quiet coastal sessions.',
        status: 'stale',
        pinned: false,
        banner: '',
        is_custom: false,
        rev: 1,
        updated_at: time::now() - 2d,
        created_at: time::now() - 6d
      };

      UPSERT wiki_revision:home_r1 CONTENT {
        page: wiki_page:home,
        rev_id: 'r1',
        rev_order: 1,
        author: user:sara,
        note: 'Initial guide',
        body: 'Welcome to the shared wiki. Start with [[keyboard-notes]] or explore [[audio-basics]].',
        created_at: time::now() - 4d
      };
      UPSERT wiki_revision:kb_r1 CONTENT {
        page: wiki_page:keyboard_notes,
        rev_id: 'r1',
        rev_order: 1,
        author: user:marcus,
        note: 'Added build notes',
        body: 'Reference pinouts, switch lubricants, and firmware tips linked from the [[home]] guide.',
        created_at: time::now() - 3d
      };
      UPSERT wiki_revision:audio_r1 CONTENT {
        page: wiki_page:audio_basics,
        rev_id: 'r1',
        rev_order: 1,
        author: user:devon,
        note: 'Added checklist',
        body: 'Starter checklist for portable stereo rigs, windscreens, and quiet coastal sessions.',
        created_at: time::now() - 2d
      };

      IF count(SELECT id FROM edited WHERE in = user:sara AND out = wiki_page:home AND rev = 1) == 0 { RELATE user:sara->edited->wiki_page:home SET summary = 'Initial guide', rev = 1; };
      IF count(SELECT id FROM edited WHERE in = user:marcus AND out = wiki_page:keyboard_notes AND rev = 1) == 0 { RELATE user:marcus->edited->wiki_page:keyboard_notes SET summary = 'Added build notes', rev = 1; };
      IF count(SELECT id FROM edited WHERE in = user:devon AND out = wiki_page:audio_basics AND rev = 1) == 0 { RELATE user:devon->edited->wiki_page:audio_basics SET summary = 'Added checklist', rev = 1; };
      IF count(SELECT id FROM links_to WHERE in = wiki_page:home AND out = wiki_page:keyboard_notes) == 0 { RELATE wiki_page:home->links_to->wiki_page:keyboard_notes SET label = 'Keyboard Notes'; };
      IF count(SELECT id FROM links_to WHERE in = wiki_page:home AND out = wiki_page:audio_basics) == 0 { RELATE wiki_page:home->links_to->wiki_page:audio_basics SET label = 'Audio Basics'; };
      IF count(SELECT id FROM links_to WHERE in = wiki_page:keyboard_notes AND out = wiki_page:home) == 0 { RELATE wiki_page:keyboard_notes->links_to->wiki_page:home SET label = 'Home'; };
      IF count(SELECT id FROM tagged WHERE in = wiki_page:home AND out = tag:community) == 0 { RELATE wiki_page:home->tagged->tag:community; };
      IF count(SELECT id FROM tagged WHERE in = wiki_page:keyboard_notes AND out = tag:hardware) == 0 { RELATE wiki_page:keyboard_notes->tagged->tag:hardware; };
      IF count(SELECT id FROM tagged WHERE in = wiki_page:audio_basics AND out = tag:audio) == 0 { RELATE wiki_page:audio_basics->tagged->tag:audio; };
    `)
    .collect()
}
