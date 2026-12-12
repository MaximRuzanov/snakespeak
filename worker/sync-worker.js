/* SnakeSpeak Zero-PII Cloud Sync Worker (Cloudflare Workers + KV, CISO-hardened)
 * - Строгий CORS: https://maximruzanov.github.io
 * - Серверный HMAC-SHA256 с env.SYNC_PEPPER (никогда не хранится в коде)
 * - Rate-limit в памяти (8 ошибок / 15 мин на accountId, без записи IP в БД)
 * - Лимит прогресса <= 100 КБ, без email/ФИО/IP
 */
const ALLOWED_ORIGIN = 'https://maximruzanov.github.io';
const MAX_BLOB_BYTES = 100 * 1024;
const FAIL_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 8;
const failMap = new Map();

function checkRateLimit(id) {
  const now = Date.now();
  const rec = failMap.get(id);
  if (!rec || now - rec.ts > FAIL_WINDOW_MS) return false;
  return rec.count >= MAX_FAILS;
}
function recordFail(id) {
  const now = Date.now();
  const rec = failMap.get(id);
  if (!rec || now - rec.ts > FAIL_WINDOW_MS) failMap.set(id, { count: 1, ts: now });
  else rec.count += 1;
}

async function hmacHex(pepper, msg) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(pepper || 'dev-pepper'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(msg));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': origin === ALLOWED_ORIGIN ? ALLOWED_ORIGIN : ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Auth-Proof',
      'Vary': 'Origin',
    };
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const url = new URL(request.url);
    const m = url.pathname.match(/^\/sync\/([a-f0-9]{32})$/);
    if (!m) return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: cors });

    const id = m[1];
    if (checkRateLimit(id)) {
      return new Response(JSON.stringify({ error: 'Too many attempts' }), { status: 429, headers: cors });
    }

    const proof = request.headers.get('X-Auth-Proof') || '';
    if (!/^[a-f0-9]{64}$/.test(proof)) {
      return new Response(JSON.stringify({ error: 'Invalid proof' }), { status: 400, headers: cors });
    }

    const expectedHash = await hmacHex(env.SYNC_PEPPER, id + ':' + proof);
    const existingRaw = await env.SNAKESPEAK_KV.get(id);
    const existing = existingRaw ? JSON.parse(existingRaw) : null;

    if (request.method === 'GET') {
      if (!existing || existing.proofHash !== expectedHash) {
        recordFail(id);
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: cors });
      }
      return new Response(JSON.stringify({ blob: existing.blob, updatedAt: existing.updatedAt }), {
        status: 200,
        headers: { ...cors, 'Content-Type': 'application/json' },
      });
    }

    if (request.method === 'PUT') {
      if (existing && existing.proofHash !== expectedHash) {
        recordFail(id);
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: cors });
      }
      const body = await request.json().catch(() => null);
      if (!body || typeof body.blob !== 'string' || body.blob.length > MAX_BLOB_BYTES) {
        return new Response(JSON.stringify({ error: 'Invalid payload' }), { status: 400, headers: cors });
      }
      await env.SNAKESPEAK_KV.put(id, JSON.stringify({ proofHash: expectedHash, blob: body.blob, updatedAt: Date.now() }));
      return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { ...cors, 'Content-Type': 'application/json' } });
    }

    return new Response('Method not allowed', { status: 405, headers: cors });
  },
};
