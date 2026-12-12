/* SnakeSpeak Zero-PII Cloud Sync Worker v2 (Cloudflare Workers + KV, CISO-hardened)
 * - Строгий CORS: только https://maximruzanov.github.io и локальные http://127.0.0.1 / localhost (для QA), никогда не «*»
 * - Серверный HMAC-SHA256 с секретом env.SYNC_PEPPER (Worker secret, не хранится в git)
 * - Rate-limit в памяти: 10 ошибок / 15 мин на accountId (IP нигде не хранится)
 * - Лимит запроса 120 КБ; на сервере только зашифрованные слепки (AES-256-GCM) и HMAC-хеши, без email/ФИО/IP
 *
 * KV-запись (ключ = accountId, 32 hex):
 *   { proofHash, recoveryProofHash, blob, wrappedByPass, wrappedByRecovery, displayName, updatedAt }
 *
 * API:
 *   GET    /sync/:id      X-Auth-Proof                       -> { blob, wrappedByPass, wrappedByRecovery, displayName, updatedAt }
 *   PUT    /sync/:id      X-Auth-Proof [+ X-Create: 1]       body { blob, wrappedByPass?, wrappedByRecovery?, recoveryProof?, displayName? }
 *   DELETE /sync/:id      X-Auth-Proof                       -> { ok: true }
 *   GET    /recover/:id   X-Recovery-Proof                   -> { blob, wrappedByRecovery, displayName }
 *   POST   /recover/:id   X-Recovery-Proof                   body { newProof, wrappedByPass } -> { ok, blob, displayName }
 */
const PROD_ORIGIN = 'https://maximruzanov.github.io';
const LOCAL_ORIGIN_RE = /^http:\/\/(127\.0\.0\.1|localhost)(:\d{1,5})?$/;
const MAX_BODY_BYTES = 120 * 1024;
const FAIL_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 10;
const HEX64 = /^[a-f0-9]{64}$/;
const failMap = new Map();

function isRateLimited(id) {
  const rec = failMap.get(id);
  if (!rec) return false;
  if (Date.now() - rec.ts > FAIL_WINDOW_MS) { failMap.delete(id); return false; }
  return rec.count >= MAX_FAILS;
}
function recordFail(id) {
  const now = Date.now();
  const rec = failMap.get(id);
  if (!rec || now - rec.ts > FAIL_WINDOW_MS) failMap.set(id, { count: 1, ts: now });
  else rec.count += 1;
  if (failMap.size > 5000) failMap.clear();
}
function clearFails(id) { failMap.delete(id); }

async function hmacHex(pepper, msg) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(pepper), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(msg));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}
// Сравнение хешей за постоянное время
function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function corsHeaders(origin) {
  const h = {
    'Access-Control-Allow-Methods': 'GET, PUT, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Auth-Proof, X-Recovery-Proof, X-Create',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
  };
  if (origin === PROD_ORIGIN || LOCAL_ORIGIN_RE.test(origin)) h['Access-Control-Allow-Origin'] = origin;
  return h;
}
function json(obj, status, cors) {
  return new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' } });
}
async function readBody(request) {
  const len = Number(request.headers.get('Content-Length') || 0);
  if (len > MAX_BODY_BYTES) return { tooLarge: true };
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) return { tooLarge: true };
  try { return { body: JSON.parse(text) }; } catch (e) { return { body: null }; }
}
const isStr = (v, max) => typeof v === 'string' && v.length > 0 && v.length <= max;
const cleanName = (v) => (typeof v === 'string' && /^[a-zA-Z0-9_]{3,20}$/.test(v) ? v : undefined);

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const cors = corsHeaders(origin);
    if (origin && !cors['Access-Control-Allow-Origin']) return json({ error: 'Forbidden origin' }, 403, cors);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (!env.SYNC_PEPPER || !env.SNAKESPEAK_KV) return json({ error: 'Server not configured' }, 503, cors);

    const url = new URL(request.url);
    if (url.pathname === '/' || url.pathname === '/health') return json({ ok: true, service: 'snakespeak-sync', v: 2 }, 200, cors);

    const m = url.pathname.match(/^\/(sync|recover)\/([a-f0-9]{32})$/);
    if (!m) return json({ error: 'Not found' }, 404, cors);
    const route = m[1];
    const id = m[2];

    if (isRateLimited(id)) return json({ error: 'Too many attempts' }, 429, { ...cors, 'Retry-After': '900' });

    const existingRaw = await env.SNAKESPEAK_KV.get(id);
    let existing = null;
    try { existing = existingRaw ? JSON.parse(existingRaw) : null; } catch (e) { existing = null; }

    if (route === 'sync') {
      const proof = request.headers.get('X-Auth-Proof') || '';
      if (!HEX64.test(proof)) return json({ error: 'Invalid proof' }, 400, cors);
      const expectedHash = await hmacHex(env.SYNC_PEPPER, id + ':' + proof);
      const authed = !!existing && safeEqual(existing.proofHash, expectedHash);

      if (request.method === 'GET') {
        if (!authed) { recordFail(id); return json({ error: 'Unauthorized' }, 401, cors); }
        clearFails(id);
        return json({
          blob: existing.blob,
          wrappedByPass: existing.wrappedByPass || null,
          wrappedByRecovery: existing.wrappedByRecovery || null,
          displayName: existing.displayName || null,
          updatedAt: existing.updatedAt || 0,
        }, 200, cors);
      }

      if (request.method === 'PUT') {
        const isCreate = request.headers.get('X-Create') === '1';
        if (isCreate && existing) return json({ error: 'Unavailable' }, 409, cors);
        if (existing && !authed) { recordFail(id); return json({ error: 'Unauthorized' }, 401, cors); }
        const { body, tooLarge } = await readBody(request);
        if (tooLarge) return json({ error: 'Payload too large' }, 413, cors);
        if (!body || !isStr(body.blob, MAX_BODY_BYTES)) return json({ error: 'Invalid payload' }, 400, cors);
        if (!existing && (!isStr(body.wrappedByPass, 4096) || !isStr(body.wrappedByRecovery, 4096) || !HEX64.test(body.recoveryProof || ''))) {
          return json({ error: 'Invalid payload' }, 400, cors);
        }
        const rec = {
          proofHash: expectedHash,
          recoveryProofHash: existing && existing.recoveryProofHash
            ? existing.recoveryProofHash
            : await hmacHex(env.SYNC_PEPPER, id + ':rec:' + body.recoveryProof),
          blob: body.blob,
          wrappedByPass: (existing && existing.wrappedByPass) || body.wrappedByPass,
          wrappedByRecovery: (existing && existing.wrappedByRecovery) || body.wrappedByRecovery,
          displayName: (existing && existing.displayName) || cleanName(body.displayName) || null,
          updatedAt: Date.now(),
        };
        // Обёртки ключа меняются только через /recover; при обычном PUT разрешаем обновить wrappedByPass (смена пароля)
        if (existing && isStr(body.wrappedByPass, 4096)) rec.wrappedByPass = body.wrappedByPass;
        await env.SNAKESPEAK_KV.put(id, JSON.stringify(rec));
        clearFails(id);
        return json({ ok: true, updatedAt: rec.updatedAt }, 200, cors);
      }

      if (request.method === 'DELETE') {
        if (!authed) { recordFail(id); return json({ error: 'Unauthorized' }, 401, cors); }
        await env.SNAKESPEAK_KV.delete(id);
        clearFails(id);
        return json({ ok: true }, 200, cors);
      }
      return json({ error: 'Method not allowed' }, 405, cors);
    }

    // route === 'recover'
    const recProof = request.headers.get('X-Recovery-Proof') || '';
    if (!HEX64.test(recProof)) return json({ error: 'Invalid proof' }, 400, cors);
    const expectedRec = await hmacHex(env.SYNC_PEPPER, id + ':rec:' + recProof);
    const recOk = !!existing && safeEqual(existing.recoveryProofHash, expectedRec);

    if (request.method === 'GET') {
      if (!recOk) { recordFail(id); return json({ error: 'Unauthorized' }, 401, cors); }
      return json({ blob: existing.blob, wrappedByRecovery: existing.wrappedByRecovery, displayName: existing.displayName || null }, 200, cors);
    }
    if (request.method === 'POST') {
      if (!recOk) { recordFail(id); return json({ error: 'Unauthorized' }, 401, cors); }
      const { body, tooLarge } = await readBody(request);
      if (tooLarge) return json({ error: 'Payload too large' }, 413, cors);
      if (!body || !HEX64.test(body.newProof || '') || !isStr(body.wrappedByPass, 4096)) return json({ error: 'Invalid payload' }, 400, cors);
      existing.proofHash = await hmacHex(env.SYNC_PEPPER, id + ':' + body.newProof);
      existing.wrappedByPass = body.wrappedByPass;
      existing.updatedAt = Date.now();
      await env.SNAKESPEAK_KV.put(id, JSON.stringify(existing));
      clearFails(id);
      return json({ ok: true, blob: existing.blob, displayName: existing.displayName || null }, 200, cors);
    }
    return json({ error: 'Method not allowed' }, 405, cors);
  },
};
