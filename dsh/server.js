/**
 * HTTP 层：API + 静态资源 + 路径穿越拦截。
 *
 * 边界（DEV-REQUIREMENTS §三）：
 *   - API 前缀由调用方给（宿主里 `/api/tio`，独立启动空串）；
 *   - 静态资源只从 `public/` 出，**任何**路径穿越（`..`、绝对路径、符号链接逃逸）都拒绝；
 *   - 错误一律走 JSON（API）或纯文本（静态），**不留裸 throw 白屏**；
 *   - 本文件不碰 AI、不存会话：会话由宿主管理。
 */
import { readFileSync, existsSync, realpathSync, statSync } from 'node:fs';
import { extname, join, normalize, relative, resolve, sep } from 'node:path';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

/** 静态根必须落在包内：解析后仍以 root 为前缀，否则拒绝。 */
export function resolveStatic(root, urlPath) {
  const clean = decodeURIComponent(String(urlPath).split('?')[0].split('#')[0]);
  if (clean.includes('\0')) return null;
  const rel = normalize(clean).replace(/^([/\\])+/, '');
  if (rel.split(/[/\\]/).includes('..')) return null;
  const abs = resolve(root, rel === '' ? 'index.html' : rel);
  const rootReal = realpathSync(root);
  let absReal;
  try { absReal = realpathSync(abs); } catch { return null; }
  const r = relative(rootReal, absReal);
  if (r === '' || r.startsWith('..' + sep) || r === '..' || r.startsWith(sep)) return null;
  try { if (!statSync(absReal).isFile()) return null; } catch { return null; }
  return absReal;
}

export function contentType(file) {
  return MIME[extname(file).toLowerCase()] || 'application/octet-stream';
}

/**
 * 服务时注入（而不是构建时写死）：**同一份 public/ 要在两种形态下都正确**。
 *   - `__API_BASE__`：独立启动 ''，宿主 '/api/tio'；
 *   - `__VERSION__` / `__VERSION_DISPLAY__`：来自 lib/version.js 唯一源。
 */
export function injectTokens(text, { apiBase = '', version = '', displayVersion = '', buildDate = '' } = {}) {
  return text
    .replace(/__API_BASE__/g, apiBase)
    .replace(/__VERSION_DISPLAY__/g, displayVersion)
    .replace(/__VERSION__/g, version)
    .replace(/__BUILD_DATE__/g, buildDate);
}

const UI_MOUNTS = ['/tio', '/api/tio', '/api/tio/ui', '/tio/ui'];
const SORTED_UI_MOUNTS = [...UI_MOUNTS].sort((a, b) => b.length - a.length);

function stripMount(pathname) {
  let out = pathname;
  for (const m of SORTED_UI_MOUNTS) {
    if (out === m) { out = '/'; break; }
    if (out.startsWith(m + '/')) { out = out.slice(m.length); break; }
  }
  if (out === '/ui') return '/';
  if (out.startsWith('/ui/')) return out.slice(3);
  return out;
}

/**
 * 资料目录口径（与面板同一条规则，服务端再判一遍）：主目录本身/桌面/下载根/tmp 一律拒绝。
 */
export function checkDataDir(raw) {
  const dir = String(raw || '').trim();
  if (!dir) return { ok: false, reason: '目录为空' };
  if (!isAbsolute(dir)) return { ok: false, reason: '请选择绝对路径' };
  if (/^(\/Users\/[^/]+|\/home\/[^/]+|\/root|[A-Za-z]:\\Users\\[^\\]+)$/i.test(dir)) return { ok: false, reason: '主目录本身不作为资料目录，请在下面建一个专用文件夹' };
  if (/(Desktop|桌面)$/i.test(dir)) return { ok: false, reason: '桌面不作为资料目录' };
  if (/(Downloads?|下载(夹)?)$/i.test(dir)) return { ok: false, reason: '下载根目录不作为资料目录' };
  if (/^(\/tmp|\/private\/tmp|\/var\/folders\/|\/private\/var\/folders\/)/i.test(dir)) return { ok: false, reason: 'tmp 不作为资料目录（会被系统清理）' };
  return { ok: true, dir };
}

function isAbsolute(p) {
  return p.startsWith('/') || /^[A-Za-z]:[\\/]/.test(p);
}

function readJsonBody(req, limitBytes = 64 * 1024) {
  return new Promise((resolve) => {
    let raw = '';
    let overflow = false;
    req.on('data', (chunk) => {
      if (raw.length < limitBytes) raw += chunk;
      else overflow = true;
    });
    req.on('end', () => {
      if (overflow) return resolve({ __overflow: true });
      try { resolve(JSON.parse(raw || '{}')); } catch { resolve({}); }
    });
    req.on('error', () => resolve({}));
  });
}

export function createHandler({ apiBase = '', publicDir, services }) {
  const sendJson = (res, status, body) => {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    res.end(JSON.stringify(body));
  };

  return async function handle(req, res) {
    let pathname;
    try { pathname = new URL(req.url, 'http://localhost').pathname; } catch { return sendJson(res, 400, { error: 'Bad request' }); }

    /* ---------- API ---------- */
    const apiPrefix = apiBase === '' ? '/api' : apiBase + '/api';
    if (pathname === apiPrefix + '/bootstrap' || pathname === apiPrefix + '/health') {
      if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
      try {
        if (pathname.endsWith('/health')) {
          return sendJson(res, 200, { ok: true, version: services.version, apiVersion: 'v1', capabilities: services.capabilities });
        }
        return sendJson(res, 200, services.bootstrap());
      } catch (error) {
        return sendJson(res, 500, { error: 'bootstrap failed', detail: String(error.message || error) });
      }
    }
    if (pathname === apiPrefix + '/trials' && services.trialMatch) {
      if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
      try {
        const q = new URL(req.url, 'http://localhost').searchParams.get('keyword') || '';
        return sendJson(res, 200, services.trialMatch(q));
      } catch (error) {
        return sendJson(res, 500, { error: 'trials failed', detail: String(error.message || error) });
      }
    }
    /* ---------- 资料目录：读取 / 切换（真入口，不是说明弹窗） ---------- */
    if (pathname === apiPrefix + '/root' && services.dataRoot) {
      try {
        if (req.method === 'GET') return sendJson(res, 200, { dir: services.dataRoot() });
        if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
        const body = await readJsonBody(req);
        const verdict = checkDataDir(body && body.dir);
        if (!verdict.ok) return sendJson(res, 400, { error: verdict.reason, dir: services.dataRoot() });
        return sendJson(res, 200, { dir: services.setDataRoot(body.dir) });
      } catch (error) {
        return sendJson(res, 400, { error: 'root 切换失败', detail: String(error.message || error), dir: services.dataRoot && services.dataRoot() });
      }
    }

    /* ---------- MinerU（18 号 v2）：状态回显（掩码/来源/路径）+ Token 保存（只落本机密钥文件） ---------- */
    if (pathname === apiPrefix + '/mineru/status' && services.mineruStatus) {
      if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
      try {
        return sendJson(res, 200, services.mineruStatus());
      } catch (error) {
        return sendJson(res, 500, { error: 'mineru status failed', detail: String(error.message || error) });
      }
    }
    if (pathname === apiPrefix + '/mineru/token' && services.saveMineruToken) {
      if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
      try {
        const body = await readJsonBody(req);
        return sendJson(res, 200, services.saveMineruToken(body));
      } catch (error) {
        return sendJson(res, 400, { error: 'Token 保存失败', detail: String(error.message || error) });
      }
    }
    if (pathname === apiPrefix + '/mineru/import' && services.mineruImport) {
      if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
      try {
        const body = await readJsonBody(req);
        if (body.__overflow) return sendJson(res, 413, { error: '请求体过大' });
        return sendJson(res, 200, services.mineruImport(body));
      } catch (error) {
        return sendJson(res, 400, { error: '导入登记失败', detail: String(error.message || error) });
      }
    }
    if (pathname === apiPrefix + '/mineru/extract-local' && services.mineruExtractLocal) {
      if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
      try {
        const body = await readJsonBody(req, 8 * 1024 * 1024);
        if (body.__overflow) return sendJson(res, 413, { error: '文本过大（本机抽取上限 8MB）' });
        return sendJson(res, 200, services.mineruExtractLocal(body));
      } catch (error) {
        return sendJson(res, 400, { error: '本机抽取失败', detail: String(error.message || error) });
      }
    }
    if (pathname === apiPrefix + '/mineru/cloud' && services.mineruCloudExtract) {
      if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
      try {
        const body = await readJsonBody(req, 32 * 1024 * 1024);
        if (body.__overflow) return sendJson(res, 413, { error: '文件过大（云解析单件上限约 20MB）' });
        return sendJson(res, 200, await services.mineruCloudExtract(body));
      } catch (error) {
        return sendJson(res, 500, { error: '云解析失败', detail: String(error.message || error), kind: error?.kind ?? null });
      }
    }
    if (pathname === apiPrefix + '/mineru/verify' && services.mineruVerify) {
      if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
      try {
        const body = await readJsonBody(req);
        if (body.__overflow) return sendJson(res, 413, { error: '请求体过大' });
        return sendJson(res, 200, services.mineruVerify(body));
      } catch (error) {
        return sendJson(res, 400, { error: '候选核对失败', detail: String(error.message || error) });
      }
    }

    /* ---------- 患者档案：列表 / 新建 / 删除（真实用户数据，与 demo 并存） ---------- */
    if ((pathname === apiPrefix + '/subjects' || pathname === apiPrefix + '/profiles') && services.createSubject) {
      try {
        if (req.method === 'GET') return sendJson(res, 200, { records: services.listSubjects() });
        if (req.method === 'POST') return sendJson(res, 200, services.createSubject(await readJsonBody(req)));
        if (req.method === 'DELETE') {
          const key = new URL(req.url, 'http://localhost').searchParams.get('profileKey') || '';
          return sendJson(res, 200, services.deleteSubject(key));
        }
        return sendJson(res, 405, { error: 'Method not allowed' });
      } catch (error) {
        return sendJson(res, 400, { error: '档案操作失败', detail: String(error.message || error) });
      }
    }

    /* ---------- 就医信息：写入（更正=新版本行，历史保留） ---------- */
    if (pathname === apiPrefix + '/hospitals' && services.saveHospital) {
      if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
      try {
        const body = await readJsonBody(req);
        if (body.__overflow) return sendJson(res, 413, { error: '请求体过大' });
        return sendJson(res, 200, services.saveHospital(body));
      } catch (error) {
        return sendJson(res, 400, { error: '就医信息写入失败', detail: String(error.message || error) });
      }
    }

    /* ---------- 记录写入：八个 kind 一律走 API + 落 sqlite（刷新后还在） ---------- */
    if (pathname === apiPrefix + '/records' && services.addRecord) {
      if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
      try {
        const body = await readJsonBody(req);
        return sendJson(res, 200, services.addRecord(body));
      } catch (error) {
        return sendJson(res, 400, { error: '记录写入失败', detail: String(error.message || error) });
      }
    }

    if (pathname.startsWith(apiPrefix + '/')) return sendJson(res, 404, { error: 'Unknown API route' });

    /* ---------- 静态 ---------- */
    if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 405, { error: 'Method not allowed' });
    if (!publicDir || !existsSync(publicDir)) { res.writeHead(500); return res.end('public dir missing'); }
    const staticPath = stripMount(pathname);
    const file = resolveStatic(publicDir, staticPath === '/' ? '/index.html' : staticPath);
    if (!file) {
      const index = resolveStatic(publicDir, '/index.html');
      if (!index) { res.writeHead(404); return res.end('Not found'); }
      res.writeHead(200, { 'content-type': MIME['.html'], 'cache-control': 'no-store' });
      return res.end(injectTokens(readFileSync(index, 'utf8'), { apiBase, version: services.version, displayVersion: services.displayVersion, buildDate: services.buildDate }));
    }
    res.writeHead(200, { 'content-type': contentType(file), 'cache-control': 'no-store' });
    if (req.method === 'HEAD') return res.end();
    const raw = readFileSync(file, 'utf8');
    const injected = /\.(?:html|css|js|mjs)$/.test(file)
      ? injectTokens(raw, { apiBase, version: services.version, displayVersion: services.displayVersion, buildDate: services.buildDate })
      : raw;
    res.end(injected);
  };
}

export function serveStandalone({ port, host = '127.0.0.1', handler }) {
  return import('node:http').then(({ createServer }) => new Promise((resolve) => {
    const server = createServer(handler);
    server.listen(port, host, () => resolve(server));
  }));
}
