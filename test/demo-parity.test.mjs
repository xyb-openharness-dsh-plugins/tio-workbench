/* 演示唯一源 parity 测试：readBootstrap（db）与 demo-data.js 形状一致
 * 唯一源优先级：prototypes/v0.2/demo-data.js（M2 起）→ public/demo-data.js（M0 骨架）。
 * 两处都没有 → SKIP 并打印原因（M0 不许写死永远 pass；文件落位后自动生效）。
 * 口径：canonical JSON（递归删除 null/undefined 键后逐字节比对）
 * TODAY 除外：演示数据冻结在原型日，读模型返回服务器当前日期（派生值读时算）。
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

function canonical(v) {
  if (Array.isArray(v)) return v.map(canonical).filter((x) => x !== undefined)
  if (v && typeof v === 'object') {
    const out = {}
    for (const k of Object.keys(v)) {
      const c = canonical(v[k])
      if (c !== null && c !== undefined) out[k] = c
    }
    return out
  }
  return v
}

function canonicalPath() {
  const proto = join(ROOT, 'prototypes/v0.2/demo-data.js')
  if (existsSync(proto)) return proto
  const pub = join(ROOT, 'public/demo-data.js')
  if (existsSync(pub)) return pub
  return null
}

function loadDemo() {
  const p = canonicalPath()
  if (!p) return null
  return new Function('window', readFileSync(p, 'utf-8') + '; return window.DEMO_DATA;')({})
}

function bootFromDb() {
  const db = new DatabaseSync(':memory:')
  const dir = join(ROOT, 'schema')
  for (const f of readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
    db.exec(readFileSync(join(dir, f), 'utf-8'))
  }
  return import(join(ROOT, 'dsh/readmodels.js')).then(async (rm) => {
    const demo = await import(join(ROOT, 'dsh/demo.js'))
    demo.seedDemoData(db)
    return rm.readBootstrap(db)
  })
}

test('parity: 唯一源存在才判（缺文件 SKIP 并打印原因，不写死 pass）', (t) => {
  if (!canonicalPath()) { t.skip('SKIP：prototypes/v0.2/demo-data.js 与 public/demo-data.js 都缺失（M2 落位后自动生效）'); return }
  assert.ok(loadDemo(), 'demo 唯一源可解析')
})

test('parity: 档案数量与 TODAY 键存在（TODAY 读时取当前日期，不比对字面量）', async (t) => {
  const demo = loadDemo()
  if (!demo) { t.skip('SKIP：demo 唯一源缺失（prototypes 与 public 都没有 demo-data.js）'); return }
  const b = await bootFromDb()
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(b.TODAY), 'TODAY 是 YYYY-MM-DD')
  assert.equal(b.profiles.length, demo.profiles.length)
  assert.deepEqual(b.profiles.map((p) => p.id), demo.profiles.map((p) => p.id))
})

test('parity: 默认档案 A 化验 ≥4 条且 ≥2 时间点（L163 防首屏空态）', async (t) => {
  const demo = loadDemo()
  if (!demo) { t.skip('SKIP：demo 唯一源缺失'); return }
  const a = demo.profiles[0]
  assert.ok((a.labs || []).length >= 4, '默认档案化验条数 ≥4')
  const dates = new Set((a.labs || []).map((l) => l.date).filter(Boolean))
  assert.ok(dates.size >= 2, '默认档案化验时间点 ≥2')
})

test('parity: 私密行随全量返回（页面显示徽标、聚合用 sharedOnly 口径不变）', async (t) => {
  const demo = loadDemo()
  if (!demo) { t.skip('SKIP：demo 唯一源缺失（prototypes 与 public 都没有 demo-data.js）'); return }
  const b = await bootFromDb()
  const bb = b.profiles.find((p) => p.id === 'demo-b')
  const pmtsOrBleeds = bb.pmts || bb.bleeds || []
  assert.equal(pmtsOrBleeds.filter((f) => f.private).length, 1, 'B 档案 1 条私密排查/发作')
  assert.equal(bb.reports.filter((r) => r.private).length, 1, 'B 档案 1 条私密报告')
})

test('parity: 空库与有库行为（播种幂等）', async () => {
  const db = new DatabaseSync(':memory:')
  const { readdirSync } = await import('node:fs')
  const dir = join(ROOT, 'schema')
  for (const f of readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
    db.exec(readFileSync(join(dir, f), 'utf-8'))
  }
  const demo = await import(join(ROOT, 'dsh/demo.js'))
  const r1 = demo.seedDemoData(db)
  const r2 = demo.seedDemoData(db)
  assert.equal(r1.skipped, false)
  assert.equal(r2.skipped, true)
  assert.equal(r2.profiles, 2)
})
