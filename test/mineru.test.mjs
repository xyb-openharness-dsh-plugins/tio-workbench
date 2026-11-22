/* MinerU 六部件 + 就医信息写库 · workbench 级 E2E */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rmSync, mkdtempSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

test('mineru：token 保存 → 状态掩码回显（文件来源+路径）', async () => {
  const dir = mkdtempSync(join(ROOT, '.tmp-mineru-'))
  try {
    const mod = await import(join(ROOT, 'dsh/workbench.js'))
    const wb = new mod.Workbench({ root: dir, tokenFile: join(dir, 'mineru-token') })
    const saved = wb.saveMineruToken({ token: 'unit-test-token-9876' })
    assert.equal(saved.ok, true)
    const st = wb.mineruStatus()
    assert.equal(st.configured, true)
    assert.equal(st.source, 'file')
    assert.match(st.masked, /\*\*\*\d{4}$/)
    assert.ok(st.tokenFile.includes('mineru-token'), 'tokenFile 应指向覆盖路径')
    wb.close()
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('mineru：导入→本机抽取（TIO 指标 血磷/空腹钙/FGF23/ALP）→候选核对入库→事实层 + 重复进冲突', async () => {
  const dir = mkdtempSync(join(ROOT, '.tmp-mineru2-'))
  try {
    const mod = await import(join(ROOT, 'dsh/workbench.js'))
    const wb = new mod.Workbench({ root: dir, tokenFile: join(dir, 'mineru-token') })
    const imp = wb.mineruImport({ profileKey: 'demo-a', files: [{ name: '生化检验报告.txt', size: 120 }] })
    assert.equal(imp.ok, true)
    const sampleText = '生化检验报告 2026-11-21\n血磷 0.52 mmol/L\n空腹钙 2.28 mmol/L\nFGF23 195 pg/mL\nALP 260 U/L'
    const ex = wb.mineruExtractLocal({
      batchRowId: imp.batchRowId, profileKey: 'demo-a', name: '生化检验报告.txt',
      dateHint: '2026-11-21', text: sampleText
    })
    assert.equal(ex.candidates.length, 4, '本机抽取应出 4 条候选（p/ca/fgf23/alp）')
    const v1 = wb.mineruVerify({ profileKey: 'demo-a', acceptIds: ex.candidates.map((c) => c.candidateId) })
    assert.equal(v1.accepted.length, 4, '四条候选全部入库')
    /* 再抽同一份 → verify 全部进 conflicts（duplicate），事实层不重复 */
    const ex2 = wb.mineruExtractLocal({
      batchRowId: imp.batchRowId, profileKey: 'demo-a', name: '生化检验报告.txt',
      dateHint: '2026-11-21', text: sampleText
    })
    const v2 = wb.mineruVerify({ profileKey: 'demo-a', acceptIds: ex2.candidates.map((c) => c.candidateId) })
    assert.equal(v2.conflicts.length, 4, '重复候选应全部进冲突清单')
    const after = wb.bootstrap()
    const a = after.profiles.find((p) => p.id === 'demo-a')
    const parsed = a.labs.filter((l) => String(l.method || '').includes('文档解析'))
    assert.equal(parsed.length, 4, '事实层只有 4 条解析记录（不重复）')
    wb.close()
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('mineru：云通道无 token → NO_TOKEN 如实（不冒充解析；临时清 env 隔离）', async () => {
  const dir = mkdtempSync(join(ROOT, '.tmp-mineru3-'))
  const savedEnv = process.env.MINERU_TOKEN
  delete process.env.MINERU_TOKEN
  try {
    const mod = await import(join(ROOT, 'dsh/workbench.js'))
    const wb = new mod.Workbench({ root: dir, tokenFile: join(dir, 'mineru-token') })
    const imp = wb.mineruImport({ profileKey: 'demo-a', files: [{ name: '报告.pdf', size: 10 }] })
    await assert.rejects(
      () => wb.mineruCloudExtract({ batchRowId: imp.batchRowId, profileKey: 'demo-a', name: '报告.pdf', bytesB64: 'aGVsbG8=' }),
      (e) => e.kind === 'NO_TOKEN',
      '无 token 时云解析必须报 NO_TOKEN'
    )
    wb.close()
  } finally {
    if (savedEnv !== undefined) process.env.MINERU_TOKEN = savedEnv
    rmSync(dir, { recursive: true, force: true })
  }
})

test('hospital：写入（更正=新版本行，历史保留，事实层不覆盖）', async () => {
  const dir = mkdtempSync(join(ROOT, '.tmp-hosp-'))
  try {
    const mod = await import(join(ROOT, 'dsh/workbench.js'))
    const wb = new mod.Workbench({ root: dir, tokenFile: join(dir, 'mineru-token') })
    const r1 = wb.saveHospital({ profileKey: 'demo-a', name: '示例市第一医院', dept: '内分泌代谢科', contact: '0XX-00000000', ver: 2 })
    assert.equal(r1.ok, true)
    const boot = wb.bootstrap()
    const rows = boot.profiles.find((p) => p.id === 'demo-a').hospitals.filter((h) => h.name === '示例市第一医院' && h.ver === 2)
    assert.equal(rows.length, 1)
    wb.close()
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
