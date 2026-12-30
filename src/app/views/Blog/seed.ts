import { executeSurql } from '#database'

export async function seed(): Promise<void> {
  const query = `
    UPSERT blog_post:connected_spaces CONTENT {
      slug: 'connected-community-spaces',
      author: user:elena,
      title: 'Why Connected Community Spaces Feel Calmer',
      excerpt: 'Moving from isolated silos to a single shared graph lets discussions, essays, and events inform each other.',
      body: 'When a community shares one identity and one graph, subscribing to a thread or following a neighbor works identically everywhere — from long-form blog essays to late-night listening rooms.',
      status: 'published',
      featured: true,
      read_time: 4,
      created_at: time::unix(time::now()) - 86400 * 5
    };
    RELATE user:elena->authored->blog_post:connected_spaces;
    RELATE blog_post:connected_spaces->tagged->tag:design;
    RELATE blog_post:connected_spaces->tagged->tag:community;
    RELATE user:sara->bookmarked->blog_post:connected_spaces;
    RELATE user:marcus->reacted->blog_post:connected_spaces SET emoji = '❤️';

    UPSERT blog_post:field_recording_guide CONTENT {
      slug: 'coastal-field-recording-notes',
      author: user:devon,
      title: 'Notes on Quiet Coastal Field Recordings',
      excerpt: 'Microphones, wind protection, and patience for capturing ambient textures.',
      body: 'A short dispatch from recording early morning foghorns and tide pools with a portable stereo rig.',
      status: 'published',
      featured: false,
      read_time: 6,
      created_at: time::unix(time::now()) - 86400 * 2
    };
    RELATE user:devon->authored->blog_post:field_recording_guide;
    RELATE blog_post:field_recording_guide->tagged->tag:audio;
    RELATE blog_post:field_recording_guide->tagged->tag:field_notes;
  `
  const [, err] = await executeSurql(query, { asRoot: true })
  if (err) {
    throw new Error(`Blog seed failed: ${err.message}`)
  }
}
