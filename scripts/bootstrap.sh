#!/bin/sh
set -eu

exec "${BUN:-bun}" -e "import { bootstrapDatabase } from './src/framework/bootstrap.ts'; await bootstrapDatabase()"
