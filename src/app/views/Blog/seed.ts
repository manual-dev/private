import { getSystemDb } from '../../../framework/system-db.ts'

export async function seed(): Promise<void> {
  const db = await getSystemDb()
  await db
    .query(`
      UPSERT blog_series:field_notes CONTENT {
        title: 'Connected Spaces',
        description: 'Notes on calm, unified community software.',
        sort_order: 1,
        created_at: time::now() - 14d
      };

      UPSERT blog_post:connected_spaces CONTENT {
        slug: 'connected-community-spaces',
        author: user:elena,
        title: 'Why Connected Community Spaces Feel Calmer',
        excerpt: 'Moving from isolated silos to a single shared graph lets discussions, essays, and events inform each other.',
        body: 'When a community shares one identity and one graph, subscribing to a thread or following a neighbor works identically everywhere — from long-form blog essays to late-night listening rooms.',
        category: 'Design',
        status: 'published',
        featured: true,
        read_min: 4,
        series: blog_series:field_notes,
        series_part: 1,
        image: '',
        alt: '',
        tags: ['design', 'community'],
        blocks: [
          { type: 'p', text: 'When a community shares one identity and one graph, subscribing to a thread or following a neighbor works identically everywhere — from long-form blog essays to late-night listening rooms.' }
        ],
        likes: 12,
        comment_count: 0,
        published_at: time::now() - 5d,
        created_at: time::now() - 5d
      };

      UPSERT blog_post:field_recording_guide CONTENT {
        slug: 'coastal-field-recording-notes',
        author: user:devon,
        title: 'Notes on Quiet Coastal Field Recordings',
        excerpt: 'Microphones, wind protection, and patience for capturing ambient textures.',
        body: 'A short dispatch from recording early morning foghorns and tide pools with a portable stereo rig.',
        category: 'Engineering',
        status: 'published',
        featured: false,
        read_min: 6,
        series: NONE,
        series_part: NONE,
        image: '',
        alt: '',
        tags: ['audio', 'field-notes'],
        blocks: [
          { type: 'p', text: 'A short dispatch from recording early morning foghorns and tide pools with a portable stereo rig.' }
        ],
        likes: 7,
        comment_count: 0,
        published_at: time::now() - 2d,
        created_at: time::now() - 2d
      };

      IF count(SELECT id FROM tagged WHERE in = blog_post:connected_spaces AND out = tag:design) == 0 { RELATE blog_post:connected_spaces->tagged->tag:design; };
      IF count(SELECT id FROM tagged WHERE in = blog_post:connected_spaces AND out = tag:community) == 0 { RELATE blog_post:connected_spaces->tagged->tag:community; };
      IF count(SELECT id FROM bookmarked WHERE in = user:sara AND out = blog_post:connected_spaces) == 0 { RELATE user:sara->bookmarked->blog_post:connected_spaces; };
      IF count(SELECT id FROM reacted WHERE in = user:marcus AND out = blog_post:connected_spaces AND emoji = '❤️') == 0 { RELATE user:marcus->reacted->blog_post:connected_spaces SET emoji = '❤️'; };
      IF count(SELECT id FROM tagged WHERE in = blog_post:field_recording_guide AND out = tag:audio) == 0 { RELATE blog_post:field_recording_guide->tagged->tag:audio; };
      IF count(SELECT id FROM tagged WHERE in = blog_post:field_recording_guide AND out = tag:field_notes) == 0 { RELATE blog_post:field_recording_guide->tagged->tag:field_notes; };
    `)
    .collect()
}
