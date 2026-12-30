import { getSystemDb } from '../../../framework/system-db.ts'

export async function seed(): Promise<void> {
  const db = await getSystemDb()
  await db
    .query(`
      UPSERT social_topic:field_notes CONTENT { tag: 'field-notes', category: 'Craft', posts: 12, trend: 90 };
      UPSERT social_topic:keyboards CONTENT { tag: 'keyboards', category: 'Hardware', posts: 8, trend: 75 };
      UPSERT social_topic:audio CONTENT { tag: 'audio', category: 'Sound', posts: 6, trend: 60 };

      UPSERT social_post:sp1 CONTENT {
        author: user:sara,
        body: 'Just printed a fresh batch of botanical postcards for the Sunday swap! #field-notes',
        is_arrival: false,
        pinned: true,
        reposted_by: NONE,
        likes: 6,
        reposts: 1,
        reply_count: 0,
        sort_order: 1,
        created_at: time::now() - 1d
      };

      UPSERT social_post:sp2 CONTENT {
        author: user:marcus,
        body: 'Replying to @sara — save one for me, I will bring spare keycaps to trade.',
        is_arrival: false,
        pinned: false,
        reposted_by: NONE,
        likes: 3,
        reposts: 0,
        reply_count: 0,
        sort_order: 2,
        created_at: time::now() - 12h
      };

      IF count(SELECT id FROM social_reply WHERE id = social_reply:sr1) == 0 {
        CREATE social_reply:sr1 CONTENT {
          post: social_post:sp1,
          author: user:elena,
          body: 'Saving a spot on the studio table for these!',
          sort_order: 1,
          created_at: time::now() - 18h
        };
      };

      IF count(SELECT id FROM tagged WHERE in = social_post:sp1 AND out = tag:field_notes) == 0 { RELATE social_post:sp1->tagged->tag:field_notes; };
      IF count(SELECT id FROM reacted WHERE in = user:elena AND out = social_post:sp1 AND emoji = '🌿') == 0 { RELATE user:elena->reacted->social_post:sp1 SET emoji = '🌿'; };
      IF count(SELECT id FROM bookmarked WHERE in = user:marcus AND out = social_post:sp1) == 0 { RELATE user:marcus->bookmarked->social_post:sp1; };
      IF count(SELECT id FROM replied_to WHERE in = social_post:sp2 AND out = social_post:sp1) == 0 { RELATE social_post:sp2->replied_to->social_post:sp1; };
      IF count(SELECT id FROM mentions WHERE in = social_post:sp2 AND out = user:sara) == 0 { RELATE social_post:sp2->mentions->user:sara; };

      UPDATE social_post:sp1 SET reply_count = count(SELECT id FROM social_reply WHERE post = social_post:sp1);
    `)
    .collect()
}
