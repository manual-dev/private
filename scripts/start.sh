#!/bin/sh
set -eu

ROOT_DIR=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
cd "$ROOT_DIR"

BUN="${HOME}/.bun/bin/bun"
if [ ! -x "$BUN" ] || ! "$BUN" --version 2>/dev/null | grep -q '^1\.5\.'; then
  curl -fsSL https://bun.sh/install | bash -s "bun-v1.5.0"
fi
export BUN

case "${HOST:-127.0.0.1}" in
  ""|"0.0.0.0"|"::") export HOST="127.0.0.1" ;;
  *) export HOST="${HOST:-127.0.0.1}" ;;
esac
export PORT="${APP_PORT:-${DEFAULT_APP_PORT:-${PORT:-3000}}}"
export APP_PORT_INTERNAL="${APP_PORT_INTERNAL:-3001}"
export SURREAL_PORT="${SURREAL_PORT:-8004}"
export SURREAL_USER="${SURREAL_USER:-root}"
export SURREAL_PASS="${SURREAL_PASS:-root}"
export SURREAL_NS="${SURREAL_NS:-community}"
export SURREAL_DB="${SURREAL_DB:-main}"
export CENTRIFUGO_PORT="${CENTRIFUGO_PORT:-8001}"
export IMAGEPROXY_PORT="${IMAGEPROXY_PORT:-8002}"
export TUSD_PORT="${TUSD_PORT:-8003}"

export STATIC_DIR="${STATIC_DIR:-${ROOT_DIR}/dist/static}"
export PUBLIC_DIR="${PUBLIC_DIR:-${ROOT_DIR}/src/app/public}"
export UPLOADS_DIR="${UPLOADS_DIR:-${ROOT_DIR}/data/uploads}"
export SURREAL_DIR="${SURREAL_DIR:-${ROOT_DIR}/data/surreal}"

if [ "${NODE_ENV:-}" != "production" ]; then
  export SENSE_BENCH="${SENSE_BENCH:-1}"
fi

export SURREAL_URL="${SURREAL_URL:-http://${HOST}:${SURREAL_PORT}}"
export CENTRIFUGO_URL="${CENTRIFUGO_URL:-http://${HOST}:${CENTRIFUGO_PORT}}"
export TUSD_URL="${TUSD_URL:-http://${HOST}:${TUSD_PORT}}"
export APP_UPSTREAM="${HOST}:${APP_PORT_INTERNAL}"
export SURREAL_UPSTREAM="${HOST}:${SURREAL_PORT}"
export CENTRIFUGO_UPSTREAM="${HOST}:${CENTRIFUGO_PORT}"
export IMAGEPROXY_UPSTREAM="${HOST}:${IMAGEPROXY_PORT}"
export TUSD_UPSTREAM="${HOST}:${TUSD_PORT}"

mkdir -p "$ROOT_DIR/bin" "$SURREAL_DIR" "$UPLOADS_DIR/cache" "$UPLOADS_DIR/tusd"

ARCH=$(uname -m | sed 's/x86_64/amd64/;s/aarch64/arm64/')

if [ ! -x "$ROOT_DIR/bin/process-compose" ]; then
  curl -fsSL "https://github.com/F1bonacc1/process-compose/releases/download/v1.130.0/process-compose_linux_${ARCH}.tar.gz" | tar -xzf - -C "$ROOT_DIR/bin" process-compose
  chmod +x "$ROOT_DIR/bin/process-compose"
fi

if [ ! -x "$ROOT_DIR/bin/caddy" ]; then
  curl -fsSL "https://github.com/caddyserver/caddy/releases/download/v2.11.9/caddy_2.11.9_linux_${ARCH}.tar.gz" | tar -xzf - -C "$ROOT_DIR/bin" caddy
  chmod +x "$ROOT_DIR/bin/caddy"
fi

if [ ! -x "$ROOT_DIR/bin/surreal" ]; then
  curl -fsSL "https://github.com/surrealdb/surrealdb/releases/download/v4.0.2/surreal-v4.0.2.linux-${ARCH}.tgz" | tar -xzf - -C "$ROOT_DIR/bin" surreal
  chmod +x "$ROOT_DIR/bin/surreal"
fi

if [ ! -x "$ROOT_DIR/bin/centrifugo" ]; then
  curl -fsSL "https://github.com/centrifugal/centrifugo/releases/download/v6.10.6/centrifugo_6.10.6_linux_${ARCH}.tar.gz" | tar -xzf - -C "$ROOT_DIR/bin" centrifugo
  chmod +x "$ROOT_DIR/bin/centrifugo"
fi

if [ ! -x "$ROOT_DIR/bin/tusd" ]; then
  curl -fsSL "https://github.com/tus/tusd/releases/download/v2.10.4/tusd_linux_${ARCH}.tar.gz" | tar -xzf - -C "$ROOT_DIR/bin" --strip-components=1 "tusd_linux_${ARCH}/tusd"
  chmod +x "$ROOT_DIR/bin/tusd"
fi

if [ ! -x "$ROOT_DIR/bin/imageproxy" ]; then
  "$BUN" -e "import { ensureImageproxy } from './src/framework/imageproxy.ts'; await ensureImageproxy(process.cwd())"
fi

KEY_FILE="$ROOT_DIR/data/.centrifugo-api-key"
if [ -z "${CENTRIFUGO_API_KEY:-}" ]; then
  if [ ! -s "$KEY_FILE" ]; then
    "$BUN" --config=/dev/null -e "import { writeFileSync, chmodSync } from 'node:fs'; const b = new Uint8Array(32); crypto.getRandomValues(b); const k = Array.from(b, x => x.toString(16).padStart(2, '0')).join(''); writeFileSync('$KEY_FILE', k + '\n', { mode: 0o600 }); chmodSync('$KEY_FILE', 0o600);"
  fi
  CENTRIFUGO_API_KEY=$(tr -d '\r\n' < "$KEY_FILE")
fi
export CENTRIFUGO_API_KEY

CSP_HASH=$("$BUN" -e "import { buildClientAssets } from './src/framework/plugins/assets.ts'; const m = await buildClientAssets(); console.log(m['csp:client-script'] || '')")
if [ -n "$CSP_HASH" ]; then
  export CSP_HEADER_VALUE="frame-ancestors 'self'; script-src 'self' '${CSP_HASH}'"
else
  export CSP_HEADER_VALUE="frame-ancestors 'self'; script-src 'self'"
fi

if [ ! -f "$ROOT_DIR/node_modules/surqlize/lib/index.js" ]; then
  rm -rf "$ROOT_DIR/node_modules/surqlize" "$ROOT_DIR/vendor/surqlize/node_modules" "$ROOT_DIR/vendor/surqlize/bun.lock"
  "$BUN" install
fi

exec "$ROOT_DIR/bin/process-compose" up --no-server -t=false -f "$ROOT_DIR/process-compose.yaml"
