/* SnakeSpeak v2.3 (?v=11) — Вход «Ник + пароль» без ПДн:
   - строго 1 локальный профиль на браузер/устройство;
   - Recovery Key (SNAKE-XXXX-XXXX-XXXX-XXXX) с двойной обёрткой DEK (PBKDF2 + AES-256-GCM);
   - чистый уникальный ник с нейтральным отказом (anti-enumeration), предложениями и rate-limit;
   - код переноса SS1 и опциональное облако Cloudflare KV. */
window.SnakeAuth = (function () {
  var ACCOUNTS_KEY = 'snakespeak_accounts_v1';
  var SESSION_KEY = 'snakespeak_session_v1';
  var CLOUD_URL_KEY = 'snakespeak_cloud_url_v1';
  var RL_KEY = 'snakespeak_auth_rl_v1';
  var DEFAULT_SYNC_URL = '';

  var RL_MAX = 5;
  var RL_WINDOW_MS = 60 * 1000;

  var RESERVED_NICKS = [
    'admin', 'administrator', 'root', 'system', 'support', 'moderator', 'mod',
    'guest', 'test', 'user', 'bot', 'owner', 'help', 'security', 'ciso',
    'snakespeak', 'official', 'staff', 'info', 'service', 'null', 'undefined'
  ];

  var REC_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  function getSyncUrl() {
    try { return localStorage.getItem(CLOUD_URL_KEY) || DEFAULT_SYNC_URL; } catch (e) { return DEFAULT_SYNC_URL; }
  }
  function setSyncUrl(u) {
    try { localStorage.setItem(CLOUD_URL_KEY, (u || '').trim().replace(/\/+$/, '')); } catch (e) {}
  }

  function makeErr(msg, code, extra) {
    var e = new Error(msg);
    if (code) e.code = code;
    if (extra) Object.assign(e, extra);
    return e;
  }

  function loadRl() {
    try { return JSON.parse(localStorage.getItem(RL_KEY) || '{}'); } catch (e) { return {}; }
  }
  function saveRl(obj) {
    try { localStorage.setItem(RL_KEY, JSON.stringify(obj)); } catch (e) {}
  }
  function checkRateLimit(bucket) {
    var now = Date.now();
    var rl = loadRl();
    var arr = (rl[bucket] || []).filter(function (ts) { return now - ts < RL_WINDOW_MS; });
    rl[bucket] = arr;
    saveRl(rl);
    if (arr.length >= RL_MAX) {
      var waitSec = Math.max(1, Math.ceil((RL_WINDOW_MS - (now - arr[0])) / 1000));
      throw makeErr('Слишком много попыток — подождите ' + waitSec + ' сек.', 'RATE_LIMIT', { retryAfterSec: waitSec });
    }
  }
  function recordFailedAttempt(bucket) {
    var now = Date.now();
    var rl = loadRl();
    var arr = (rl[bucket] || []).filter(function (ts) { return now - ts < RL_WINDOW_MS; });
    arr.push(now);
    rl[bucket] = arr;
    saveRl(rl);
  }
  function clearRateLimit(bucket) {
    var rl = loadRl();
    if (rl[bucket]) { delete rl[bucket]; saveRl(rl); }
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

  function isReservedNick(cleanNick) {
    return RESERVED_NICKS.indexOf(String(cleanNick || '').toLowerCase()) !== -1;
  }

  function suggestNicks(rawNick) {
    var base = String(rawNick || 'snake').replace(/[^a-zA-Z0-9_]/g, '').slice(0, 13);
    if (base.length < 3 || isReservedNick(base.toLowerCase())) base = 'snake';
    var acc = loadAccounts();
    var usedNames = {};
    Object.keys(acc).forEach(function (id) {
      if (acc[id] && acc[id].displayName) usedNames[acc[id].displayName.toLowerCase()] = true;
    });
    var suffixes = ['_' + (10 + Math.floor(Math.random() * 89)), '_' + (100 + Math.floor(Math.random() * 899)), '_go', '_pro', '_en', '_26'];
    var out = [];
    for (var i = 0; i < suffixes.length && out.length < 3; i++) {
      var cand = (base + suffixes[i]).slice(0, 20);
      var lc = cand.toLowerCase();
      if (!isReservedNick(lc) && !usedNames[lc] && out.indexOf(cand) === -1) out.push(cand);
    }
    return out;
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

  function generateRecoveryKey() {
    var bytes = crypto.getRandomValues(new Uint8Array(16));
    var chars = '';
    for (var i = 0; i < 16; i++) chars += REC_ALPHABET[bytes[i] % REC_ALPHABET.length];
    return 'SNAKE-' + chars.slice(0, 4) + '-' + chars.slice(4, 8) + '-' + chars.slice(8, 12) + '-' + chars.slice(12, 16);
  }

  function normalizeRecoveryKey(raw) {
    return String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
  }

  async function deriveAccountId(cleanNick) {
    var enc = new TextEncoder();
    var idBuf = await crypto.subtle.digest('SHA-256', enc.encode('snakespeak:id:v1:' + cleanNick));
    return hex(idBuf).slice(0, 32);
  }

  async function deriveKeys(cleanNick, password) {
    var enc = new TextEncoder();
    var accountId = await deriveAccountId(cleanNick);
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

  async function deriveRecoveryKeys(cleanNick, recoveryKey) {
    var enc = new TextEncoder();
    var norm = normalizeRecoveryKey(recoveryKey);
    var baseKey = await crypto.subtle.importKey('raw', enc.encode(norm), 'PBKDF2', false, ['deriveBits', 'deriveKey']);
    var recBits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: enc.encode('snakespeak:rec-auth:v1:' + cleanNick), iterations: 120000, hash: 'SHA-256' },
      baseKey, 256
    );
    var recAesKey = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: enc.encode('snakespeak:rec-aes:v1:' + cleanNick), iterations: 120000, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
    return { recoveryHash: hex(recBits), recAesKey: recAesKey };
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

  function hasLocalProfile() {
    return Object.keys(loadAccounts()).length >= 1;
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
    var bucket = mode === 'register' ? 'register' : 'login';
    checkRateLimit(bucket);

    var v = validateNick(nick);
    if (!v.ok) throw new Error(v.msg);
    if (String(password || '').length < 6) throw new Error('Пароль должен быть не короче 6 символов.');

    var acc = loadAccounts();
    var accIds = Object.keys(acc);

    if (mode === 'register') {
      // Строго 1 локальный профиль на браузер/устройство
      if (accIds.length >= 1) {
        throw makeErr(
          'На этом устройстве уже сохранён 1 профиль. Войдите в него или сначала удалите его с этого устройства.',
          'LOCAL_LIMIT'
        );
      }
      // Единый нейтральный отказ для зарезервированных и занятых ников (anti-enumeration)
      if (isReservedNick(v.clean)) {
        recordFailedAttempt('register');
        throw makeErr('Этот ник недоступен — выберите другой', 'NICK_UNAVAILABLE', { suggestions: suggestNicks(v.display) });
      }
    }

    var keys = await deriveKeys(v.clean, password);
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
          if (mode === 'register') {
            recordFailedAttempt('register');
            throw makeErr('Этот ник недоступен — выберите другой', 'NICK_UNAVAILABLE', { suggestions: suggestNicks(v.display) });
          }
          var data = await r.json();
          if (data && data.blob) {
            var cloudState = await decryptJson(keys.aesKey, data.blob);
            acc[keys.accountId] = Object.assign(existing || {}, { displayName: v.display, authHash: keys.authHash, updatedAt: Date.now() });
            saveAccounts(acc);
            clearRateLimit(bucket);
            activeCrypto = { accountId: keys.accountId, authHash: keys.authHash, aesKey: keys.aesKey, displayName: v.display };
            setSession({ accountId: keys.accountId, displayName: v.display, isGuest: false });
            return { state: cloudState, source: 'cloud', displayName: v.display };
          }
        } else if (r.status === 401) {
          recordFailedAttempt(bucket);
          if (mode === 'register') {
            throw makeErr('Этот ник недоступен — выберите другой', 'NICK_UNAVAILABLE', { suggestions: suggestNicks(v.display) });
          }
          throw new Error('Неверный ник или пароль');
        } else if (r.status === 429) {
          throw new Error('Слишком много попыток. Подождите 15 минут.');
        }
      } catch (err) {
        if (err && (err.code === 'NICK_UNAVAILABLE' || /Неверный ник|Слишком много/.test(err.message))) throw err;
      }
    }

    if (mode === 'register') {
      if (existing) {
        recordFailedAttempt('register');
        throw makeErr('Этот ник недоступен — выберите другой', 'NICK_UNAVAILABLE', { suggestions: suggestNicks(v.display) });
      }
      var dekB64 = b64e(crypto.getRandomValues(new Uint8Array(32)));
      var recoveryKey = generateRecoveryKey();
      var recKeys = await deriveRecoveryKeys(v.clean, recoveryKey);
      var wrappedByPass = await encryptJson(keys.aesKey, { dek: dekB64 });
      var wrappedByRecovery = await encryptJson(recKeys.recAesKey, { dek: dekB64 });

      acc[keys.accountId] = {
        displayName: v.display,
        authHash: keys.authHash,
        recoveryHash: recKeys.recoveryHash,
        wrappedByPass: wrappedByPass,
        wrappedByRecovery: wrappedByRecovery,
        updatedAt: Date.now()
      };
      saveAccounts(acc);
      clearRateLimit('register');
      activeCrypto = { accountId: keys.accountId, authHash: keys.authHash, aesKey: keys.aesKey, displayName: v.display };
      setSession({ accountId: keys.accountId, displayName: v.display, isGuest: false });
      saveProfileState(keys.accountId, fallbackState);
      if (syncUrl) pushToCloud(fallbackState);
      return { state: fallbackState, source: 'created', displayName: v.display, recoveryKey: recoveryKey };
    }

    // 2. Вход в локальный профиль — единая ошибка входа (CISO)
    if (!existing || existing.authHash !== keys.authHash) {
      recordFailedAttempt('login');
      throw new Error('Неверный ник или пароль');
    }
    clearRateLimit('login');
    activeCrypto = { accountId: keys.accountId, authHash: keys.authHash, aesKey: keys.aesKey, displayName: existing.displayName };
    setSession({ accountId: keys.accountId, displayName: existing.displayName, isGuest: false });
    return { state: loadProfileState(keys.accountId) || fallbackState, source: 'local', displayName: existing.displayName };
  }

  async function resetPasswordWithRecovery(nick, recoveryKey, newPassword) {
    checkRateLimit('recovery');
    var v = validateNick(nick);
    if (!v.ok) throw new Error(v.msg);
    var normRec = normalizeRecoveryKey(recoveryKey);
    if (!normRec || normRec.length < 16) {
      recordFailedAttempt('recovery');
      throw new Error('Неверный ник или ключ восстановления');
    }
    if (String(newPassword || '').length < 6) {
      throw new Error('Новый пароль должен быть не короче 6 символов.');
    }

    var accountId = await deriveAccountId(v.clean);
    var acc = loadAccounts();
    var existing = acc[accountId];
    var recKeys = await deriveRecoveryKeys(v.clean, normRec);

    if (!existing || !existing.recoveryHash || existing.recoveryHash !== recKeys.recoveryHash || !existing.wrappedByRecovery) {
      recordFailedAttempt('recovery');
      throw new Error('Неверный ник или ключ восстановления');
    }

    var unwrapped;
    try {
      unwrapped = await decryptJson(recKeys.recAesKey, existing.wrappedByRecovery);
    } catch (e) {
      recordFailedAttempt('recovery');
      throw new Error('Неверный ник или ключ восстановления');
    }

    var newKeys = await deriveKeys(v.clean, newPassword);
    var newWrappedByPass = await encryptJson(newKeys.aesKey, { dek: unwrapped.dek });

    existing.authHash = newKeys.authHash;
    existing.wrappedByPass = newWrappedByPass;
    existing.updatedAt = Date.now();
    acc[accountId] = existing;
    saveAccounts(acc);
    clearRateLimit('recovery');
    clearRateLimit('login');

    activeCrypto = { accountId: accountId, authHash: newKeys.authHash, aesKey: newKeys.aesKey, displayName: existing.displayName };
    setSession({ accountId: accountId, displayName: existing.displayName, isGuest: false });
    return { state: loadProfileState(accountId), displayName: existing.displayName, source: 'recovered' };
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
    var acc = loadAccounts();
    var accIds = Object.keys(acc);
    if (accIds.length >= 1 && !acc[keys.accountId]) {
      throw makeErr('На этом устройстве уже сохранён другой профиль. Сначала удалите его с устройства.', 'LOCAL_LIMIT');
    }
    var dec;
    try { dec = await decryptJson(keys.aesKey, payload.b); }
    catch (e) { throw new Error('Неверный ник или пароль'); }
    acc[keys.accountId] = Object.assign(acc[keys.accountId] || {}, { displayName: dec.n, authHash: keys.authHash, updatedAt: Date.now() });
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
    hasLocalProfile: hasLocalProfile,
    suggestNicks: suggestNicks,
    getSession: getSession,
    setSession: setSession,
    registerOrLogin: registerOrLogin,
    resetPasswordWithRecovery: resetPasswordWithRecovery,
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
