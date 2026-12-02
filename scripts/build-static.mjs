/**
 * Static-export build for hosts without Node.js (e.g. Beget shared hosting).
 *
 * Next.js `output: "export"` cannot include Route Handlers, so the sandbox
 * API routes (`src/app/api`) are temporarily moved out of `src/app`, the
 * static build runs, and the folder is restored afterwards. The exported
 * site in `out/` is a pure SPA — it must be built with
 * NEXT_PUBLIC_API_BASE pointing at the Laravel backend.
 *
 * Uses copy+remove instead of rename because Windows denies renaming
 * directories that a dev server / indexer may hold open.
 *
 * Usage (PowerShell):
 *   $env:NEXT_PUBLIC_API_BASE="https://api.example.com/api"; node scripts/build-static.mjs
 * Usage (bash):
 *   NEXT_PUBLIC_API_BASE=https://api.example.com/api node scripts/build-static.mjs
 */
import { cpSync, existsSync, rmSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'

const apiDir = resolve('src/app/api')
const disabledDir = resolve('src/.api-disabled-tmp')

if (!existsSync(apiDir)) {
  console.error('[build-static] src/app/api not found — nothing to move?')
  process.exit(1)
}
if (existsSync(disabledDir)) {
  console.error('[build-static] leftover src/.api-disabled-tmp — remove it first')
  process.exit(1)
}

cpSync(apiDir, disabledDir, { recursive: true })
rmSync(apiDir, { recursive: true, force: true })
let status = 1
try {
  const res = spawnSync('npx', ['next', 'build'], {
    stdio: 'inherit',
    shell: true,
    env: { ...process.env, STATIC_EXPORT: '1' },
  })
  status = res.status ?? 1
} finally {
  if (!existsSync(apiDir) && existsSync(disabledDir)) {
    cpSync(disabledDir, apiDir, { recursive: true })
    rmSync(disabledDir, { recursive: true, force: true })
  }
}

if (status === 0) {
  console.log('[build-static] done → out/ is ready to upload')
} else {
  console.error('[build-static] build failed (api routes restored)')
}
process.exit(status)
