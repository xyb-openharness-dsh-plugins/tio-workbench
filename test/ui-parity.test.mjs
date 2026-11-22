/* ui-parity：public/ 与 prototypes/v0.2 的移植一致性断言 + SHOW_STYLE_PICKER 双向断言 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FILES, expected, OUT, hasPrototype } from '../scripts/migrate-public.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BYTE_COPY = ['style.css', 'demo-data.js', 'primer-data.js', 'primer.js', 'primer.css', 'trial-match.js'];
const SRC = join(ROOT, 'prototypes/v0.2');

test('ui-parity: 原型目录齐才判（缺文件 SKIP 并打印原因，不写死 pass）', (t) => {
  if (!hasPrototype()) {
    t.skip(`SKIP：prototypes/v0.2 未落位`);
    return;
  }
  for (const f of FILES) {
    assert.ok(existsSync(join(SRC, f)), `原型缺 ${f}`);
    assert.ok(existsSync(join(OUT, f)), `public 缺 ${f}`);
  }
});

test('ui-parity: 纯复制文件与原型逐字节相同', (t) => {
  if (!hasPrototype()) { t.skip('SKIP：prototypes/v0.2 未落位'); return; }
  for (const f of BYTE_COPY) {
    const proto = readFileSync(join(SRC, f));
    const pub = readFileSync(join(OUT, f));
    assert.ok(proto.equals(pub), `public/${f} 与原型逐字节不一致`);
  }
});

test('ui-parity: index.html / app.js 等于「原型 + 白名单替换点」产物', (t) => {
  if (!hasPrototype()) { t.skip('SKIP：prototypes/v0.2 未落位'); return; }
  for (const f of FILES) {
    const pub = readFileSync(join(OUT, f), 'utf8');
    assert.equal(pub, expected(f), `public/${f} 与定点移植产物不一致（白名单之外被改动）`);
  }
});

test('ui-parity: 风格预览选择器双向断言（原型 SHOW_STYLE_PICKER=true，开发版 SHOW_STYLE_PICKER=false）', (t) => {
  if (!hasPrototype()) { t.skip('SKIP：prototypes/v0.2 未落位'); return; }
  const proto = readFileSync(join(SRC, 'app.js'), 'utf8');
  const pub = readFileSync(join(OUT, 'app.js'), 'utf8');
  assert.ok(proto.includes('var SHOW_STYLE_PICKER = true'), '原型保留选择器（demo 确认用）');
  assert.ok(pub.includes('var SHOW_STYLE_PICKER = false'), '开发版 SHOW_STYLE_PICKER 必须为 false');
  assert.ok(!/var SHOW_STYLE_PICKER = true/.test(pub), '开发版不许残留 SHOW_STYLE_PICKER = true');
});
