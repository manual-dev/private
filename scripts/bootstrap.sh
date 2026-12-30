#!/bin/sh
set -eu

exec "${BUN:-bun}" -e "import { bootstrapDatabase } from './src/framework/bootstrap.ts'; import { closeSurreal } from './src/framework/database.ts'; try { await bootstrapDatabase() } finally { await closeSurreal() }"
