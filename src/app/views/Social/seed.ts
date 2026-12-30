import { executeSurql } from '#database'

export async function seed(): Promise<void> {
  const query = `
    UPSERT social_post:sp1 CONTENT {
      author: user:sara,
      body: 'Just printed a fresh batch of botanical postcards for the Sunday swap! #field-notes',
      created_at: time::unix(time::now()) - 86400 * 1
    };
    RELATE user:sara->authored->social_post:sp1;
    RELATE social_post:sp1->tagged->tag:field_notes;
    RELATE user:elena->reacted->social_post:sp1 SET emoji = '🌿';
    RELATE user:marcus->bookmarked->social_post:sp1;

    UPSERT social_post:sp2 CONTENT {
      author: user:marcus,
      body: 'Replying to @sara — save one for me, I will bring spare keycaps to trade.',
      created_at: time::unix(time::now()) - 43200
    };
    RELATE user:marcus->authored->social_post:sp2;
    RELATE social_post:sp2->replied_to->social_post:sp1;
    RELATE social_post:sp2->mentions->user:sara;
  `
  const [, err] = await executeSurql(query, { asRoot: true })
  if (err) {
    throw new Error(`Social seed failed: ${err.message}`)
  }
}
