import { getSystemDb } from '../../../framework/system-db.ts'

export async function seed(): Promise<void> {
  const db = await getSystemDb()
  await db
    .query(`
      UPSERT user:elena CONTENT {
        email: 'elena@community.local',
        password_hash: crypto::argon2::generate('community123'),
        name: 'Elena Vance',
        handle: '@elena',
        role: 'Founder',
        avatar: 'https://api.dicebear.com/11.x/notionists/svg?seed=Elena&backgroundColor=d8c3ab',
        banner: '',
        bio: 'Building calm, connected spaces for makers, readers, and neighbors.',
        location: 'Portland, OR',
        city: 'Portland',
        tz: 'America/Los_Angeles',
        joined: 'Jan 2024',
        website: 'https://community.local',
        response_time: '< 1h',
        completed: 14,
        online: true,
        presence: 'Active',
        mood: 'Brewing pour-over',
        illustrated: true,
        show_in_directory: true,
        show_city: true,
        auto_veil_spoilers: true,
        read_receipts: true,
        notify_mentions: true,
        notify_events: true,
        notify_wiki: true,
        is_admin: true,
        status: 'active',
        token_version: 1,
        created_at: time::now() - 300d,
        last_seen_at: time::now()
      };

      UPSERT user:marcus CONTENT {
        email: 'marcus@community.local',
        password_hash: crypto::argon2::generate('community123'),
        name: 'Marcus Chen',
        handle: '@marcus',
        role: 'Moderator',
        avatar: 'https://api.dicebear.com/11.x/notionists/svg?seed=Marcus&backgroundColor=c7d2d9',
        banner: '',
        bio: 'Mechanical keyboards, analog film, and weekend cycling loops.',
        location: 'Seattle, WA',
        city: 'Seattle',
        tz: 'America/Los_Angeles',
        joined: 'Feb 2024',
        website: NONE,
        response_time: '< 2h',
        completed: 9,
        online: true,
        presence: 'Active',
        mood: 'Listening to ambient tape loops',
        illustrated: true,
        show_in_directory: true,
        show_city: true,
        auto_veil_spoilers: true,
        read_receipts: true,
        notify_mentions: true,
        notify_events: true,
        notify_wiki: true,
        is_admin: true,
        status: 'active',
        token_version: 1,
        created_at: time::now() - 240d,
        last_seen_at: time::now() - 5m
      };

      UPSERT user:sara CONTENT {
        email: 'sara@community.local',
        password_hash: crypto::argon2::generate('community123'),
        name: 'Sara Lindqvist',
        handle: '@sara',
        role: 'Member',
        avatar: 'https://api.dicebear.com/11.x/notionists/svg?seed=Sara&backgroundColor=d9cfc1',
        banner: '',
        bio: 'Printmaker, local flora archivist, and community wiki gardener.',
        location: 'Vancouver, BC',
        city: 'Vancouver',
        tz: 'America/Vancouver',
        joined: 'Mar 2024',
        website: NONE,
        response_time: '< 4h',
        completed: 6,
        online: true,
        presence: 'Active',
        mood: 'Cataloguing field notes',
        illustrated: true,
        show_in_directory: true,
        show_city: true,
        auto_veil_spoilers: true,
        read_receipts: true,
        notify_mentions: true,
        notify_events: true,
        notify_wiki: true,
        is_admin: false,
        status: 'active',
        token_version: 1,
        created_at: time::now() - 180d,
        last_seen_at: time::now() - 10m
      };

      UPSERT user:devon CONTENT {
        email: 'devon@community.local',
        password_hash: crypto::argon2::generate('community123'),
        name: 'Devon Brooks',
        handle: '@devon',
        role: 'Member',
        avatar: 'https://api.dicebear.com/11.x/notionists/svg?seed=Devon&backgroundColor=c9d6c5',
        banner: '',
        bio: 'Synthesizers, modular soundscapes, and late-night hangouts.',
        location: 'Austin, TX',
        city: 'Austin',
        tz: 'America/Chicago',
        joined: 'Apr 2024',
        website: NONE,
        response_time: 'Same day',
        completed: 4,
        online: false,
        presence: 'Away',
        mood: 'Patching Eurorack',
        illustrated: true,
        show_in_directory: true,
        show_city: true,
        auto_veil_spoilers: true,
        read_receipts: true,
        notify_mentions: true,
        notify_events: true,
        notify_wiki: true,
        is_admin: false,
        status: 'active',
        token_version: 1,
        created_at: time::now() - 120d,
        last_seen_at: time::now() - 2h
      };

      -- Shared community tags
      UPSERT tag:design CONTENT { slug: 'design', label: 'Design', color: '#c4835f', created_at: time::now() };
      UPSERT tag:hardware CONTENT { slug: 'hardware', label: 'Hardware', color: '#5f8fc4', created_at: time::now() };
      UPSERT tag:field_notes CONTENT { slug: 'field-notes', label: 'Field Notes', color: '#6ea378', created_at: time::now() };
      UPSERT tag:audio CONTENT { slug: 'audio', label: 'Audio', color: '#9c78c4', created_at: time::now() };
      UPSERT tag:community CONTENT { slug: 'community', label: 'Community', color: '#c4a85f', created_at: time::now() };

      -- Idempotent social graph edges
      IF count(SELECT id FROM follows WHERE in = user:elena AND out = user:marcus) == 0 { RELATE user:elena->follows->user:marcus SET created_at = time::now() - 200d; };
      IF count(SELECT id FROM follows WHERE in = user:elena AND out = user:sara) == 0 { RELATE user:elena->follows->user:sara SET created_at = time::now() - 150d; };
      IF count(SELECT id FROM follows WHERE in = user:marcus AND out = user:elena) == 0 { RELATE user:marcus->follows->user:elena SET created_at = time::now() - 190d; };
      IF count(SELECT id FROM follows WHERE in = user:marcus AND out = user:devon) == 0 { RELATE user:marcus->follows->user:devon SET created_at = time::now() - 100d; };
      IF count(SELECT id FROM follows WHERE in = user:sara AND out = user:elena) == 0 { RELATE user:sara->follows->user:elena SET created_at = time::now() - 140d; };
      IF count(SELECT id FROM follows WHERE in = user:sara AND out = user:marcus) == 0 { RELATE user:sara->follows->user:marcus SET created_at = time::now() - 130d; };
      IF count(SELECT id FROM follows WHERE in = user:devon AND out = user:elena) == 0 { RELATE user:devon->follows->user:elena SET created_at = time::now() - 90d; };
      IF count(SELECT id FROM follows WHERE in = user:devon AND out = user:sara) == 0 { RELATE user:devon->follows->user:sara SET created_at = time::now() - 80d; };
    `)
    .collect()
}
