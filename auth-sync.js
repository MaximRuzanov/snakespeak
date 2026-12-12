/* SnakeSpeak v2.3 — Вход «Ник + пароль» без ПДн (CISO-требования: строгая валидация ника, PBKDF2 + AES-256-GCM, единая ошибка, код переноса SS1, облако Cloudflare KV) */
window.SnakeAuth = (function () {
  var ACCOUNTS_KEY = 'snakespeak_accounts_v1';
  var SESSION_KEY = 'snakespeak_session_v1';
  var CLOUD_URL_KEY = 'snakespeak_cloud_url_v1';
  var DEFAULT_SYNC_URL = '';

  function getSyncUrl() {
    try { return localStorage.getItem(CLOUD_URL_KEY) || DEFAULT_SYNC_URL; } catch (e) { return DEFAULT_SYNC_URL; }
  }
  function setSyncUrl(u) {
    try { localStorage.setItem(CLOUD_URL_KEY, (u || '').trim().replace(/\/+$/, '')); } catch (e) {}
  }

  function validateNick(raw) {
    var s = String(raw || '').trim();
    if (!s) return { ok: false, msg: 'Введите ник (3–20 символов).' };
    if (/@/.test(s)) return { ok: false, msg: 'Символ @ запрещён — не используйте почту.' };
    if (/[а-яёА-ЯЁ]/.test(s)) return { ok: false, msg: 'Только латиница, цифры и _ (без кириллицы и ФИО).' };
    if (/\d{7,}/.test(s.replace(/\D/g, ''))) return { ok: false, msg: 'Похоже на номер телефона — придумайте выдуманный ник.' };
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(s)) return { ok: false, msg: 'Только латиница, цифры и _ (от 3 до 20 символов).' };
    return { ok: true, clean: s.toLowerCase(), display: s };
  }

  function b64e(buf) {
    var bytes = new Uint8Array(buf);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function b64d(str) {
    var bin = atob(str);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }
  function hex(buf) {
    return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }

  async function deriveKeys(cleanNick, password) {
    var enc = new TextEncoder();
    var idBuf = await crypto.subtle.digest('SHA-256', enc.encode('snakespeak:id:v1:' + cleanNick));
    var accountId = hex(idBuf).slice(0, 32);

    var baseKey = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits', 'deriveKey']);
    var authBits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: enc.encode('snakespeak:auth:v1:' + cleanNick), iterations: 120000, hash: 'SHA-256' },
      baseKey, 256
    );
    var authHash = hex(authBits);

    var aesKey = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: enc.encode('snakespeak:aes:v1:' + cleanNick), iterations: 120000, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
    return { accountId: accountId, authHash: authHash, aesKey: aesKey, cleanNick: cleanNick };
  }

  async function encryptJson(aesKey, obj) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var plain = new TextEncoder().encode(JSON.stringify(obj));
    var cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, aesKey, plain);
    return b64e(iv) + '.' + b64e(cipher);
  }

  async function decryptJson(aesKey, blob) {
    var parts = String(blob || '').split('.');
    if (parts.length !== 2) throw new Error('Неверный формат зашифрованных данных');
    var plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(parts[0]) }, aesKey, b64d(parts[1]));
    return JSON.parse(new TextDecoder().decode(plain));
  }

  function loadAccounts() {
    try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '{}'); } catch (e) { return {}; }
  }
  function saveAccounts(acc) {
    try { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(acc)); } catch (e) {}
  }

  function listProfiles() {
    var acc = loadAccounts();
    return Object.keys(acc).map(function (id) {
      return { id: id, displayName: acc[id].displayName, updatedAt: acc[id].updatedAt || 0 };
    }).sort(function (a, b) { return b.updatedAt - a.updatedAt; });
  }

  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; }
  }
  function setSession(sess) {
    try {
      if (sess) localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
      else localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  var activeCrypto = null;

  async function registerOrLogin(nick, password, mode, fallbackState) {
    var v = validateNick(nick);
    if (!v.ok) throw new Error(v.msg);
    if (String(password || '').length < 6) throw new Error('Пароль должен быть не короче 6 символов.');

    var keys = await deriveKeys(v.clean, password);
    var acc = loadAccounts();
    var existing = acc[keys.accountId];
    var syncUrl = getSyncUrl();

    // 1. Облачная синхронизация (если подключён Worker)
    if (syncUrl) {
      try {
        var r = await fetch(syncUrl + '/sync/' + keys.accountId, {
          method: 'GET',
          headers: { 'X-Auth-Proof': keys.authHash }
        });
        if (r.status === 200) {
          var data = await r.json();
          if (data && data.blob) {
            var cloudState = await decryptJson(keys.aesKey, data.blob);
            acc[keys.accountId] = { displayName: v.display, authHash: keys.authHash, updatedAt: Date.now() };
            saveAccounts(acc);
            activeCrypto = { accountId: keys.accountId, authHash: keys.authHash, aesKey: keys.aesKey, displayName: v.display };
            setSession({ accountId: keys.accountId, displayName: v.display, isGuest: false });
            return { state: cloudState, source: 'cloud' };
          }
        } else if (r.status === 401 || r.status === 429) {
          throw new Error(r.status === 429 ? 'Слишком много попыток. Подождите 15 минут.' : 'Неверный ник или пароль');
        }
      } catch (err) {
        if (err && /Неверный ник|Слишком много/.test(err.message)) throw err;
      }
    }

    // 2. Локальный профиль — единая ошибка входа (CISO)
    if (existing) {
      if (existing.authHash !== keys.authHash) throw new Error('Неверный ник или пароль');
      activeCrypto = { accountId: keys.accountId, authHash: keys.authHash, aesKey: keys.aesKey, displayName: existing.displayName };
      setSession({ accountId: keys.accountId, displayName: existing.displayName, isGuest: false });
      return { state: loadProfileState(keys.accountId) || fallbackState, source: 'local' };
    }

    if (mode === 'login') {
      throw new Error('Неверный ник или пароль');
    }

    acc[keys.accountId] = { displayName: v.display, authHash: keys.authHash, updatedAt: Date.now() };
    saveAccounts(acc);
    activeCrypto = { accountId: keys.accountId, authHash: keys.authHash, aesKey: keys.aesKey, displayName: v.display };
    setSession({ accountId: keys.accountId, displayName: v.display, isGuest: false });
    saveProfileState(keys.accountId, fallbackState);
    if (syncUrl) pushToCloud(fallbackState);
    return { state: fallbackState, source: 'created' };
  }

  function storageKeyFor(accountId) {
    return accountId ? ('snakespeak_state_' + accountId) : 'lq.state.v1';
  }
  function loadProfileState(accountId) {
    try {
      var raw = localStorage.getItem(storageKeyFor(accountId));
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function saveProfileState(accountId, st) {
    try {
      localStorage.setItem(storageKeyFor(accountId), JSON.stringify(st));
      if (accountId) {
        var acc = loadAccounts();
        if (acc[accountId]) { acc[accountId].updatedAt = Date.now(); saveAccounts(acc); }
      }
    } catch (e) {}
  }

  var syncTimer = null;
  function pushToCloud(st) {
    var url = getSyncUrl();
    if (!url || !activeCrypto) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(async function () {
      try {
        var blob = await encryptJson(activeCrypto.aesKey, st);
        await fetch(url + '/sync/' + activeCrypto.accountId, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'X-Auth-Proof': activeCrypto.authHash },
          body: JSON.stringify({ blob: blob, updatedAt: Date.now() })
        });
      } catch (e) {}
    }, 1200);
  }

  async function exportTransferCode(nick, password, st) {
    var v = validateNick(nick);
    if (!v.ok) throw new Error(v.msg);
    if (String(password || '').length < 6) throw new Error('Введите пароль от профиля (от 6 символов).');
    var keys = await deriveKeys(v.clean, password);
    var blob = await encryptJson(keys.aesKey, { n: v.display, s: st });
    return 'SS1:' + btoa(unescape(encodeURIComponent(JSON.stringify({ n: v.display, b: blob }))));
  }

  async function importTransferCode(code, password) {
    var raw = String(code || '').trim();
    if (!raw.startsWith('SS1:')) throw new Error('Код переноса должен начинаться с «SS1:».');
    var payload;
    try { payload = JSON.parse(decodeURIComponent(escape(atob(raw.slice(4))))); }
    catch (e) { throw new Error('Неверный формат кода переноса.'); }
    var v = validateNick(payload.n);
    if (!v.ok) throw new Error('Некорректный ник в коде переноса.');
    var keys = await deriveKeys(v.clean, password);
    var dec;
    try { dec = await decryptJson(keys.aesKey, payload.b); }
    catch (e) { throw new Error('Неверный ник или пароль'); }
    var acc = loadAccounts();
    acc[keys.accountId] = { displayName: dec.n, authHash: keys.authHash, updatedAt: Date.now() };
    saveAccounts(acc);
    saveProfileState(keys.accountId, dec.s);
    activeCrypto = { accountId: keys.accountId, authHash: keys.authHash, aesKey: keys.aesKey, displayName: dec.n };
    setSession({ accountId: keys.accountId, displayName: dec.n, isGuest: false });
    return { displayName: dec.n, accountId: keys.accountId, state: dec.s };
  }

  function logout() {
    activeCrypto = null;
    setSession(null);
  }

  function forgetProfile(accountId) {
    if (!accountId) return false;
    var acc = loadAccounts();
    if (acc[accountId]) {
      delete acc[accountId];
      saveAccounts(acc);
    }
    try { localStorage.removeItem(storageKeyFor(accountId)); } catch (e) {}
    var cur = getSession();
    if (cur && cur.accountId === accountId) logout();
    return true;
  }

  return {
    validateNick: validateNick,
    listProfiles: listProfiles,
    getSession: getSession,
    setSession: setSession,
    registerOrLogin: registerOrLogin,
    loadProfileState: loadProfileState,
    saveProfileState: saveProfileState,
    pushToCloud: pushToCloud,
    exportTransferCode: exportTransferCode,
    importTransferCode: importTransferCode,
    logout: logout,
    forgetProfile: forgetProfile,
    getSyncUrl: getSyncUrl,
    setSyncUrl: setSyncUrl
  };
})();
