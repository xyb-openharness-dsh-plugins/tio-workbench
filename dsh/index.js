/**
 * 包的入口：DSH 插件的服务端侧。
 *
 * 宿主（Harness）加载的就是这个文件，需要 `name` / `inject` / `Config` / `apply` 四样：
 * - `name` / `inject` / `apply` 的实质逻辑在 `dsh/workbench.js` 与 `dsh/server.js`（零宿主依赖、可单测）；
 * - `Config` 必须在**本文件**末尾——官方要求它是 Schemastery schema，而 Schemastery 是宿主提供的
 *   peer 依赖，本仓库里装不上。为了不让 `apply()` 跟着不可测，只把这一行留在入口。
 */
import Schema from '@deepseek-ai/schemastery'
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Workbench } from './workbench.js'
import { createHandler } from './server.js'
import { PLUGIN_ID, API_PREFIX } from '../lib/identity.js'
import { version, displayVersion, build as buildDate } from '../lib/version.js'

export { Workbench } from './workbench.js'
export { createHandler, resolveStatic, checkDataDir } from './server.js'
export { readBootstrap, readDerivedStatus, bootstrapForExit } from './readmodels.js'
export { openStore, closeStore, migrate } from './store.js'
export { seedDemoData } from './demo.js'
export { PLUGIN_ID, API_PREFIX, HOME_DIR, DB_FILE, UI_ENTRY } from '../lib/identity.js'
export { PANEL, AGENT_PANE, assertPanelConfig } from '../lib/layout.js'
export { guardStartupApiBase, validateApiBase, buildApiUrl, detectForm } from '../lib/api-base.js'

export const name = PLUGIN_ID
export const inject = ['webServer', 'connection']

const HERE = dirname(fileURLToPath(import.meta.url))
export const PUBLIC_DIR = join(HERE, '..', 'public')

export const API_BASE_HOSTED = `/api/${API_PREFIX}`

export function createHostHandler(ctx, workbench) {
  const services = {
    version, displayVersion, buildDate,
    capabilities: ['bootstrap', 'health', 'data-root', 'subjects', 'records'],
    bootstrap: () => workbench.bootstrap(),
    trialMatch: (keyword) => workbench.trialMatch(keyword),
    dataRoot: () => workbench.dataRoot,
    setDataRoot: (dir) => workbench.setDataRoot(dir),
    mineruStatus: () => workbench.mineruStatus(),
    saveMineruToken: (input) => workbench.saveMineruToken(input),
    mineruImport: (input) => workbench.mineruImport(input),
    mineruExtractLocal: (input) => workbench.mineruExtractLocal(input),
    mineruCloudExtract: (input) => workbench.mineruCloudExtract(input),
    mineruVerify: (input) => workbench.mineruVerify(input),
    saveHospital: (input) => workbench.saveHospital(input),
    listSubjects: () => workbench.listSubjects(),
    createSubject: (input) => workbench.createSubject(input),
    deleteSubject: (key) => workbench.deleteSubject(key),
    addRecord: (input) => workbench.addRecord(input),
  }
  const inner = createHandler({ apiBase: API_BASE_HOSTED, publicDir: PUBLIC_DIR, services })
  return (req, res) => {
    if (ctx) {
      const send = (status, body) => {
        res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify(body))
      }
      if (typeof ctx.connection?.requestRejection !== 'function') return send(503, { error: 'connection authentication capability unavailable' })
      const rejection = ctx.connection.requestRejection(req)
      if (rejection !== undefined) return send(rejection, { error: 'Authentication required' })
    }
    return inner(req, res)
  }
}

export function apply(ctx, config = {}) {
  if (!ctx.webServer?.register) throw new Error('Desktop webServer.register is unavailable')
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact', path: '/api/tio/health',
    handler(req, res) {
      const send = (status, body) => {
        res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify(body))
      }
      if (typeof ctx.connection?.requestRejection !== 'function') return send(503, { error: 'connection authentication capability unavailable' })
      const rejection = ctx.connection.requestRejection(req)
      if (rejection !== undefined) return send(rejection, { error: 'Authentication required' })
      if (req.method !== 'GET') return send(405, { error: 'Method not allowed' })
      send(200, { ok: true, version: manifestVersion(), apiVersion: 'v1', capabilities: ['health'], rootConfigured: Boolean(config?.root) })
    },
  }), 'tio health')
  const root = config?.root
  if (typeof root !== 'string' || root.trim() === '') {
    ctx.effect(() => ctx.webServer.register({
      kind: 'exact', path: `${API_BASE_HOSTED}/health`,
      handler(req, res) {
        res.writeHead(503, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
        res.end(JSON.stringify({ error: 'root 未配置', detail: 'cordis.patch.yml 需要 config.root: !!js dshHomePath(...)' }))
      },
    }), 'tio health (unconfigured)')
    return
  }
  const workbench = new Workbench({ root })
  workbench.open()
  ctx.effect(() => workbench.close(), 'tio store close')
  const handler = createHostHandler(ctx, workbench)
  ctx.effect(() => ctx.webServer.register({ kind: 'prefix', path: API_BASE_HOSTED, handler }), 'tio routes')
  ctx.effect(() => ctx.webServer.register({ kind: 'prefix', path: '/' + API_PREFIX, handler }), 'tio ui')
}

let _manifestVersion = null
function manifestVersion() {
  if (_manifestVersion == null) {
    try { _manifestVersion = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version } catch { _manifestVersion = '' }
  }
  return _manifestVersion
}

export function uiReady() {
  return existsSync(join(PUBLIC_DIR, 'index.html'))
}

export const Config = Schema.object({
  root: Schema.string().required(),
})
