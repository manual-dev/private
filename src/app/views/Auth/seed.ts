import { executeSurql } from '#database'

export async function seed(): Promise<void> {
  const query = `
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
      created_at: time::unix(time::now()) - 86400 * 300,
      last_seen_at: time::unix(time::now())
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
      created_at: time::unix(time::now()) - 86400 * 240,
      last_seen_at: time::unix(time::now()) - 300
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
      created_at: time::unix(time::now()) - 86400 * 180,
      last_seen_at: time::unix(time::now()) - 600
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
      created_at: time::unix(time::now()) - 86400 * 120,
      last_seen_at: time::unix(time::now()) - 7200
    };

    -- Shared community social graph edges
    RELATE user:elena->follows->user:marcus SET created_at = time::unix(time::now()) - 86400 * 200;
    RELATE user:elena->follows->user:sara SET created_at = time::unix(time::now()) - 86400 * 150;
    RELATE user:marcus->follows->user:elena SET created_at = time::unix(time::now()) - 86400 * 190;
    RELATE user:marcus->follows->user:devon SET created_at = time::unix(time::now()) - 86400 * 100;
    RELATE user:sara->follows->user:elena SET created_at = time::unix(time::now()) - 86400 * 140;
    RELATE user:sara->follows->user:marcus SET created_at = time::unix(time::now()) - 86400 * 130;
    RELATE user:devon->follows->user:elena SET created_at = time::unix(time::now()) - 86400 * 90;
    RELATE user:devon->follows->user:sara SET created_at = time::unix(time::now()) - 86400 * 80;

    -- Shared community tags
    UPSERT tag:design CONTENT { slug: 'design', label: 'Design', color: '#c4835f' };
    UPSERT tag:hardware CONTENT { slug: 'hardware', label: 'Hardware', color: '#5f8fc4' };
    UPSERT tag:field_notes CONTENT { slug: 'field-notes', label: 'Field Notes', color: '#6ea378' };
    UPSERT tag:audio CONTENT { slug: 'audio', label: 'Audio', color: '#9c78c4' };
    UPSERT tag:community CONTENT { slug: 'community', label: 'Community', color: '#c4a85f' };
  `

  const [, err] = await executeSurql(query, { asRoot: true })
  if (err) {
    throw new Error(`Auth seed failed: ${err.message}`)
  }
}
