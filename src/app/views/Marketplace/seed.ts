import { getSystemDb } from '../../../framework/system-db.ts'

export async function seed(): Promise<void> {
  const db = await getSystemDb()
  await db
    .query(`
      UPSERT marketplace_listing:kb_kit CONTENT {
        seller: user:marcus,
        title: 'Low-Profile Split Keyboard PCB Kit',
        description: 'Spare rev2 PCB pair with hotswap sockets, unused.',
        mode: 'sale',
        category: 'keyboards',
        price_usd: 65,
        original_price_usd: 85,
        typical_low_usd: 60,
        typical_high_usd: 80,
        currency: 'USD',
        obo: true,
        condition: 'New',
        fulfillment: ['pickup', 'shipping'],
        city: 'Seattle',
        pickup_spot: 'Capitol Hill cafe',
        year: 2026,
        usage_note: 'Unbuilt spare kit',
        flaws: 'None — sealed anti-static bag.',
        included: ['Left & right PCBs', 'Hotswap sockets', 'Diodes'],
        provenance: 'Group buy extra',
        trade_for: 'Analog camera film or risograph prints',
        license: NONE,
        checksum: NONE,
        images: [],
        qa: [],
        status: 'available',
        posted_at: time::now() - 3d,
        created_at: time::now() - 3d
      };

      IF count(SELECT id FROM tagged WHERE in = marketplace_listing:kb_kit AND out = tag:hardware) == 0 { RELATE marketplace_listing:kb_kit->tagged->tag:hardware; };
      IF count(SELECT id FROM bookmarked WHERE in = user:devon AND out = marketplace_listing:kb_kit) == 0 { RELATE user:devon->bookmarked->marketplace_listing:kb_kit; };
      IF count(SELECT id FROM offered WHERE in = user:sara AND out = marketplace_listing:kb_kit) == 0 { RELATE user:sara->offered->marketplace_listing:kb_kit SET amount = 55, message = 'Would you trade for a set of risograph prints + $20?', status = 'pending'; };
    `)
    .collect()
}
