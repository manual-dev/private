#!/bin/sh
set -eu

exec "${BUN:-bun}" -e "import { runMigrations } from './src/framework/plugins/migrations.ts'; await runMigrations()"
