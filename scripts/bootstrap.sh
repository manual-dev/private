#!/bin/sh
set -eu

exec "${BUN:-bun}" -e "import { bootstrapDatabase } from './src/framework/bootstrap.ts'; import { closeSystemDb } from './src/framework/system-db.ts'; try { await bootstrapDatabase() } finally { await closeSystemDb() }"
