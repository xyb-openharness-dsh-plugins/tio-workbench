/* 读模型测试：派生值读时算不落库、私密三出口过滤、ORDER BY rowid 稳定读序 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

function freshDb() {
  const db = new DatabaseSync(':memory:');
  for (const f of readdirSync(join(ROOT, 'schema')).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()) {
    db.exec(readFileSync(join(ROOT, 'schema', f), 'utf-8'));
  }
  return db;
}

async function seeded() {
  const db = freshDb();
  const demo = await import(join(ROOT, 'dsh/demo.js'));
  demo.seedDemoData(db);
  const rm = await import(join(ROOT, 'dsh/readmodels.js'));
  return { db, rm };
}

test('派生值读时算：稳定随访 / 距上次排查 / 近 90 天次数（以 2026-11-22 复算）', async () => {
  const { db, rm } = await seeded();
  const st = rm.readDerivedStatus(db, 'demo-a', '2026-11-22');
  assert.equal(st.mode, '稳定随访');
  assert.equal(st.dayN, 16);
  assert.equal(st.sinceLast, 15);
  assert.equal(st.nearCount, 1);
  assert.equal(st.privateEvents, 0);

  const b = rm.readDerivedStatus(db, 'demo-b', '2026-11-22');
  assert.equal(b.privateEvents, 1);
  assert.equal(b.mode, '稳定随访');
  assert.equal(b.dayN, 462);
  assert.equal(b.nearCount, 0);
});

test('派生值：私密排查不进聚合（共享口径）', async () => {
  const { db, rm } = await seeded();
  const shared = db.prepare("SELECT COUNT(*) c FROM pmt_events WHERE profile_key='demo-b' AND is_private=0").get().c;
  const st = rm.readDerivedStatus(db, 'demo-b', '2026-11-22');
  assert.equal(shared, 4);
  assert.equal(st.nearCount, 0);
});

test('派生值：排查进行中形态（插入一条 end 为 NULL 的共享排查记录）', async () => {
  const { db, rm } = await seeded();
  db.prepare("INSERT INTO pmt_events (profile_key, start_date, end_date, modality, location, note, is_private, ver) VALUES ('demo-a', '2026-11-10', NULL, '68Ga-DOTATATE', '股骨', '测试排查中', 0, 1)").run();
  const st = rm.readDerivedStatus(db, 'demo-a', '2026-11-22');
  assert.equal(st.mode, '排查进行中');
  assert.equal(st.dayN, 13); /* 2026-11-10 起第 13 天 */
});

test('三出口：export/ai 出口在读模型层剥掉全部私密行；dashboard 返回全量含标记', async () => {
  const { db, rm } = await seeded();
  for (const exit of ['export', 'ai']) {
    const b = rm.bootstrapForExit(db, exit);
    for (const p of b.profiles) {
      for (const x of [...(p.pmts || p.bleeds || []), ...p.labs, ...p.treatments, ...p.questions, ...p.reports]) {
        assert.equal(x.private, false, `${exit} 出口存在私密行：${p.id} ${x.id}`);
      }
      for (const x of [...p.mind.feel, ...p.mind.family]) {
        assert.equal(x.private, false, `${exit} 出口存在私密心记：${p.id} ${x.d}`);
      }
    }
    const bb = b.profiles.find((p) => p.id === 'demo-b');
    assert.equal((bb.pmts || bb.bleeds).length, 4, 'B 档案 export/ai 出口只剩 4 条共享排查记录');
  }
  const full = rm.bootstrapForExit(db, 'dashboard');
  const fb = full.profiles.find((p) => p.id === 'demo-b');
  assert.equal((fb.pmts || fb.bleeds).length, 5, 'dashboard 全量（页面显示私密徽标）');
});

test('读序稳定：两次 readBootstrap 输出逐字节一致（ORDER BY rowid）', async () => {
  const { db, rm } = await seeded();
  const a = JSON.stringify(rm.readBootstrap(db));
  const b = JSON.stringify(rm.readBootstrap(db));
  assert.equal(a, b);
  db.prepare("INSERT INTO lab_results (profile_key, metric_key, measured_on, value, unit, method, org, is_private, ver) VALUES ('demo-a', 'p', '2026-11-12', 0.65, 'mmol/L', '磷钼酸盐法', '示例市第一医院', 0, 1)").run();
  const again = rm.readBootstrap(db);
  const labs = again.profiles.find((p) => p.id === 'demo-a').labs;
  assert.equal(labs[labs.length - 1].date, '2026-11-12');
});

test('section_titles / metric_defs 读出（TIO 四组 8 项指标）', async () => {
  const { db, rm } = await seeded();
  db.prepare("INSERT INTO section_titles (profile_key, key, title, ord) VALUES ('demo-a', 'labs', '化验与趋势', 0)").run();
  const titles = rm.readSectionTitles(db, 'demo-a');
  assert.equal(titles.length, 1);
  assert.equal(titles[0].title, '化验与趋势');
  const defs = rm.readMetricDefs(db);
  assert.deepEqual(defs.map((m) => m.title), ['血磷', '空腹钙', 'TmP/GFR', 'FGF23', 'iPTH', '1,25(OH)2D', 'ALP', '血肌酐']);
});
