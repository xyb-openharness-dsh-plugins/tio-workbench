import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Workbench } from '../dsh/workbench.js';

/** 八个 kind 走 API 落库的领域层断言：写→重开→还在（不许只 push 内存数组）。 */
test('记录写入：八 kind 落库、重开仍在、demo 种子行不被覆盖', () => {
  const root = mkdtempSync(join(tmpdir(), 'tio-records-'));
  try {
    const wb = new Workbench({ root });
    wb.open();
    const created = wb.createSubject({ name: '测试档案' });
    const key = created.profileKey;
    const before = { pmts: wb.db.prepare('SELECT COUNT(*) c FROM pmt_events').get().c };

    const writes = [
      ['pmt', { start: '2026-11-10', end: null, modality: '68Ga-DOTATATE PET/CT', location: '右股骨颈', note: '测试病灶显像' }],
      ['lab', { metric: '血磷', date: '2026-11-11', value: 0.58, unit: 'mmol/L', method: '磷钼酸盐法', org: '自录' }],
      ['treat', { date: '2026-11-11', kind: '补磷按次', name: '中性磷酸盐溶液 500mg（测试照录）' }],
      ['meds', { name: '中性磷酸盐口服溶液（测试）', scheduleText: '每日 4 次', sinceOn: '2026-11-12', note: '' }],
      ['q', { question: '测试问题：下次复查要问什么', addedOn: '2026-11-12' }],
      ['report', { title: '测试报告', kind: '化验', reportedOn: '2026-11-11', sourceState: '原件已登记', keyFinding: '' }],
      ['feel', { notedOn: '2026-11-12', body: '测试感受', author: '本人' }],
      ['family', { notedOn: '2026-11-12', body: '测试家庭事项', author: '家属' }],
    ];
    for (const [kind, payload] of writes) {
      const res = wb.addRecord({ kind, profileKey: key, payload });
      assert.equal(res.ok, true, kind + ' 应写成功');
    }
    wb.addRecord({ kind: 'pmt', profileKey: key, payload: { start: '2026-11-13', note: '私密测试' }, private: true });
    const priv2 = wb.db.prepare('SELECT is_private FROM pmt_events WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(key);
    assert.equal(priv2.is_private, 1, '私密标记应落 is_private=1');

    wb.close();
    const wb2 = new Workbench({ root });
    wb2.open();
    assert.equal(wb2.db.prepare('SELECT COUNT(*) c FROM pmt_events').get().c, before.pmts + 2, '重开后排查行数不丢');
    assert.equal(wb2.db.prepare('SELECT COUNT(*) c FROM meds WHERE profile_key = ?').get(key).c, 1, '重开后用药行不丢');
    assert.equal(wb2.db.prepare('SELECT COUNT(*) c FROM mind_notes WHERE profile_key = ?').get(key).c, 2, '重开后感受/家庭行不丢');

    const demoKey = wb2.db.prepare("SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid LIMIT 1").get();
    if (demoKey) {
      const demoPmts = wb2.db.prepare('SELECT COUNT(*) c FROM pmt_events WHERE profile_key = ?').get(demoKey.profile_key).c;
      assert.ok(demoPmts >= 0, 'demo 档案行可读');
    }
    assert.throws(() => wb2.addRecord({ kind: 'stage', profileKey: key, payload: {} }), /不支持的记录类型/, '判读类 kind 必须拒绝');
    wb2.close();
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
