import { isSafeUrlFn, searchEnAnalyzer, userAccess } from '../app/db/setup.ts'
import { schema } from '../app/tables.ts'
import { getSystemDb } from './system-db.ts'

import { generateSchema, orm } from 'surqlize'

import path from 'node:path'

export async function applySchema(): Promise<void> {
  const db = await getSystemDb()

  // 1. Analyzer and stored function must exist before table indexes/assertions.
  await db.query(searchEnAnalyzer.define({ overwrite: true })).collect()
  await db.query(isSafeUrlFn.define({ overwrite: true })).collect()

  // 2. Define record-level access only when missing (preserves existing access state).
  const [info] = await db
    .query<[{ accesses?: Record<string, string> }]>('INFO FOR DB')
    .collect()
  if (!info?.accesses?.[userAccess.key]) {
    await db.query(userAccess.define({ overwrite: false })).collect()
  }

  // 3. Apply all tables, edges, fields, constraints, permissions, indexes, and events.
  const appOrm = orm(db, ...schema)
  const generated = generateSchema(appOrm, { mode: 'if-not-exists' })

  if (generated.skipped.length > 0) {
    const details = generated.skipped
      .map((item) => `${item.path}: ${item.reason}`)
      .join('; ')
    throw new Error(`Surqlize skipped schema definitions: ${details}`)
  }

  for (const stmt of generated.statements) {
    try {
      await db.query(stmt.sql).collect()
    } catch (cause) {
      const msg = cause instanceof Error ? cause.message : String(cause)
      throw new Error(`Failed to apply ${stmt.kind} ${stmt.name}: ${msg}`)
    }
  }
}

export async function isDatabaseSeeded(): Promise<boolean> {
  const db = await getSystemDb()
  try {
    const [rows] = await db
      .query<[{ count: number }[]]>(
        'SELECT count() AS count FROM user GROUP ALL'
      )
      .collect()
    return Number(rows?.[0]?.count ?? 0) > 0
  } catch {
    return false
  }
}

export async function runColocatedSeeds(): Promise<void> {
  // Ordered so shared users/tags/settings exist before feature graphs link to them.
  const seedModules = [
    '../app/views/Auth/seed.ts',
    '../app/views/Admin/seed.ts',
    '../app/views/Forum/seed.ts',
    '../app/views/Chat/seed.ts',
    '../app/views/Blog/seed.ts',
    '../app/views/Social/seed.ts',
    '../app/views/Events/seed.ts',
    '../app/views/Hangouts/seed.ts',
    '../app/views/Marketplace/seed.ts',
    '../app/views/Wiki/seed.ts'
  ]

  for (const relPath of seedModules) {
    const absPath = path.resolve(import.meta.dir, relPath)
    if (!(await Bun.file(absPath).exists())) {
      continue
    }
    const mod = (await import(absPath)) as { seed?: () => Promise<void> }
    if (typeof mod.seed === 'function') {
      await mod.seed()
    }
  }
}

async function ensureAdminConfig(): Promise<void> {
  const db = await getSystemDb()
  await db
    .query(`
      IF (SELECT VALUE id FROM ONLY admin_config:main) == NONE {
        UPSERT admin_config:main CONTENT {
          site_name: (SELECT VALUE value FROM ONLY admin_setting:site_name) ?? 'Hearth Community',
          site_tagline: (SELECT VALUE value FROM ONLY admin_setting:site_tagline) ?? '',
          site_description: (SELECT VALUE value FROM ONLY admin_setting:site_description) ?? '',
          support_email: (SELECT VALUE value FROM ONLY admin_setting:support_email) ?? '',
          default_timezone: (SELECT VALUE value FROM ONLY admin_setting:default_timezone) ?? 'UTC',
          maintenance_mode: (SELECT VALUE value FROM ONLY admin_setting:maintenance_mode) == 'true',
          maintenance_message: (SELECT VALUE value FROM ONLY admin_setting:maintenance_message) ?? '',
          allow_registration: (SELECT VALUE value FROM ONLY admin_setting:allow_registration) != 'false',
          require_invite_code: (SELECT VALUE value FROM ONLY admin_setting:require_invite_code) == 'true',
          default_role: (SELECT VALUE value FROM ONLY admin_setting:default_role) ?? 'Member',
          min_password_length: math::max([6, math::min([64, <int> ((SELECT VALUE value FROM ONLY admin_setting:min_password_length) ?? '8')])]),
          session_ttl_days: math::max([1, math::min([365, <int> ((SELECT VALUE value FROM ONLY admin_setting:session_ttl_days) ?? '30')])]),
          max_sessions_per_user: math::max([1, math::min([50, <int> ((SELECT VALUE value FROM ONLY admin_setting:max_sessions_per_user) ?? '5')])]),
          allow_custom_avatars: (SELECT VALUE value FROM ONLY admin_setting:allow_custom_avatars) != 'false',
          allow_profile_banners: (SELECT VALUE value FROM ONLY admin_setting:allow_profile_banners) != 'false',
          terms_url: (SELECT VALUE value FROM ONLY admin_setting:terms_url) ?? '',
          privacy_url: (SELECT VALUE value FROM ONLY admin_setting:privacy_url) ?? '',
          code_of_conduct_url: (SELECT VALUE value FROM ONLY admin_setting:code_of_conduct_url) ?? '',
          updated_at: time::now()
        };
      };
    `)
    .collect()
}

export async function bootstrapDatabase(): Promise<void> {
  await applySchema()
  const seeded = await isDatabaseSeeded()
  if (!seeded) {
    await runColocatedSeeds()
  }
  await ensureAdminConfig()
}
