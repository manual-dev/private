import { chmodSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'

const VERSION = '2.11.9'
const CHECKSUMS: Record<string, string> = {
  x64: '0e85544340290a16ce4bfb76fe7d65e9de1bf3a6e67f5ccfff30b30d27ea4c73e078077b7bf3e58ae60b6b12e44327705287059c775bca5782e8ee85ea7edd75',
  arm64:
    '9e5e76d7888542924de2c25353ae87c5f77e2a22c5b1198633cae13688922282e05383d142599205c88d8d80eee5e967d291214d7abce4835329a191b20dd6e0'
}

export async function ensureCaddy(rootDir: string): Promise<string> {
  const binDir = resolve(rootDir, 'bin')
  const binary = resolve(binDir, 'caddy')

  if (existsSync(binary)) {
    return binary
  }

  const expected = CHECKSUMS[process.arch]

  if (!expected) {
    throw new Error(`Unsupported Linux architecture: ${process.arch}`)
  }

  const arch = process.arch === 'arm64' ? 'arm64' : 'amd64'
  const archive = `caddy_${VERSION}_linux_${arch}.tar.gz`
  const url = `https://github.com/caddyserver/caddy/releases/download/v${VERSION}/${archive}`
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(
      `Failed to download Caddy (${response.status}): ${url}`
    )
  }

  const bytes = new Uint8Array(await response.arrayBuffer())
  const actual = new Bun.CryptoHasher('sha512')
    .update(bytes)
    .digest('hex')

  if (actual !== expected) {
    throw new Error(`Caddy checksum mismatch for ${archive}`)
  }

  mkdirSync(binDir, { recursive: true })
  const tarPath = resolve(binDir, archive)

  try {
    await Bun.write(tarPath, bytes)
    const result = Bun.spawnSync([
      'tar',
      '-xzf',
      tarPath,
      '-C',
      binDir,
      'caddy'
    ])

    if (!result.success) {
      throw new Error('Failed to extract Caddy binary')
    }

    chmodSync(binary, 0o755)
  } finally {
    rmSync(tarPath, { force: true })
  }

  return binary
}

export interface CaddyConfig {
  port: number
  upstream: string
  staticDir: string
  publicDir: string
  uploadsDir: string
  csp: string
}

export function buildCaddyfile(config: CaddyConfig): string {
  const staticDir = JSON.stringify(config.staticDir)
  const publicDir = JSON.stringify(config.publicDir)
  const uploadsDir = JSON.stringify(config.uploadsDir)
  const uploadsCacheDir = JSON.stringify(`${config.uploadsDir}/cache`)
  const csp = JSON.stringify(config.csp)

  return `{
	admin off
	persist_config off
	auto_https off
	servers {
		protocols h1
	}
}

:${config.port} {
	encode zstd gzip

	header ?Content-Security-Policy ${csp}
	header ?X-Content-Type-Options "nosniff"

	handle_path /static/* {
		root * ${staticDir}
		@hashed path_regexp (^|/)(chunks/[a-z0-9]{8,}|[^/]+-[a-z0-9]{8,})\\.(js|css|mjs|svg|map)$
		header @hashed Cache-Control "public, max-age=31536000, immutable"
		file_server
	}

	handle_path /public/* {
		root * ${publicDir}
		file_server
	}

	handle /uploads/* {
		route {
			@upload_bad_method not method GET HEAD
			header @upload_bad_method Allow "GET, HEAD"
			respond @upload_bad_method 405

			@upload_orig path_regexp upload_orig ^/uploads/([a-f0-9]{64}\\.[a-z0-9]{1,10})$
			handle @upload_orig {
				root * ${uploadsDir}
				header Cache-Control "public, max-age=31536000, immutable"
				header X-Content-Type-Options "nosniff"
				@download_param query download=*
				@non_inline_upload not path_regexp \\.(?:jpg|png|webp|gif)$
				header @download_param Content-Disposition \`attachment; filename="{re.upload_orig.1}"\`
				header @non_inline_upload Content-Disposition \`attachment; filename="{re.upload_orig.1}"\`
				rewrite * /{re.upload_orig.1}
				file_server
			}

			@upload_var path_regexp upload_var ^/uploads/([a-f0-9]{64}\\.(?:jpg|png|webp))/(128|256|480|768|1280|1920)\\.webp$
			handle @upload_var {
				@var_cached file {
					root ${uploadsCacheDir}
					try_files /{re.upload_var.1}-{re.upload_var.2}.webp
				}
				handle @var_cached {
					root * ${uploadsCacheDir}
					header Cache-Control "public, max-age=31536000, immutable"
					header Content-Type "image/webp"
					header X-Content-Type-Options "nosniff"
					rewrite * /{re.upload_var.1}-{re.upload_var.2}.webp
					file_server
				}
				handle {
					reverse_proxy ${config.upstream}
				}
			}

			handle {
				respond 404
			}
		}
	}

	handle {
		reverse_proxy ${config.upstream}
	}
}
`
}

export async function startCaddy(
  rootDir: string,
  config: CaddyConfig
): Promise<Bun.Subprocess> {
  const binary = await ensureCaddy(rootDir)
  const caddyfile = buildCaddyfile(config)

  return Bun.spawn(
    [binary, 'run', '--config', '-', '--adapter', 'caddyfile'],
    {
      cwd: rootDir,
      stdin: new Response(caddyfile),
      stdout: 'inherit',
      stderr: 'inherit'
    }
  )
}
