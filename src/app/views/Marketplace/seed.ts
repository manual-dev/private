import { executeSurql } from '#database'

export async function seed(): Promise<void> {
  const query = `
    UPSERT marketplace_listing:kb_kit CONTENT {
      seller: user:marcus,
      title: 'Low-Profile Split Keyboard PCB Kit',
      description: 'Spare rev2 PCB pair with hotswap sockets, unused.',
      price: 65,
      currency: 'USD',
      condition: 'New',
      category: 'Hardware',
      status: 'available',
      created_at: time::unix(time::now()) - 86400 * 3
    };
    RELATE marketplace_listing:kb_kit->tagged->tag:hardware;
    RELATE user:devon->bookmarked->marketplace_listing:kb_kit;
    RELATE user:sara->offered->marketplace_listing:kb_kit SET amount = 55, message = 'Would you trade for a set of risograph prints + $20?', status = 'pending';
  `
  const [, err] = await executeSurql(query, { asRoot: true })
  if (err) {
    throw new Error(`Marketplace seed failed: ${err.message}`)
  }
}
