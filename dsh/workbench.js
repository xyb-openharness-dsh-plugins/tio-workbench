/**
 * 领域服务：把"数据根 → 开库 → 播种 → 读模型"收在一个可测对象里。
 */
import { join, dirname } from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const HERE = dirname(fileURLToPath(import.meta.url));
import { openStore, closeStore, migrate } from './store.js';
import { resolveMineruToken, saveMineruToken, MINERU_TOKEN_URL, defaultTokenFile, importFiles, toCandidates, parseLocalText, extractWithMineru, describeMineruFailure } from './mineru.js';
import { extractObservationCandidates } from './extract.js';
import { seedDemoData, hasDemoData } from './demo.js';
import { readBootstrap } from './readmodels.js';
import { DB_FILE, HOME_DIR } from '../lib/identity.js';
import { version, displayVersion, build as buildDate } from '../lib/version.js';

export class Workbench {
  constructor({ root, seedDemo = true, tokenFile = null } = {}) {
    if (typeof root !== 'string' || root.trim() === '') throw new Error('Workbench 需要 root（用户资料目录）');
    this.root = root;
    this.dbFile = join(root, DB_FILE);
    this.db = null;
    this.seedDemo = seedDemo;
    this.tokenFile = tokenFile;
  }

  open() {
    if (this.db) return this;
    this.db = openStore(this.dbFile);
    this.migrations = migrate(this.db);
    if (!this._rootApplied) {
      this._rootApplied = true;
      try {
        const row = this.db.prepare("SELECT value FROM app_setting WHERE key='data_root'").get();
        if (row?.value && row.value !== this.root && existsSync(row.value)) {
          closeStore(this.db);
          this.root = row.value;
          this.dbFile = join(this.root, DB_FILE);
          this.db = openStore(this.dbFile);
          this.migrations = migrate(this.db);
        }
      } catch { /* 忽略旧库 */ }
    }
    this.seeded = this.seedDemo ? seedDemoData(this.db) : { skipped: true, profiles: 0 };
    return this;
  }

  get dataRoot() { return this.root; }

  setDataRoot(nextRoot) {
    this.open();
    const dir = String(nextRoot || '').trim();
    if (!dir || dir === this.root) return this.root;
    const prevRoot = this.root;
    const prevFile = this.dbFile;
    closeStore(this.db);
    this.db = null;
    try {
      this.dbFile = join(dir, DB_FILE);
      this.db = openStore(this.dbFile);
      this.migrations = migrate(this.db);
      this.root = dir;
      this.db.prepare("INSERT INTO app_setting(key,value,updated_at) VALUES('data_root',?,datetime('now')) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at").run(dir);
      this.seeded = this.seedDemo ? seedDemoData(this.db) : { skipped: true, profiles: 0 };
      return this.root;
    } catch (error) {
      this.root = prevRoot; this.dbFile = prevFile;
      try { this.db = openStore(this.dbFile); } catch { this.db = null; }
      throw error;
    }
  }

  listSubjects() {
    this.open();
    return this.db.prepare('SELECT profile_key, name, meta, is_demo, created_on FROM subjects ORDER BY rowid DESC').all()
      .map((r) => ({ profileKey: r.profile_key, name: r.name, meta: r.meta, isDemo: !!r.is_demo, createdOn: r.created_on }));
  }

  createSubject({ name, meta } = {}) {
    this.open();
    const clean = String(name || '').trim();
    if (!clean) throw new Error('请填写档案名（可以是昵称）');
    if (clean.length > 40) throw new Error('档案名太长（≤40 字）');
    const key = 'local-' + Date.now().toString(36);
    this.db.prepare('INSERT INTO subjects (profile_key, name, meta, is_demo) VALUES (?,?,?,0)').run(key, clean, String(meta || '').trim() || null);
    return { profileKey: key, name: clean, records: this.listSubjects() };
  }

  addRecord({ kind, profileKey, payload = {}, private: isPrivate = false } = {}) {
    this.open();
    const cleanKey = String(profileKey || '').trim();
    if (!cleanKey) throw new Error('缺少 profileKey');
    const sub = this.db.prepare('SELECT profile_key, is_demo FROM subjects WHERE profile_key = ?').get(cleanKey);
    if (!sub) throw new Error('档案不存在：' + cleanKey);
    const P = payload || {};
    const priv = isPrivate ? 1 : 0;
    let info;
    if (kind === 'flare' || kind === 'pmt') {
      if (!P.start) throw new Error('发作开始日期为必填项');
      info = this.db.prepare('INSERT INTO pmt_events (profile_key, start_date, end_date, modality, location, note, is_private, ver) VALUES (?,?,?,?,?,?,?,1)')
        .run(cleanKey, P.start, P.end ?? null, P.modality || '', P.location || '', P.note ?? '', priv);
    } else if (kind === 'lab') {
      if (!P.date || P.value == null) throw new Error('化验日期与结果为必填项');
      const mdef = this.db.prepare('SELECT key FROM metric_defs WHERE title = ?').get(String(P.metric || ''));
      if (!mdef) throw new Error('未知指标：' + P.metric + '（请先在指标目录登记）');
      info = this.db.prepare('INSERT INTO lab_results (profile_key, metric_key, measured_on, value, unit, method, org, is_private, ver) VALUES (?,?,?,?,?,?,?,?,1)')
        .run(cleanKey, mdef.key, P.date, P.value ?? null, P.unit ?? null, P.method ?? null, P.org ?? null, priv);
    } else if (kind === 'treat') {
      if (!P.date || !P.name) throw new Error('治疗日期与内容为必填项');
      info = this.db.prepare('INSERT INTO treatment_events (profile_key, event_date, kind, name, note, is_private, ver) VALUES (?,?,?,?,?,?,1)')
        .run(cleanKey, P.date, String(P.kind || '按次'), P.name, P.note ?? '', priv);
    } else if (kind === 'meds') {
      if (!P.name) throw new Error('药名为必填项');
      info = this.db.prepare('INSERT INTO meds (profile_key, name, schedule_text, since_on, note, ver) VALUES (?,?,?,?,?,1)')
        .run(cleanKey, P.name, P.scheduleText ?? null, P.sinceOn ?? null, P.note ?? null);
    } else if (kind === 'q') {
      if (!P.question) throw new Error('问题内容为必填项');
      info = this.db.prepare('INSERT INTO visit_questions (profile_key, question, added_on, is_private, ver) VALUES (?,?,?,?,1)')
        .run(cleanKey, P.question, P.addedOn ?? null, priv);
    } else if (kind === 'report') {
      if (!P.title) throw new Error('报告名称为必填项');
      info = this.db.prepare('INSERT INTO reports (profile_key, title, kind, reported_on, source_state, key_finding, is_private, ver) VALUES (?,?,?,?,?,?,?,1)')
        .run(cleanKey, P.title, P.kind ?? '其他', P.reportedOn ?? null, P.sourceState ?? '未取得原件', P.keyFinding ?? null, priv);
    } else if (kind === 'feel' || kind === 'family') {
      if (!P.body) throw new Error('内容为必填项');
      info = this.db.prepare('INSERT INTO mind_notes (profile_key, kind, noted_on, body, author, is_private, ver) VALUES (?,?,?,?,?,?,1)')
        .run(cleanKey, kind, P.notedOn ?? null, P.body, P.author ?? null, priv);
    } else {
      throw new Error('不支持的记录类型：' + kind + '（支持 flare/lab/treat/meds/q/report/feel/family 八类）');
    }
    return { ok: true, id: info.lastInsertRowid, kind };
  }

  saveHospital({ profileKey, name, dept, contact, ver } = {}) {
    this.open();
    const key = String(profileKey || '').trim();
    if (!key) throw new Error('缺少 profileKey');
    const n = String(name || '').trim();
    if (!n) throw new Error('医院名称为必填');
    const info = this.db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver) VALUES (?,?,?,?,?)')
      .run(key, n, String(dept || ''), String(contact || ''), Math.max(1, Number(ver) || 1));
    return { ok: true, id: Number(info.lastInsertRowid), records: this.listSubjects() };
  }

  deleteSubject(profileKey) {
    this.open();
    const key = String(profileKey || '');
    const info = this.db.prepare('DELETE FROM subjects WHERE profile_key = ? AND is_demo = 0').run(key);
    const changed = Number(info?.changes ?? 0);
    return { deleted: changed > 0 ? key : null, reason: changed > 0 ? undefined : '不存在或演示档案不可删除', records: this.listSubjects() };
  }

  mineruStatus() {
    const resolved = resolveMineruToken({ env: process.env, tokenFile: this.tokenFile });
    return {
      tokenUrl: MINERU_TOKEN_URL,
      configured: !!resolved,
      source: resolved?.source ?? null,
      masked: resolved ? '****' + String(resolved.token).slice(-4) : null,
      tokenFile: resolved?.source === 'file' ? (this.tokenFile || defaultTokenFile()) : null,
      note: resolved
        ? (resolved.source === 'file'
          ? '已从本机密钥文件读取（路径见 tokenFile）；只显示后 4 位'
          : '来自环境变量 MINERU_TOKEN（兜底来源）；建议在设置页保存到本机密钥文件')
        : '未配置：设置页可手工填入并保存到本机密钥文件（.gitignore 已忽略）',
    };
  }

  saveMineruToken(input = {}) {
    const token = String(input?.token ?? input ?? '').trim();
    const result = saveMineruToken(token, { tokenFile: this.tokenFile });
    if (!result.saved) return { ok: false, error: result.reason === 'empty-token' ? 'Token 为空，未保存' : 'Token 过长，未保存' };
    const after = resolveMineruToken({ env: process.env, tokenFile: this.tokenFile });
    return {
      ok: true,
      path: result.path,
      masked: after ? '****' + String(after.token).slice(-4) : null,
      note: '已保存到本机密钥文件（0600）；日志与回显只出掩码',
    };
  }

  mineruImport({ profileKey, files } = {}) {
    this.open();
    const key = String(profileKey || '').trim();
    if (!key) throw new Error('缺少 profileKey');
    if (!this.db.prepare('SELECT 1 FROM subjects WHERE profile_key = ?').get(key)) throw new Error('档案不存在：' + key);
    const list = Array.isArray(files) ? files : [];
    const result = importFiles(list);
    const info = this.db.prepare('INSERT INTO import_batches (profile_key, imported_on, source_desc, status) VALUES (?,?,?,?)')
      .run(key, new Date().toISOString().slice(0, 10), `文件 ${list.length} 个（收 ${result.accepted.length} 拒 ${result.rejected.length}）`, result.accepted.length ? 'pending' : 'failed');
    return { ok: true, batchRowId: Number(info.lastInsertRowid), accepted: result.accepted, rejected: result.rejected };
  }

  mineruStoreCandidates(batchRowId, cands, channel) {
    const ins = this.db.prepare('INSERT INTO import_candidates (batch_id, target_table, payload, in_use, is_private) VALUES (?,?,?,0,0)');
    const out = [];
    for (const c of cands) {
      const payload = { ...c.payload, channel, confidence: c.confidence, sourceLocator: c.sourceLocator };
      const info = ins.run(batchRowId, 'lab_results', JSON.stringify(payload));
      out.push({ candidateId: Number(info.lastInsertRowid), ...payload });
    }
    return out;
  }

  mineruExtractLocal({ batchRowId, profileKey, name, text, dateHint } = {}) {
    this.open();
    if (!batchRowId) throw new Error('缺少批次（先导入登记）');
    const source = String(text || '');
    if (!source.trim()) throw new Error('文本为空，不抽取');
    let cands = extractObservationCandidates(source, dateHint ?? null);
    if (!cands.length) {
      cands = toCandidates(parseLocalText(source, { dateHint: dateHint ?? null })).map((c) => ({
        sourceLocator: 'line:' + (c.matchedName ?? ''),
        confidence: 0.85,
        payload: {
          metricCode: c.code, valueNum: Number(c.valueText.replace(/[<>≥≤]/g, '')),
          valueRaw: c.valueText, comparator: /[<>≥≤]/.test(c.valueText) ? (c.valueText.includes('<') ? '<' : '>') : '=',
          unitRaw: c.unit, occurredAt: c.date ?? dateHint ?? null, sourceText: (c.matchedName ?? '') + ' ' + c.valueText,
        },
      })).filter((c) => Number.isFinite(c.payload.valueNum));
    }
    const stored = this.mineruStoreCandidates(batchRowId, cands, 'local:' + String(name || ''));
    this.db.prepare("UPDATE import_batches SET status = ? WHERE id = ? AND status = 'pending'").run(stored.length ? 'partial' : 'failed', batchRowId);
    return { ok: true, candidates: stored, note: stored.length ? '本机抽取完成：以下为候选，逐条核对后才入库' : '本机抽取 0 条（报告里没有可识别的 TIO 指标；不影响原件保留）' };
  }

  async mineruCloudExtract({ batchRowId, profileKey, name, bytesB64, dateHint } = {}) {
    this.open();
    if (!batchRowId) throw new Error('缺少批次（先导入登记）');
    const fileName = String(name || 'report.pdf');
    const ext = fileName.slice(fileName.lastIndexOf('.')).toLowerCase();
    const tokenInfo = resolveMineruToken({ env: process.env, tokenFile: this.tokenFile });
    if (!tokenInfo) {
      const e = new Error('没有可用的 MinerU Token：请先在设置页保存 Token');
      e.kind = 'NO_TOKEN';
      throw e;
    }
    let bytes;
    try { bytes = Buffer.from(String(bytesB64 || ''), 'base64'); } catch { throw new Error('文件内容（base64）无法解码'); }
    let markdown = '';
    try {
      const res = await extractWithMineru(bytes, ext, { token: tokenInfo.token, tokenSource: tokenInfo.source, language: 'ch', fetchImpl: globalThis.fetch });
      markdown = typeof res === 'string' ? res : String(res?.markdown || '');
    } catch (error) {
      error.kind = error.kind ?? (describeMineruFailure(error)?.kind ?? null);
      throw error;
    }
    const cands = extractObservationCandidates(markdown, dateHint ?? null);
    const stored = this.mineruStoreCandidates(batchRowId, cands, 'mineru-cloud:' + fileName);
    this.db.prepare("UPDATE import_batches SET status = ? WHERE id = ? AND status = 'pending'").run(stored.length ? 'partial' : 'failed', batchRowId);
    this.db.prepare('INSERT INTO documents (profile_key, name, doc_type, doc_date, state, is_private) VALUES (?,?,?,?,?,0)')
      .run(String(profileKey || ''), fileName, '报告原件（云解析）', dateHint ?? null, '解析完成');
    return {
      ok: true,
      candidates: stored,
      markdownBytes: Buffer.byteLength(markdown),
      note: stored.length
        ? '云解析完成：以下为候选，逐条核对后才入库（原件已随档案登记）'
        : '云解析完成但 0 条候选（报告里没有可识别的 TIO 指标）',
    };
  }

  mineruVerify({ profileKey, acceptIds } = {}) {
    this.open();
    const key = String(profileKey || '').trim();
    if (!key) throw new Error('缺少 profileKey');
    const ids = (Array.isArray(acceptIds) ? acceptIds : []).map(Number).filter(Number.isFinite);
    if (!ids.length) return { ok: true, accepted: 0, conflicts: [], rejected: [], note: '未选择任何候选' };
    const titleByKey = {};
    for (const row of this.db.prepare('SELECT key, title FROM metric_defs').all()) titleByKey[row.key] = row.title;
    const accepted = [], conflicts = [], rejected = [];
    const markUsed = this.db.prepare('UPDATE import_candidates SET in_use = 1, review_note = ? WHERE id = ? AND in_use = 0');
    const conflictIns = this.db.prepare('INSERT INTO import_conflicts (batch_id, candidate_id, conflict_kind, detail, resolved_on) VALUES (?,?,?,?,NULL)');
    for (const id of ids) {
      const row = this.db.prepare('SELECT * FROM import_candidates WHERE id = ? AND in_use = 0').get(id);
      if (!row) { rejected.push({ candidateId: id, reason: '候选不存在或已核对' }); continue; }
      const payload = JSON.parse(row.payload);
      const title = titleByKey[payload.metricCode];
      if (!title) { rejected.push({ candidateId: id, reason: '未知指标代码：' + payload.metricCode }); continue; }
      const dup = this.db.prepare('SELECT id FROM lab_results WHERE profile_key = ? AND metric_key = ? AND measured_on = ? AND value = ?')
        .get(key, payload.metricCode, payload.occurredAt ?? null, payload.valueNum);
      if (dup) {
        conflictIns.run(row.batch_id, id, 'duplicate', `同指标同日同值已存在（lab_results#${dup.id}）`);
        markUsed.run('重复：未重复入库，进冲突清单', id);
        conflicts.push({ candidateId: id, kind: 'duplicate', detail: payload });
        continue;
      }
      const rec = this.addRecord({ kind: 'lab', profileKey: key, payload: {
        metric: title, date: payload.occurredAt ?? null, value: payload.valueNum, unit: payload.unitRaw ?? null,
        method: '文档解析（' + String(payload.channel || 'local') + '）', org: '自录（解析候选核对）',
      } });
      if (rec?.ok) {
        markUsed.run('已核对入库 → lab#' + rec.id, id);
        accepted.push({ candidateId: id, recordId: rec.id, metric: title });
      } else rejected.push({ candidateId: id, reason: '写入失败' });
    }
    const pending = this.db.prepare('SELECT COUNT(*) AS n FROM import_candidates WHERE in_use = 0').get().n;
    if (!pending) this.db.prepare("UPDATE import_batches SET status = 'done' WHERE status = 'partial'").run();
    return { ok: true, accepted, conflicts, rejected, note: `已入库 ${accepted.length} 条${conflicts.length ? '；重复 ' + conflicts.length + ' 条进冲突清单（未重复写入）' : ''}` };
  }

  close() {
    if (this.db) { closeStore(this.db); this.db = null; }
  }

  get stats() {
    if (!this.db) return null;
    const subjects = this.db.prepare('SELECT COUNT(*) c FROM subjects').get().c;
    const labs = this.db.prepare('SELECT COUNT(*) c FROM lab_results').get().c;
    const pmts = this.db.prepare('SELECT COUNT(*) c FROM pmt_events').get().c;
    const metrics = this.db.prepare('SELECT COUNT(*) c FROM metric_defs').get().c;
    return { profiles: subjects, metrics, labs, pmts, hasDemo: subjects > 0 };
  }

  bootstrap() {
    this.open();
    return readBootstrap(this.db);
  }

  profile(profileId) {
    this.open();
    return readBootstrap(this.db, profileId);
  }

  status() {
    return {
      version, displayVersion, buildDate,
      homeDir: HOME_DIR,
      dbFile: DB_FILE,
      root: this.root,
      capabilities: ['bootstrap', 'profile', 'health'],
      stats: this.stats,
      seeded: this.seeded ?? null,
      migrations: this.migrations ?? null,
    };
  }

  reloadDemo(force = false) {
    this.open();
    return seedDemoData(this.db, { force });
  }

  get hasData() {
    this.open();
    return hasDemoData(this.db);
  }

  trialMatch(keyword) {
    const candidates = [
      join(HERE, '..', 'research', 'tio', 'tio_trials_2026.sqlite'),
      join(this.root, '..', 'research', 'tio', 'tio_trials_2026.sqlite'),
      join(this.root, 'research', 'tio', 'tio_trials_2026.sqlite'),
    ];
    let dbPath = null;
    for (const c of candidates) if (existsSync(c)) { dbPath = c; break; }
    if (!dbPath) {
      return { available: false, reason: 'research/tio 快照不可用（M4 快照未采集或未随包发出）', records: [] };
    }
    const rdb = new DatabaseSync(dbPath, { readOnly: true });
    const kw = String(keyword || '').trim();
    const total = rdb.prepare('SELECT COUNT(*) AS n FROM trials').get().n;
    const rows = kw
      ? rdb.prepare('SELECT * FROM trials WHERE title LIKE ? ORDER BY rowid LIMIT 50').all('%' + kw + '%')
      : rdb.prepare('SELECT * FROM trials ORDER BY rowid LIMIT 50').all();
    const out = rows.map((r) => ({
      recordId: r.record_id, title: r.title, studyType: r.study_type,
      sponsors: r.sponsors ? JSON.parse(r.sponsors) : null,
      registryNumbers: r.registry_numbers ? JSON.parse(r.registry_numbers) : null,
      sourceUrl: r.source_url, statusNote: r.status_note, snapshotDate: r.snapshot_date,
    }));
    rdb.close();
    return {
      available: true,
      snapshotDate: out[0]?.snapshotDate ?? null,
      total,
      returned: out.length,
      records: out,
      honestyNote: '登记状态一律「未核实」；是否可入组需人工核对官方登记页的入排条件；条目无法结构化或未对照项标为待确认，需核方案原文；快照会过期（采集日期见 snapshotDate，通道终态见设置·临床数据库）',
    };
  }
}

export { readBootstrap, seedDemoData, openStore, closeStore };
