/* SnakeSpeak v2.4 (?v=13) — облачная синхронизация Zero-PII (Cloudflare Workers + KV, DEK AES-256-GCM).
   SnakeSpeak v2.3 (?v=11) — Вход «Ник + пароль» без ПДн:
   - строго 1 локальный профиль на браузер/устройство;
   - Recovery Key (SNAKE-XXXX-XXXX-XXXX-XXXX) с двойной обёрткой DEK (PBKDF2 + AES-256-GCM);
   - чистый уникальный ник с нейтральным отказом (anti-enumeration), предложениями и rate-limit;
   - код переноса SS1 и опциональное облако Cloudflare KV. */
window.SnakeAuth = (function () {
  var ACCOUNTS_KEY = 'snakespeak_accounts_v1';
  var SESSION_KEY = 'snakespeak_session_v1';
  var CLOUD_URL_KEY = 'snakespeak_cloud_url_v1';
  var RL_KEY = 'snakespeak_auth_rl_v1';
  var DEFAULT_SYNC_URL = 'https://snakespeak-sync.maximruzanov.workers.dev';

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

  var activeCrypto = null; // { accountId, authHash, dekKey, displayName }

  async function importDek(dekB64) {
    return crypto.subtle.importKey('raw', b64d(dekB64), { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
  }

  // После перезагрузки страницы восстанавливаем ключ синхронизации из локальной записи профиля
  async function restoreActiveCrypto() {
    if (activeCrypto) return activeCrypto;
    var sess = getSession();
    if (!sess || !sess.accountId || sess.isGuest) return null;
    var e = loadAccounts()[sess.accountId];
    if (!e || !e.cloudDek || !e.authHash) return null;
    try {
      activeCrypto = { accountId: sess.accountId, authHash: e.authHash, dekKey: await importDek(e.cloudDek), displayName: e.displayName };
    } catch (err) { activeCrypto = null; }
    return activeCrypto;
  }

  function neutralNickErr(display) {
    recordFailedAttempt('register');
    return makeErr('Этот ник недоступен — выберите другой', 'NICK_UNAVAILABLE', { suggestions: suggestNicks(display) });
  }
  function localLimitErr() {
    return makeErr('На этом устройстве уже сохранён другой профиль. Войдите в него или сначала удалите его с этого устройства в разделе «Профиль».', 'LOCAL_LIMIT');
  }
  function assertLocalSlot(accountId) {
    var acc = loadAccounts();
    var ids = Object.keys(acc);
    if (ids.length >= 1 && !acc[accountId]) throw localLimitErr();
  }
  function storeAccount(accountId, fields) {
    var acc = loadAccounts();
    acc[accountId] = Object.assign(acc[accountId] || {}, fields, { updatedAt: Date.now() });
    saveAccounts(acc);
    return acc[accountId];
  }
  function activate(accountId, authHash, dekKey, displayName) {
    activeCrypto = dekKey ? { accountId: accountId, authHash: authHash, dekKey: dekKey, displayName: displayName } : null;
    setSession({ accountId: accountId, displayName: displayName, isGuest: false });
  }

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
      if (isReservedNick(v.clean)) throw neutralNickErr(v.display);
    }

    var keys = await deriveKeys(v.clean, password);
    var existing = acc[keys.accountId];
    var syncUrl = getSyncUrl();

    // ---------- Регистрация: DEK + две обёртки, создание записи в облаке (X-Create) ----------
    if (mode === 'register') {
      if (existing) throw neutralNickErr(v.display);
      var rawDek = crypto.getRandomValues(new Uint8Array(32));
      var dekB64 = b64e(rawDek);
      var dekKey = await importDek(dekB64);
      var recoveryKey = generateRecoveryKey();
      var recKeys = await deriveRecoveryKeys(v.clean, recoveryKey);
      var wrappedByPass = await encryptJson(keys.aesKey, { dek: dekB64 });
      var wrappedByRecovery = await encryptJson(recKeys.recAesKey, { dek: dekB64 });
      var cloudOk = false;

      if (syncUrl) {
        var resp = null;
        try {
          resp = await fetch(syncUrl + '/sync/' + keys.accountId, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'X-Auth-Proof': keys.authHash, 'X-Create': '1' },
            body: JSON.stringify({
              blob: await encryptJson(dekKey, fallbackState),
              wrappedByPass: wrappedByPass,
              wrappedByRecovery: wrappedByRecovery,
              recoveryProof: recKeys.recoveryHash,
              displayName: v.display
            })
          });
        } catch (netErr) { resp = null; } // нет сети — создадим локально и досинхронизируем позже
        if (resp) {
          if (resp.status === 409 || resp.status === 401) throw neutralNickErr(v.display);
          if (resp.status === 429) throw makeErr('Слишком много попыток. Подождите 15 минут.', 'RATE_LIMIT');
          cloudOk = resp.ok;
        }
      }

      storeAccount(keys.accountId, {
        displayName: v.display,
        authHash: keys.authHash,
        recoveryHash: recKeys.recoveryHash,
        wrappedByPass: wrappedByPass,
        wrappedByRecovery: wrappedByRecovery,
        cloudDek: dekB64,
        cloudPending: !!syncUrl && !cloudOk
      });
      clearRateLimit('register');
      activate(keys.accountId, keys.authHash, dekKey, v.display);
      saveProfileState(keys.accountId, fallbackState);
      return { state: fallbackState, source: 'created', displayName: v.display, recoveryKey: recoveryKey, cloud: cloudOk };
    }

    // ---------- Вход: сначала облако (работает на любом новом устройстве) ----------
    if (accIds.length >= 1 && !existing) throw localLimitErr();

    if (syncUrl) {
      var r = null;
      try {
        r = await fetch(syncUrl + '/sync/' + keys.accountId, { method: 'GET', headers: { 'X-Auth-Proof': keys.authHash } });
      } catch (netErr) { r = null; }
      if (r && r.status === 200) {
        var data = await r.json();
        var cloudDekB64, cloudState;
        try {
          cloudDekB64 = (await decryptJson(keys.aesKey, data.wrappedByPass)).dek;
          var cloudDekKey = await importDek(cloudDekB64);
          cloudState = await decryptJson(cloudDekKey, data.blob);
        } catch (e) {
          recordFailedAttempt('login');
          throw new Error('Неверный ник или пароль');
        }
        assertLocalSlot(keys.accountId);
        var dn = data.displayName || (existing && existing.displayName) || v.display;
        storeAccount(keys.accountId, {
          displayName: dn,
          authHash: keys.authHash,
          wrappedByPass: data.wrappedByPass,
          wrappedByRecovery: data.wrappedByRecovery,
          cloudDek: cloudDekB64,
          cloudPending: false
        });
        saveProfileState(keys.accountId, cloudState);
        clearRateLimit('login');
        activate(keys.accountId, keys.authHash, cloudDekKey, dn);
        return { state: cloudState, source: 'cloud', displayName: dn };
      }
      if (r && r.status === 429) throw makeErr('Слишком много попыток. Подождите 15 минут.', 'RATE_LIMIT');
      if (r && r.status === 401 && !(existing && existing.authHash === keys.authHash)) {
        recordFailedAttempt('login');
        throw new Error('Неверный ник или пароль');
      }
      // 401 при совпадающем локальном профиле = профиль создан до облака → вход локально и перенос в облако
    }

    // ---------- Локальный вход (офлайн или миграция профиля, созданного до облака) ----------
    if (!existing || existing.authHash !== keys.authHash) {
      recordFailedAttempt('login');
      throw new Error('Неверный ник или пароль');
    }
    clearRateLimit('login');
    var localDekKey = null;
    try {
      if (!existing.cloudDek && existing.wrappedByPass) {
        var legacyDek = (await decryptJson(keys.aesKey, existing.wrappedByPass)).dek;
        existing = storeAccount(keys.accountId, { cloudDek: legacyDek, cloudPending: !!syncUrl });
      }
      if (existing.cloudDek) localDekKey = await importDek(existing.cloudDek);
    } catch (e) { localDekKey = null; }
    activate(keys.accountId, keys.authHash, localDekKey, existing.displayName);
    var localState = loadProfileState(keys.accountId) || fallbackState;
    if (syncUrl && existing.cloudPending && localDekKey) pushToCloud(localState, true);
    return { state: localState, source: 'local', displayName: existing.displayName };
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
    assertLocalSlot(accountId);
    var acc = loadAccounts();
    var existing = acc[accountId];
    var recKeys = await deriveRecoveryKeys(v.clean, normRec);
    var syncUrl = getSyncUrl();
    var localRecOk = !!(existing && existing.recoveryHash && existing.recoveryHash === recKeys.recoveryHash && existing.wrappedByRecovery);

    // ---------- Облачное восстановление (работает на любом устройстве) ----------
    if (syncUrl) {
      var r = null;
      try {
        r = await fetch(syncUrl + '/recover/' + accountId, { method: 'GET', headers: { 'X-Recovery-Proof': recKeys.recoveryHash } });
      } catch (netErr) { r = null; }
      if (r && r.status === 200) {
        var data = await r.json();
        var dekB64;
        try { dekB64 = (await decryptJson(recKeys.recAesKey, data.wrappedByRecovery)).dek; }
        catch (e) { recordFailedAttempt('recovery'); throw new Error('Неверный ник или ключ восстановления'); }
        var newKeys = await deriveKeys(v.clean, newPassword);
        var newWrappedByPass = await encryptJson(newKeys.aesKey, { dek: dekB64 });
        var pr = await fetch(syncUrl + '/recover/' + accountId, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Recovery-Proof': recKeys.recoveryHash },
          body: JSON.stringify({ newProof: newKeys.authHash, wrappedByPass: newWrappedByPass })
        });
        if (!pr.ok) {
          if (pr.status === 429) throw makeErr('Слишком много попыток. Подождите 15 минут.', 'RATE_LIMIT');
          recordFailedAttempt('recovery');
          throw new Error('Неверный ник или ключ восстановления');
        }
        var pdata = await pr.json();
        var dekKey = await importDek(dekB64);
        var cloudState = await decryptJson(dekKey, pdata.blob || data.blob);
        var dn = pdata.displayName || data.displayName || (existing && existing.displayName) || v.display;
        storeAccount(accountId, {
          displayName: dn,
          authHash: newKeys.authHash,
          recoveryHash: recKeys.recoveryHash,
          wrappedByPass: newWrappedByPass,
          wrappedByRecovery: data.wrappedByRecovery,
          cloudDek: dekB64,
          cloudPending: false
        });
        saveProfileState(accountId, cloudState);
        clearRateLimit('recovery');
        clearRateLimit('login');
        activate(accountId, newKeys.authHash, dekKey, dn);
        return { state: cloudState, displayName: dn, source: 'recovered' };
      }
      if (r && r.status === 429) throw makeErr('Слишком много попыток. Подождите 15 минут.', 'RATE_LIMIT');
      if (r && r.status === 401 && !localRecOk) {
        recordFailedAttempt('recovery');
        throw new Error('Неверный ник или ключ восстановления');
      }
    }

    // ---------- Локальное восстановление (офлайн / профиль ещё не в облаке) ----------
    if (!localRecOk) {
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
    var nk = await deriveKeys(v.clean, newPassword);
    var nWrapped = await encryptJson(nk.aesKey, { dek: unwrapped.dek });
    existing = storeAccount(accountId, { authHash: nk.authHash, wrappedByPass: nWrapped, cloudDek: unwrapped.dek });
    clearRateLimit('recovery');
    clearRateLimit('login');
    activate(accountId, nk.authHash, await importDek(unwrapped.dek), existing.displayName);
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
  var pendingState = null;
  // Шифруем прогресс ключом DEK и отправляем в облако: короткий debounce (~400 мс) или сразу (immediate)
  function pushToCloud(st, immediate) {
    if (!getSyncUrl() || !st) return Promise.resolve(false);
    pendingState = st;
    clearTimeout(syncTimer);
    if (immediate) return flushCloud();
    return new Promise(function (resolve) {
      syncTimer = setTimeout(function () { flushCloud().then(resolve); }, 400);
    });
  }
  async function flushCloud() {
    var st = pendingState;
    pendingState = null;
    var url = getSyncUrl();
    if (!st || !url) return false;
    var ac = await restoreActiveCrypto();
    if (!ac) return false;
    try {
      var entry = loadAccounts()[ac.accountId] || {};
      var body = { blob: await encryptJson(ac.dekKey, st) };
      if (entry.cloudPending && entry.wrappedByPass && entry.wrappedByRecovery && entry.recoveryHash) {
        body.wrappedByPass = entry.wrappedByPass;
        body.wrappedByRecovery = entry.wrappedByRecovery;
        body.recoveryProof = entry.recoveryHash;
        body.displayName = entry.displayName;
      }
      var r = await fetch(url + '/sync/' + ac.accountId, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'X-Auth-Proof': ac.authHash },
        body: JSON.stringify(body)
      });
      if (r.ok && entry.cloudPending) storeAccount(ac.accountId, { cloudPending: false });
      return r.ok;
    } catch (e) { return false; }
  }
  // Немедленно отправить отложенные изменения (при уходе со страницы)
  try {
    window.addEventListener('pagehide', function () { if (pendingState) { clearTimeout(syncTimer); flushCloud(); } });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden' && pendingState) { clearTimeout(syncTimer); flushCloud(); }
    });
  } catch (e) {}

  // Удалить профиль из облака (нужны ник + текущий пароль)
  async function deleteCloudProfile(nick, password) {
    var url = getSyncUrl();
    if (!url) return false;
    var v = validateNick(nick);
    if (!v.ok) throw new Error(v.msg);
    var keys = await deriveKeys(v.clean, password);
    var r = await fetch(url + '/sync/' + keys.accountId, { method: 'DELETE', headers: { 'X-Auth-Proof': keys.authHash } });
    if (r.status === 401) throw new Error('Неверный ник или пароль');
    return r.ok;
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
    activeCrypto = null;
    setSession({ accountId: keys.accountId, displayName: dec.n, isGuest: false });
    await restoreActiveCrypto();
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
    deleteCloudProfile: deleteCloudProfile,
    exportTransferCode: exportTransferCode,
    importTransferCode: importTransferCode,
    logout: logout,
    forgetProfile: forgetProfile,
    getSyncUrl: getSyncUrl,
    setSyncUrl: setSyncUrl
  };
})();
