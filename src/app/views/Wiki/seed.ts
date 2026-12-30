import { executeSurql } from '#database'

export async function seed(): Promise<void> {
  const query = `
    UPSERT wiki_page:home CONTENT {
      slug: 'home',
      title: 'Community Field Guide',
      body: 'Welcome to the shared wiki. Start with [[keyboard-notes]] or explore [[audio-basics]].',
      author: user:sara,
      rev: 1,
      updated_at: time::unix(time::now()) - 86400 * 4
    };
    UPSERT wiki_page:keyboard_notes CONTENT {
      slug: 'keyboard-notes',
      title: 'Keyboard Build Notes',
      body: 'Reference pinouts, switch lubricants, and firmware tips linked from the [[home]] guide.',
      author: user:marcus,
      rev: 1,
      updated_at: time::unix(time::now()) - 86400 * 3
    };
    UPSERT wiki_page:audio_basics CONTENT {
      slug: 'audio-basics',
      title: 'Field Recording Basics',
      body: 'Starter checklist for portable stereo rigs, windscreens, and quiet coastal sessions.',
      author: user:devon,
      rev: 1,
      updated_at: time::unix(time::now()) - 86400 * 2
    };

    RELATE user:sara->edited->wiki_page:home SET summary = 'Initial guide', rev = 1;
    RELATE user:marcus->edited->wiki_page:keyboard_notes SET summary = 'Added build notes', rev = 1;
    RELATE user:devon->edited->wiki_page:audio_basics SET summary = 'Added checklist', rev = 1;
    RELATE wiki_page:home->links_to->wiki_page:keyboard_notes SET label = 'Keyboard Notes';
    RELATE wiki_page:home->links_to->wiki_page:audio_basics SET label = 'Audio Basics';
    RELATE wiki_page:keyboard_notes->links_to->wiki_page:home SET label = 'Home';
    RELATE wiki_page:home->tagged->tag:community;
    RELATE wiki_page:keyboard_notes->tagged->tag:hardware;
    RELATE wiki_page:audio_basics->tagged->tag:audio;
  `
  const [, err] = await executeSurql(query, { asRoot: true })
  if (err) {
    throw new Error(`Wiki seed failed: ${err.message}`)
  }
}
