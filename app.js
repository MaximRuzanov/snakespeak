/* app.js — SnakeSpeak v2.3 (?v=6): 100dvh без скролла, ⚡/❤️ экономика, 10 клипов/час, Vosk-чипсы, вход без ПДн */
(function () {
  'use strict';

  var DATA = window.LQ_DATA;
  var V2 = window.LQ_V2 || { DIALOGUES: [], VIDEO_CLIPS: [] };
  var AUDIO_MAP = window.LQ_AUDIO_MAP || {};
  var AUTH = window.SnakeAuth;
  var LEVEL_ORDER = ['A0', 'A1', 'A2', 'B1'];

  var ENERGY_MAX = 35;
  var ENERGY_REGEN_MS = 2 * 60 * 1000;      // +1 ⚡ раз в 2 минуты
  var ENERGY_BLITZ_GAIN = 3;                // Блиц змейки: +3 ⚡
  var ENERGY_DRILL_GAIN = 2;                // Работа над ошибками: +2 ⚡
  var ENERGY_BONUS_CAP_24H = 70;            // макс 70 доп. ⚡ за 24 ч
  var HEARTS_MAX = 5;
  var HEART_REGEN_MS = 60 * 60 * 1000;      // +1 ❤️ каждый час
  var HEART_CAP_24H = 5;                    // макс 5 ❤️ ручным восстановлением за 24 ч
  var DAY_MS = 24 * 60 * 60 * 1000;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s || '').replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function fmtMMSS(ms) {
    var sec = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(sec / 60);
    var s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }
  function fmtHHMM(ms) {
    var sec = Math.max(0, Math.ceil(ms / 1000));
    var h = Math.floor(sec / 3600);
    var m = Math.floor((sec % 3600) / 60);
    var s = sec % 60;
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  /* ==================== Белая змейка (4 арта WebP) ==================== */
  var SNAKE_FILES = {
    greet: 'img/snake-idle.webp', idle: 'img/snake-idle.webp',
    happy: 'img/snake-happy.webp',
    support: 'img/snake-oops.webp', oops: 'img/snake-oops.webp',
    scholar: 'img/snake-smart.webp', smart: 'img/snake-smart.webp'
  };
  function snakeImg(mood, size, round) {
    var sz = size || 64;
    var m = mood || 'idle';
    var src = SNAKE_FILES[m] || SNAKE_FILES.idle;
    var cls = 'snake-img mood-' + (m === 'greet' ? 'idle' : m === 'support' ? 'oops' : m === 'scholar' ? 'smart' : m) + (round ? ' round' : '');
    return '<img src="' + src + '" width="' + sz + '" height="' + sz + '" class="' + cls + '" alt="Белая змейка SnakeSpeak" loading="eager">';
  }

  /* ==================== Состояние, профили и таймеры ⚡ / ❤️ ==================== */
  function defaultState() {
    var dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    var now = Date.now();
    return {
      level: 'A0',
      xp: 0,
      streak: 0,
      lastDay: '',
      energy: ENERGY_MAX,
      energyTs: now,
      energyBonusLog: [],
      hearts: HEARTS_MAX,
      heartsTs: now,
      heartRestoreLog: [],
      completed: {},
      doneSituations: {},
      doneVideos: {},
      mistakes: [],
      srs: {},
      theme: dark ? 'dark' : 'light',
      soundOn: true,
      onboarded: false,
      audioSkipUntil: 0,
      filterLevel: 'ALL',
      cinemaCat: 'all'
    };
  }

  function currentAccountId() {
    var s = AUTH ? AUTH.getSession() : null;
    return s && s.accountId ? s.accountId : null;
  }

  function loadState() {
    var accId = currentAccountId();
    var raw = AUTH ? AUTH.loadProfileState(accId) : null;
    if (!raw) {
      try {
        var legacy = localStorage.getItem('lq.state.v1');
        if (legacy) raw = JSON.parse(legacy);
      } catch (e) {}
    }
    var st = Object.assign(defaultState(), raw || {});
    if (typeof st.energy !== 'number' || isNaN(st.energy)) st.energy = ENERGY_MAX;
    if (!st.energyTs) st.energyTs = Date.now();
    if (typeof st.hearts !== 'number' || isNaN(st.hearts)) st.hearts = HEARTS_MAX;
    if (!st.heartsTs) st.heartsTs = Date.now();
    if (!Array.isArray(st.heartRestoreLog)) st.heartRestoreLog = [];
    if (!Array.isArray(st.energyBonusLog)) st.energyBonusLog = [];
    return st;
  }

  var state = loadState();

  function saveState() {
    var accId = currentAccountId();
    if (AUTH) {
      AUTH.saveProfileState(accId, state);
      if (accId) AUTH.pushToCloud(state);
    } else {
      try { localStorage.setItem('lq.state.v1', JSON.stringify(state)); } catch (e) {}
    }
  }

  function tickEconomy() {
    var now = Date.now();
    var changed = false;

    if (state.energy < ENERGY_MAX) {
      var eGain = Math.floor((now - (state.energyTs || now)) / ENERGY_REGEN_MS);
      if (eGain > 0) {
        state.energy = Math.min(ENERGY_MAX, state.energy + eGain);
        state.energyTs = state.energy >= ENERGY_MAX ? now : (state.energyTs + eGain * ENERGY_REGEN_MS);
        changed = true;
      }
    } else {
      state.energyTs = now;
    }

    if (state.hearts < HEARTS_MAX) {
      var hGain = Math.floor((now - (state.heartsTs || now)) / HEART_REGEN_MS);
      if (hGain > 0) {
        state.hearts = Math.min(HEARTS_MAX, state.hearts + hGain);
        state.heartsTs = state.hearts >= HEARTS_MAX ? now : (state.heartsTs + hGain * HEART_REGEN_MS);
        changed = true;
      }
    } else {
      state.heartsTs = now;
    }

    var beforeLog = state.heartRestoreLog.length;
    state.heartRestoreLog = state.heartRestoreLog.filter(function (ts) { return now - ts < DAY_MS; });
    if (state.heartRestoreLog.length !== beforeLog) changed = true;

    if (changed) {
      saveState();
      renderTopbar();
    }
  }

  function spendEnergy(cost) {
    tickEconomy();
    if (cost <= 0) return true;
    if (state.energy < cost) {
      openEnergyModal(cost);
      return false;
    }
    if (state.energy >= ENERGY_MAX) state.energyTs = Date.now();
    state.energy = Math.max(0, state.energy - cost);
    saveState();
    renderTopbar();
    return true;
  }

  function bonusEnergyUsed24h() {
    var now = Date.now();
    state.energyBonusLog = (state.energyBonusLog || []).filter(function (e) {
      return e && typeof e.ts === 'number' && typeof e.amt === 'number' && e.amt > 0 && (now - e.ts < DAY_MS);
    });
    return state.energyBonusLog.reduce(function (sum, e) { return sum + e.amt; }, 0);
  }

  function bonusEnergyUnlockIn() {
    if (!state.energyBonusLog || !state.energyBonusLog.length) return '';
    var oldest = state.energyBonusLog.reduce(function (m, e) { return Math.min(m, e.ts); }, Date.now());
    return fmtHHMM(DAY_MS - (Date.now() - oldest));
  }

  function grantBonusEnergy(amount) {
    tickEconomy();
    var used = bonusEnergyUsed24h();
    var remain = Math.max(0, ENERGY_BONUS_CAP_24H - used);
    var gain = Math.min(amount, remain);
    if (gain <= 0) return 0;
    state.energy = Math.min(ENERGY_MAX, state.energy + gain);
    if (state.energy >= ENERGY_MAX) state.energyTs = Date.now();
    state.energyBonusLog.push({ ts: Date.now(), amt: gain });
    saveState();
    renderTopbar();
    return gain;
  }

  function addEnergy(amount) {
    return grantBonusEnergy(amount);
  }

  function loseHeart() {
    tickEconomy();
    if (state.hearts >= HEARTS_MAX) state.heartsTs = Date.now();
    state.hearts = Math.max(0, state.hearts - 1);
    saveState();
    renderTopbar();
  }

  function manualHeartsUsed24h() {
    var now = Date.now();
    state.heartRestoreLog = (state.heartRestoreLog || []).filter(function (ts) { return now - ts < DAY_MS; });
    return state.heartRestoreLog.length;
  }

  function grantManualHeart() {
    tickEconomy();
    if (manualHeartsUsed24h() >= HEART_CAP_24H) return false;
    state.hearts = Math.min(HEARTS_MAX, state.hearts + 1);
    if (state.hearts >= HEARTS_MAX) state.heartsTs = Date.now();
    state.heartRestoreLog.push(Date.now());
    saveState();
    renderTopbar();
    return true;
  }

  function unitEnergyCost(unit) {
    return unit && unit.level === 'B1' ? 5 : 3;
  }

  /* ==================== Нейроозвучка edge-tts (.mp3) + фолбэк ==================== */
  var currentAudio = null;
  var audioCtx = null;

  function chime(ok) {
    if (!state.soundOn) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var now = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = ok ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(ok ? 523.25 : 260, now);
      osc.frequency.exponentialRampToValueAtTime(ok ? 783.99 : 196, now + 0.14);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.23);
    } catch (e) {}
  }

  function speakFallbackTTS(text, slow) {
    if (!text || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = slow ? 0.68 : 0.96;
      var voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      var enVoice = voices.find(function (v) { return /^en(-|_)/i.test(v.lang); });
      if (enVoice) u.voice = enVoice;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  function speak(text, slow) {
    if (!text) return;
    if (currentAudio) { try { currentAudio.pause(); currentAudio.currentTime = 0; } catch (e) {} currentAudio = null; }
    var key = String(text).toLowerCase().trim();
    var file = AUDIO_MAP[key];
    if (file) {
      try {
        var a = new Audio(file);
        a.playbackRate = slow ? 0.72 : 1.0;
        currentAudio = a;
        var pr = a.play();
        if (pr && pr.catch) pr.catch(function () { speakFallbackTTS(text, slow); });
        return;
      } catch (e) {}
    }
    speakFallbackTTS(text, slow);
  }

  function normText(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[’'`]/g, "'")
      .replace(/\bdon't\b/g, 'do not').replace(/\bdoesn't\b/g, 'does not').replace(/\bdidn't\b/g, 'did not')
      .replace(/\bi'm\b/g, 'i am').replace(/\bwe're\b/g, 'we are').replace(/\bwe'll\b/g, 'we will')
      .replace(/\bi'll\b/g, 'i will').replace(/\bthat's\b/g, 'that is').replace(/\blet's\b/g, 'let us')
      .replace(/\bi'd\b/g, 'i would').replace(/\bcan't\b/g, 'cannot')
      .replace(/[^a-zа-яё0-9\s]/gi, ' ').replace(/\s+/g, ' ').trim();
  }

  function bumpStreak() {
    var td = todayKey();
    if (state.lastDay === td) return;
    state.streak = (state.streak || 0) + 1;
    state.lastDay = td;
  }

  function addWordsToSrs(unit) {
    if (!unit || !unit.words) return;
    unit.words.forEach(function (w) {
      if (!state.srs[w.en]) state.srs[w.en] = { en: w.en, ru: w.ru, tr: w.tr || '', strength: 1, nextTs: Date.now() + 86400000 };
    });
  }

  /* ==================== Тема, шапка и навигация ==================== */
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme === 'dark' ? 'dark' : 'light');
  }
  function isGuestMode() {
    var s = AUTH ? AUTH.getSession() : null;
    return !s || !!s.isGuest;
  }

  function openGuestLockModal(featureName) {
    var hasLoc = AUTH && AUTH.hasLocalProfile ? AUTH.hasLocalProfile() : false;
    openModal(
      '<div style="text-align:center">' + snakeImg('smart', 72, true) +
        '<div class="guest-lock-badge">🔒 Доступно с профилем</div>' +
        '<h2 class="snake-scale-text" style="margin:4px 0 6px">' + esc(featureName) + '</h2>' +
        '<p class="muted" style="margin:0 0 12px;font-size:.88rem">В гостевом режиме открыты <b>1-й урок A0</b> и <b>Тест уровня</b>. Создайте бесплатный профиль за 30 секунд (без почты и ПДн), чтобы открыть все разделы и сохранить прогресс.</p>' +
      '</div>' +
      '<div class="modal-actions">' +
        (!hasLoc ? '<button type="button" id="glRegBtn" class="btn3d green full">Создать профиль (ник + пароль)</button>' : '') +
        '<button type="button" id="glLoginBtn" class="btn3d ' + (hasLoc ? 'green' : 'blue') + ' full">Войти в профиль</button>' +
        '<button type="button" id="glCloseBtn" class="btn3d full">Остаться гостем</button>' +
      '</div>'
    );
    if ($('glRegBtn')) $('glRegBtn').onclick = function () { openAuthModal('register'); };
    $('glLoginBtn').onclick = function () { openAuthModal('login'); };
    $('glCloseBtn').onclick = closeModal;
  }

  function renderGuestLockedView(el, title, desc) {
    var hasLoc = AUTH && AUTH.hasLocalProfile ? AUTH.hasLocalProfile() : false;
    el.innerHTML =
      '<div class="card guest-lock-card">' +
        snakeImg('smart', 84, true) +
        '<div class="guest-lock-badge">🔒 Гостевой режим</div>' +
        '<h2 class="snake-scale-text" style="margin:6px 0">' + esc(title) + '</h2>' +
        '<p class="muted" style="margin:0 0 14px;font-size:.9rem">' + esc(desc) + '</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">' +
          (!hasLoc ? '<button type="button" class="btn3d green" data-glock="register">Создать профиль (без ПДн)</button>' : '') +
          '<button type="button" class="btn3d ' + (hasLoc ? 'green' : 'blue') + '" data-glock="login">Войти</button>' +
        '</div>' +
      '</div>';
    el.querySelectorAll('[data-glock]').forEach(function (b) {
      b.onclick = function () { openAuthModal(b.getAttribute('data-glock')); };
    });
  }

  function renderTopbar() {
    if ($('topLevel')) $('topLevel').textContent = state.level;
    if ($('topStreak')) $('topStreak').textContent = String(state.streak || 0);
    if ($('topEnergy')) $('topEnergy').textContent = state.energy + '/' + ENERGY_MAX;
    if ($('topHearts')) $('topHearts').textContent = String(state.hearts);
    var gb = $('guestBanner');
    if (gb) {
      var guest = isGuestMode();
      gb.hidden = !guest;
      if (guest && $('guestBannerBtn')) {
        var hasLoc = AUTH && AUTH.hasLocalProfile ? AUTH.hasLocalProfile() : false;
        $('guestBannerBtn').textContent = hasLoc
          ? '👤 Гостевой режим · Войти в профиль →'
          : '👤 Гостевой режим · Создать профиль →';
      }
    }
  }

  var currentView = 'path';
  function showView(v) {
    currentView = v;
    tickEconomy();
    ['path', 'situations', 'cinema', 'review', 'profile'].forEach(function (name) {
      var node = $('view-' + name);
      if (node) node.hidden = name !== v;
    });
    document.querySelectorAll('.nav-btn').forEach(function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-view') === v);
    });
    if (v === 'path') renderPath();
    else if (v === 'situations') renderSituations();
    else if (v === 'cinema') renderCinema();
    else if (v === 'review') renderReview();
    else renderProfile();
  }

  /* ==================== Модалки ⚡ Энергии и ❤️ Жизней ==================== */
  var activeLiveModal = null;

  function openEnergyModal(neededCost) {
    tickEconomy();
    var used = bonusEnergyUsed24h();
    var locked = used >= ENERGY_BONUS_CAP_24H;
    var unlockIn = locked ? bonusEnergyUnlockIn() : '';
    var nextIn = state.energy < ENERGY_MAX ? fmtMMSS(Math.max(0, ENERGY_REGEN_MS - (Date.now() - state.energyTs))) : 'Полный заряд';
    var warn = neededCost ? '<p class="auth-err" style="margin:0 0 8px">Для этого задания нужно ' + neededCost + ' ⚡, а сейчас у вас ' + state.energy + ' ⚡.</p>' : '';
    var capWarn = locked
      ? '<p class="auth-err" style="margin:0 0 10px">Суточный лимит доп. энергии исчерпан (' + ENERGY_BONUS_CAP_24H + ' / ' + ENERGY_BONUS_CAP_24H + ' ⚡ за 24 ч). Следующая подзарядка откроется через <b id="mEnergyUnlock">' + unlockIn + '</b> — а пассивное восстановление (+1 ⚡ раз в 2 минуты) продолжает работать.</p>'
      : '';
    openModal(
      '<div class="hero-snake">' + snakeImg('idle', 64, true) +
        '<div><h2 id="mEnergyTitle" class="snake-scale-text" style="margin:0">Энергия: ' + state.energy + ' / ' + ENERGY_MAX + ' ⚡</h2>' +
        '<p id="mEnergySub" class="muted" style="margin:3px 0 0;font-size:.85rem">+1 ⚡ раз в 2 минуты (' + (state.energy < ENERGY_MAX ? 'следующая через ' + nextIn : 'максимум') + ') · Доп. энергия за 24 ч: <b>' + used + ' / ' + ENERGY_BONUS_CAP_24H + ' ⚡</b></p></div></div>' +
      warn + capWarn +
      '<div class="challenge-card' + (locked ? ' is-locked' : '') + '">' +
        '<div class="challenge-top"><span class="challenge-title">⚡ Блиц змейки</span><span class="cost-tag">+' + ENERGY_BLITZ_GAIN + ' ⚡</span></div>' +
        '<div class="challenge-desc">5 быстрых переводов за 30 секунд. Наберите от 4 правильных — и получите +' + ENERGY_BLITZ_GAIN + ' ⚡.</div>' +
        '<button type="button" id="mStartBlitz" class="btn3d green full"' + (locked ? ' disabled' : '') + '>' + (locked ? 'Лимит ' + ENERGY_BONUS_CAP_24H + '/' + ENERGY_BONUS_CAP_24H + ' ⚡ за 24 ч' : 'Начать блиц (+' + ENERGY_BLITZ_GAIN + ' ⚡, 30 сек)') + '</button>' +
      '</div>' +
      '<div class="challenge-card' + (locked ? ' is-locked' : '') + '">' +
        '<div class="challenge-top"><span class="challenge-title">🔁 Работа над ошибками</span><span class="cost-tag">+' + ENERGY_DRILL_GAIN + ' ⚡</span></div>' +
        '<div class="challenge-desc">Повторите 3 сложных слова или ошибки из прошлых уроков — бесплатно и без списания жизней.</div>' +
        '<button type="button" id="mStartErrEnergy" class="btn3d blue full"' + (locked ? ' disabled' : '') + '>' + (locked ? 'Лимит ' + ENERGY_BONUS_CAP_24H + '/' + ENERGY_BONUS_CAP_24H + ' ⚡ за 24 ч' : 'Повторить 3 слова (+' + ENERGY_DRILL_GAIN + ' ⚡)') + '</button>' +
      '</div>' +
      '<div class="modal-actions"><button type="button" id="mCloseEnergy" class="btn3d full">Закрыть</button></div>'
    );
    activeLiveModal = { type: 'energy', neededCost: neededCost, locked: locked };
    $('mStartBlitz').onclick = function () { if (locked) return; closeModal(); startEnergyBlitz(); };
    $('mStartErrEnergy').onclick = function () { if (locked) return; closeModal(); startEnergyMistakeDrill(); };
    $('mCloseEnergy').onclick = closeModal;
  }

  function openHeartsModal(fromZero) {
    tickEconomy();
    var used = manualHeartsUsed24h();
    var locked = used >= HEART_CAP_24H;
    var nextPassive = state.hearts < HEARTS_MAX ? fmtMMSS(Math.max(0, HEART_REGEN_MS - (Date.now() - state.heartsTs))) : 'Полный запас';
    var unlockIn = '';
    if (locked && state.heartRestoreLog.length) {
      var oldest = Math.min.apply(null, state.heartRestoreLog);
      unlockIn = fmtHHMM(DAY_MS - (Date.now() - oldest));
    }

    openModal(
      '<div class="hero-snake">' + snakeImg(fromZero ? 'oops' : 'smart', 64, true) +
        '<div><h2 id="mHeartsTitle" class="snake-scale-text" style="margin:0">' + (fromZero && state.hearts === 0 ? 'Жизни закончились ❤️' : 'Жизни: ' + state.hearts + ' / ' + HEARTS_MAX + ' ❤️') + '</h2>' +
        '<p id="mHeartsSub" class="muted" style="margin:3px 0 0;font-size:.85rem">+1 ❤️ каждый час (' + (state.hearts < HEARTS_MAX ? 'через ' + nextPassive : 'максимум') + ') · Восстановлено за 24 ч: <b>' + used + ' / ' + HEART_CAP_24H + ' ❤️</b></p></div></div>' +
      (locked ? '<p class="auth-err" style="margin:0 0 10px">Дневной лимит ручного восстановления исчерпан (5 / 5 ❤️ за 24 ч). Следующая попытка откроется через <b id="mHeartsUnlock">' + unlockIn + '</b> — а пассивная регенерация (+1 ❤️ в час) продолжает работать.</p>' : '') +
      '<div class="challenge-card' + (locked ? ' is-locked' : '') + '">' +
        '<div class="challenge-top"><span class="challenge-title">🎯 Идеальная серия (5 из 5)</span><span class="cost-tag">+1 ❤️</span></div>' +
        '<div class="challenge-desc">5 сложных заданий подряд без единой ошибки (сбор фразы, аудирование без текста и ввод слова), по 25 сек на вопрос.</div>' +
        '<button type="button" id="mHeartPerfect" class="btn3d green full"' + (locked || state.hearts >= HEARTS_MAX ? ' disabled' : '') + '>' + (state.hearts >= HEARTS_MAX ? 'Жизни уже полные' : 'Пройти «Идеальную серию»') + '</button>' +
      '</div>' +
      '<div class="challenge-card' + (locked ? ' is-locked' : '') + '">' +
        '<div class="challenge-top"><span class="challenge-title">🐍 Испытание змейки (3 ступени)</span><span class="cost-tag">+1 ❤️</span></div>' +
        '<div class="challenge-desc">Ступень 1: собрать длинную фразу · Ступень 2: аудиодиктант без подсказок · Ступень 3: найти и исправить ошибку. 0 ошибок!</div>' +
        '<button type="button" id="mHeartTrial" class="btn3d blue full"' + (locked || state.hearts >= HEARTS_MAX ? ' disabled' : '') + '>' + (state.hearts >= HEARTS_MAX ? 'Жизни уже полные' : 'Начать «Испытание змейки»') + '</button>' +
      '</div>' +
      '<div class="modal-actions"><button type="button" id="mCloseHearts" class="btn3d full">Закрыть</button></div>'
    );
    activeLiveModal = { type: 'hearts', fromZero: !!fromZero, locked: locked, wasFull: state.hearts >= HEARTS_MAX };
    $('mHeartPerfect').onclick = function () { closeModal(); startHeartPerfectRun(); };
    $('mHeartTrial').onclick = function () { closeModal(); startHeartSnakeTrial(); };
    $('mCloseHearts').onclick = closeModal;
  }

  function updateLiveModalTimers() {
    if (!activeLiveModal || $('modalBack').hidden) return;
    if (activeLiveModal.type === 'energy') {
      var used = bonusEnergyUsed24h();
      var locked = used >= ENERGY_BONUS_CAP_24H;
      if (locked !== activeLiveModal.locked) { openEnergyModal(activeLiveModal.neededCost); return; }
      var nextIn = state.energy < ENERGY_MAX ? fmtMMSS(Math.max(0, ENERGY_REGEN_MS - (Date.now() - state.energyTs))) : 'Полный заряд';
      if ($('mEnergyTitle')) $('mEnergyTitle').textContent = 'Энергия: ' + state.energy + ' / ' + ENERGY_MAX + ' ⚡';
      if ($('mEnergySub')) $('mEnergySub').innerHTML = '+1 ⚡ раз в 2 минуты (' + (state.energy < ENERGY_MAX ? 'следующая через ' + nextIn : 'максимум') + ') · Доп. энергия за 24 ч: <b>' + used + ' / ' + ENERGY_BONUS_CAP_24H + ' ⚡</b>';
      if (locked && $('mEnergyUnlock')) $('mEnergyUnlock').textContent = bonusEnergyUnlockIn();
    } else if (activeLiveModal.type === 'hearts') {
      var hUsed = manualHeartsUsed24h();
      var hLocked = hUsed >= HEART_CAP_24H;
      var isFull = state.hearts >= HEARTS_MAX;
      if (hLocked !== activeLiveModal.locked || isFull !== activeLiveModal.wasFull) { openHeartsModal(activeLiveModal.fromZero); return; }
      var nextP = state.hearts < HEARTS_MAX ? fmtMMSS(Math.max(0, HEART_REGEN_MS - (Date.now() - state.heartsTs))) : 'Полный запас';
      if ($('mHeartsTitle')) $('mHeartsTitle').textContent = (activeLiveModal.fromZero && state.hearts === 0 ? 'Жизни закончились ❤️' : 'Жизни: ' + state.hearts + ' / ' + HEARTS_MAX + ' ❤️');
      if ($('mHeartsSub')) $('mHeartsSub').innerHTML = '+1 ❤️ каждый час (' + (state.hearts < HEARTS_MAX ? 'через ' + nextP : 'максимум') + ') · Восстановлено за 24 ч: <b>' + hUsed + ' / ' + HEART_CAP_24H + ' ❤️</b>';
      if (hLocked && $('mHeartsUnlock') && state.heartRestoreLog.length) {
        var oldest = Math.min.apply(null, state.heartRestoreLog);
        $('mHeartsUnlock').textContent = fmtHHMM(DAY_MS - (Date.now() - oldest));
      }
    }
  }

  /* ==================== 1. Вкладка «Путь» ==================== */
  function unitStatus(unit, idx) {
    if (state.completed[unit.id]) return state.completed[unit.id];
    var lvIdx = LEVEL_ORDER.indexOf(unit.level);
    var curLvIdx = LEVEL_ORDER.indexOf(state.level);
    if (lvIdx < curLvIdx) return 'unlocked';
    if (lvIdx === curLvIdx) {
      var firstOpen = DATA.UNITS.find(function (u) { return u.level === state.level && !state.completed[u.id]; });
      if (firstOpen && firstOpen.id === unit.id) return 'current';
      return 'unlocked';
    }
    if (idx > 0 && state.completed[DATA.UNITS[idx - 1].id]) return 'current';
    return 'locked';
  }

  function renderPath() {
    var el = $('view-path');
    var chips = '<div class="level-tabs" role="tablist">' +
      ['ALL'].concat(LEVEL_ORDER).map(function (lv) {
        var lbl = lv === 'ALL' ? 'Все' : lv;
        return '<button type="button" class="level-chip' + (state.filterLevel === lv ? ' is-on' : '') + '" data-flv="' + lv + '">' + lbl + '</button>';
      }).join('') + '</div>';

    var units = DATA.UNITS.filter(function (u) { return state.filterLevel === 'ALL' || u.level === state.filterLevel; });
    var html = chips;
    var offsets = ['off-0', 'off-1', 'off-2'];

    var guestNow = isGuestMode();
    units.forEach(function (unit) {
      var globalIdx = DATA.UNITS.indexOf(unit);
      var guestLocked = guestNow && globalIdx > 0;
      var st = guestLocked ? 'guest_locked' : unitStatus(unit, globalIdx);
      var off = offsets[globalIdx % 3];
      var cost = unitEnergyCost(unit);
      var nodeCls = guestLocked ? 'locked' : (st === 'done' || st === 'tested' ? 'done' : st === 'current' ? 'current' : st === 'unlocked' ? 'unlocked' : 'locked');
      var badge = st === 'current' ? '<button type="button" class="node-tag" data-unit="' + unit.id + '">Начать · ' + cost + ' ⚡</button>' : '';
      var mascot = st === 'current' ? '<div class="node-mascot">' + snakeImg('idle', 64, true) + '</div>' : '';
      var sub = guestLocked ? '🔒 Создайте профиль, чтобы открыть' : (st === 'done' ? 'Пройдено ✓ · ' + cost + ' ⚡' : st === 'tested' ? 'Открыто тестом ✓ · ' + cost + ' ⚡' : st === 'locked' ? 'Пройдите предыдущий блок или Тест' : unit.subtitle + ' · ' + cost + ' ⚡');
      var iconTxt = guestLocked ? '🔒' : (st === 'done' || st === 'tested' ? '★' : unit.icon);
      html += '<section class="unit-section">' +
        '<div class="unit-banner lv-' + unit.level + '">' +
          '<div><div class="unit-kicker">Уровень ' + unit.level + '</div><div class="unit-title">' + esc(unit.title) + '</div></div>' +
          '<button type="button" class="guide-btn" data-guide="' + unit.id + '">📖 Шпаргалка</button>' +
        '</div>' +
        '<div class="path-nodes"><div class="node-wrap ' + off + '">' +
          badge +
          '<button type="button" class="node-btn ' + nodeCls + '" data-unit="' + unit.id + '"' + (guestLocked ? ' data-glocked="1"' : '') + ' aria-label="' + esc(unit.title) + '">' + iconTxt + '</button>' +
          mascot +
          '<div class="node-label">' + esc(unit.title) + '</div>' +
          '<div class="node-sub">' + esc(sub) + '</div>' +
        '</div></div>' +
      '</section>';
    });
    el.innerHTML = html;

    el.querySelectorAll('.level-chip').forEach(function (b) {
      b.addEventListener('click', function () { state.filterLevel = b.getAttribute('data-flv'); saveState(); renderPath(); });
    });
    el.querySelectorAll('[data-guide]').forEach(function (b) {
      b.addEventListener('click', function () { openGuideModal(b.getAttribute('data-guide')); });
    });
    el.querySelectorAll('[data-unit]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('data-glocked') === '1') { openGuestLockModal('Все уроки курса'); return; }
        var uid = b.getAttribute('data-unit');
        var u = DATA.UNITS.find(function (x) { return x.id === uid; });
        var st = unitStatus(u, DATA.UNITS.indexOf(u));
        if (st === 'locked') {
          openModal(
            '<div class="hero-snake">' + snakeImg('smart', 64, true) + '<div><h2 class="snake-scale-text">Блок уровня ' + u.level + '</h2><p class="muted" style="margin:4px 0 0">Пройдите предыдущие уроки или запустите «Тест уровня», чтобы открыть этот уровень сразу.</p></div></div>' +
            '<div class="modal-actions">' +
              '<button type="button" class="btn3d blue full" id="mStartTest">🎓 Пройти тест уровня (0 ⚡)</button>' +
              '<button type="button" class="btn3d full" id="mUnlockAnyway">Открыть урок (' + unitEnergyCost(u) + ' ⚡)</button>' +
              '<button type="button" class="btn3d full" id="mClose">Позже</button>' +
            '</div>'
          );
          $('mStartTest').onclick = function () { closeModal(); startPlacementTest(); };
          $('mUnlockAnyway').onclick = function () { closeModal(); startUnitLesson(u); };
          $('mClose').onclick = closeModal;
          return;
        }
        startUnitLesson(u);
      });
    });
  }

  /* ==================== 2. Вкладка «Ситуации» (Vosk + чипсы-слова + 1 экран 100dvh) ==================== */
  function renderSituations() {
    var el = $('view-situations');
    if (isGuestMode()) {
      renderGuestLockedView(el, 'Жизненные ситуации', 'Создайте бесплатный профиль (без почты и ПДн), чтобы открыть голосовые диалоги и жизненные ситуации.');
      return;
    }
    var html = '<div class="section-head">' + snakeImg('idle', 56, true) +
      '<div><h1 class="section-title">Жизненные ситуации</h1><p class="muted" style="margin:2px 0 0;font-size:.86rem">Полезные фразы + голосовой диалог (локальный Vosk со словарём сцены · 4 ⚡)</p></div></div>' +
      '<div class="sit-grid">';
    V2.DIALOGUES.forEach(function (d) {
      var done = !!state.doneSituations[d.id];
      html += '<button type="button" class="sit-card' + (done ? ' is-done' : '') + '" data-dlg="' + d.id + '">' +
        '<div class="sit-top"><span class="sit-ico">' + d.icon + '</span><span class="sit-lv">' + d.level + (done ? ' ✓' : ' · 4 ⚡') + '</span></div>' +
        '<div class="sit-name">' + esc(d.title) + '</div>' +
        '<div class="sit-desc">' + esc(d.scene) + '</div>' +
        '<div class="sit-bar"><i style="width:' + (done ? 100 : 15) + '%"></i></div>' +
      '</button>';
    });
    html += '</div>';
    el.innerHTML = html;

    el.querySelectorAll('[data-dlg]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var d = V2.DIALOGUES.find(function (x) { return x.id === btn.getAttribute('data-dlg'); });
        if (d) openSituationModal(d);
      });
    });
  }

  function openSituationModal(dlg) {
    var phrasesHtml = (dlg.phrases || []).map(function (p) {
      return '<div class="word-row">' +
        '<div><div class="word-en">' + esc(p.en) + '</div><div class="word-ru">' + esc(p.ru) + '</div></div>' +
        '<button type="button" class="speak-btn" data-say="' + esc(p.en) + '" aria-label="Озвучить">🔊</button>' +
      '</div>';
    }).join('');
    openModal(
      '<div class="hero-snake">' + snakeImg('idle', 64, true) +
        '<div><div class="q-badge">' + dlg.icon + ' ' + dlg.level + ' · 4 ⚡</div><h2 class="snake-scale-text" style="margin:4px 0 0">' + esc(dlg.title) + '</h2><p class="muted" style="margin:2px 0 0;font-size:.85rem">' + esc(dlg.scene) + '</p></div></div>' +
      '<h3 style="margin:10px 0 4px">Ключевые фразы</h3>' + phrasesHtml +
      '<div class="modal-actions">' +
        '<button type="button" id="mStartVoiceDlg" class="btn3d green full">🎙️ Начать диалог голосом (' + dlg.turns.length + ' реплик · 4 ⚡)</button>' +
        '<button type="button" id="mCloseSit" class="btn3d full">Закрыть</button>' +
      '</div>'
    );
    $('modalBox').querySelectorAll('[data-say]').forEach(function (b) {
      b.addEventListener('click', function () { speak(b.getAttribute('data-say'), false); });
    });
    $('mStartVoiceDlg').onclick = function () { closeModal(); startVoiceDialogue(dlg); };
    $('mCloseSit').onclick = closeModal;
  }

  function turnBotEn(t) { return (t && (t.npc || t.botEn)) || ''; }
  function turnBotRu(t) { return (t && (t.npcRu || t.botRu)) || ''; }
  function turnSample(t) { return (t && (t.expected || t.sample)) || ''; }
  function turnAccepts(t) {
    var arr = [];
    if (t && Array.isArray(t.accept)) arr = arr.concat(t.accept);
    if (t && Array.isArray(t.keywords)) arr = arr.concat(t.keywords);
    if (t && Array.isArray(t.expect)) arr = arr.concat(t.expect);
    return arr;
  }

  function evaluateDialogueReply(spoken, turn) {
    var n = normText(spoken);
    var sample = turnSample(turn);
    if (!n) return { ok: false, reason: 'Ничего не распознано. Надиктуйте фразу или введите ответ текстом.' };
    var hits = 0;
    turnAccepts(turn).forEach(function (kw) {
      if (!kw) return;
      if (n.indexOf(normText(kw)) !== -1) { hits++; return; }
      if (window.LQ_VOSK && window.LQ_VOSK.fuzzyMatchesPhrase(spoken, kw)) hits++;
    });
    if (window.LQ_VOSK && sample && window.LQ_VOSK.fuzzyMatchesPhrase(spoken, sample)) {
      hits = Math.max(hits, 2);
    }
    if (hits >= 1) return { ok: true, reason: 'Отлично! Живой и естественный ответ.' };
    var hintMsg = turn.hint ? (' ' + turn.hint) : (sample ? (' Например: «' + sample + '».') : '');
    return { ok: false, reason: 'Попробуйте чуть точнее.' + hintMsg };
  }

  var dlgSession = null;
  function startVoiceDialogue(dlg) {
    if (!spendEnergy(4)) return;
    dlgSession = { dlg: dlg, turnIdx: 0, passed: false, words: [], showText: false, feedback: null };
    openLessonOverlay();
    renderDialogueTurn(true);
  }

  function buildDialogueGrammar(dlg, turn) {
    var words = [];
    (dlg.phrases || []).forEach(function (p) { words.push(p.en); });
    turnAccepts(turn).forEach(function (e) { words.push(e); });
    var sample = turnSample(turn);
    if (sample) words.push(sample);
    return words;
  }

  function renderDialogueTurn(autoSpeak) {
    var ds = dlgSession;
    if (!ds) return;
    var dlg = ds.dlg;
    var turn = dlg.turns[ds.turnIdx];
    $('lessonProg').style.width = Math.round((ds.turnIdx / dlg.turns.length) * 100) + '%';
    $('lessonMeta').textContent = '💬 ' + (ds.turnIdx + 1) + '/' + dlg.turns.length;

    var chipsHtml = ds.words.length
      ? ds.words.map(function (w, i) {
          return '<button type="button" class="stt-chip" data-widx="' + i + '" title="Нажмите, чтобы удалить слово">' + esc(w) + '<span class="stt-chip-x">×</span></button>';
        }).join('')
      : '<span class="muted" style="font-size:.84rem">Нажмите «Говорить» — распознанные слова появятся здесь (лишнее можно удалить кликом).</span>';

    var fbHtml = ds.feedback
      ? '<div class="dlg-fb ' + (ds.feedback.ok ? 'is-ok' : 'is-bad') + '">' + esc(ds.feedback.msg) + '</div>'
      : '';

    $('lessonBody').innerHTML =
      '<div class="dlg-compact">' +
        '<div class="dlg-top-row">' +
          snakeImg(ds.passed ? 'happy' : 'idle', 52, true) +
          '<div><div class="q-badge">' + dlg.icon + ' ' + esc(dlg.title) + '</div><div class="muted" style="font-size:.8rem;margin-top:2px">Реплика ' + (ds.turnIdx + 1) + ' из ' + dlg.turns.length + '</div></div>' +
        '</div>' +
        '<div class="dlg-bubble">' +
          '<div class="dlg-en-row">' +
            '<div class="dlg-en">' + esc(turnBotEn(turn)) + '</div>' +
            '<div style="display:flex;gap:6px;flex-shrink:0">' +
              '<button type="button" class="speak-btn" id="dlgSpeakBtn" aria-label="Озвучить">🔊</button>' +
              '<button type="button" class="btn3d sm" id="dlgSlowBtn" title="Медленно">🐢</button>' +
            '</div>' +
          '</div>' +
          '<div class="dlg-ru">' + esc(turnBotRu(turn)) + '</div>' +
        '</div>' +
        '<div class="dlg-goal"><b>Ваша задача:</b> ' + esc(turn.goalRu) + ' <span class="muted">· Пример: «' + esc(turnSample(turn)) + '»</span></div>' +
        '<div class="dlg-controls-row">' +
          '<button type="button" id="dlgMicBtn" class="btn3d green mic-btn-compact">🎙️ Говорить</button>' +
          '<button type="button" id="dlgToggleText" class="btn3d sm">⌨️ Текстом</button>' +
          '<button type="button" id="dlgSampleSay" class="btn3d sm" title="Послушать пример">🔊 Пример</button>' +
        '</div>' +
        '<div id="dlgStatus" class="dlg-status-line">Готово к записи. Нажмите «Говорить» и скажите фразу на английском.</div>' +
        '<div class="stt-box">' +
          '<div id="sttChips" class="stt-chips">' + chipsHtml + '</div>' +
          '<div class="stt-toolbar">' +
            '<div class="stt-toolbar-left">' +
              '<button type="button" id="sttBackBtn" class="btn3d sm"' + (ds.words.length ? '' : ' disabled') + '>⌫ Слово</button>' +
              '<button type="button" id="sttClearBtn" class="btn3d sm"' + (ds.words.length ? '' : ' disabled') + '>✕ Очистить</button>' +
            '</div>' +
            '<button type="button" id="sttSendBtn" class="btn3d blue sm"' + (ds.words.length && !ds.passed ? '' : ' disabled') + '>Отправить →</button>' +
          '</div>' +
        '</div>' +
        '<div id="dlgTextWrap" class="dlg-text-wrap"' + (ds.showText ? '' : ' hidden') + '>' +
          '<input type="text" id="dlgTextInput" class="type-input" placeholder="Введите ответ по-английски…" value="' + esc(ds.words.join(' ')) + '">' +
          '<button type="button" id="dlgTextAdd" class="btn3d blue sm">Применить</button>' +
        '</div>' +
        '<div id="dlgFbSlot">' + fbHtml + '</div>' +
      '</div>';

    var foot = $('lessonFoot');
    foot.className = 'lesson-foot' + (ds.passed ? ' is-ok' : '');
    $('footInner').innerHTML = ds.passed
      ? '<div class="fb-wrap"><div class="fb-title">✅ Реплика принята!</div><div class="fb-note">«' + esc(ds.words.join(' ')) + '»</div></div>' +
        '<button type="button" id="dlgNextBtn" class="btn3d green">' + (ds.turnIdx + 1 < dlg.turns.length ? 'Далее →' : 'Завершить') + '</button>'
      : '<div class="fb-wrap"><span class="muted" style="font-size:.86rem">Отредактируйте слова кликом и нажмите «Отправить →»</span></div>' +
        '<button type="button" id="dlgSkipBtn" class="btn3d sm">Пропустить</button>';

    if ($('dlgNextBtn')) $('dlgNextBtn').onclick = function () {
      if (window.LQ_VOSK) window.LQ_VOSK.stop();
      ds.turnIdx++;
      ds.passed = false;
      ds.words = [];
      ds.feedback = null;
      if (ds.turnIdx >= dlg.turns.length) finishVoiceDialogue();
      else renderDialogueTurn(true);
    };
    if ($('dlgSkipBtn')) $('dlgSkipBtn').onclick = function () {
      if (window.LQ_VOSK) window.LQ_VOSK.stop();
      ds.turnIdx++;
      ds.passed = false;
      ds.words = [];
      ds.feedback = null;
      if (ds.turnIdx >= dlg.turns.length) finishVoiceDialogue();
      else renderDialogueTurn(true);
    };

    $('dlgSpeakBtn').onclick = function () { speak(turnBotEn(turn), false); };
    $('dlgSlowBtn').onclick = function () { speak(turnBotEn(turn), true); };
    $('dlgSampleSay').onclick = function () { speak(turnSample(turn), false); };

    function clearErrorNow() {
      if (ds.feedback && !ds.feedback.ok) {
        ds.feedback = null;
        if ($('dlgFbSlot')) $('dlgFbSlot').innerHTML = '';
      }
    }

    function syncChipsUI() {
      var box = $('sttChips');
      if (!box) return;
      box.innerHTML = ds.words.length
        ? ds.words.map(function (w, i) {
            return '<button type="button" class="stt-chip" data-widx="' + i + '" title="Нажмите, чтобы удалить слово">' + esc(w) + '<span class="stt-chip-x">×</span></button>';
          }).join('')
        : '<span class="muted" style="font-size:.84rem">Нажмите «Говорить» — распознанные слова появятся здесь (лишнее можно удалить кликом).</span>';
      box.querySelectorAll('.stt-chip').forEach(function (ch) {
        ch.addEventListener('click', function () {
          clearErrorNow();
          var idx = Number(ch.getAttribute('data-widx'));
          ds.words.splice(idx, 1);
          syncChipsUI();
        });
      });
      if ($('sttBackBtn')) $('sttBackBtn').disabled = !ds.words.length;
      if ($('sttClearBtn')) $('sttClearBtn').disabled = !ds.words.length;
      if ($('sttSendBtn')) $('sttSendBtn').disabled = !ds.words.length || ds.passed;
      if ($('dlgTextInput')) $('dlgTextInput').value = ds.words.join(' ');
    }
    syncChipsUI();

    $('sttBackBtn').onclick = function () { clearErrorNow(); ds.words.pop(); syncChipsUI(); };
    $('sttClearBtn').onclick = function () { clearErrorNow(); ds.words = []; syncChipsUI(); };
    $('dlgToggleText').onclick = function () {
      ds.showText = !ds.showText;
      $('dlgTextWrap').hidden = !ds.showText;
      if (ds.showText && $('dlgTextInput')) $('dlgTextInput').focus();
    };
    $('dlgTextAdd').onclick = function () {
      clearErrorNow();
      var val = ($('dlgTextInput').value || '').trim();
      ds.words = val ? val.split(/\s+/) : [];
      syncChipsUI();
    };
    $('dlgTextInput').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { $('dlgTextAdd').click(); if (ds.words.length) submitCurrentWords(); }
    });

    function submitCurrentWords() {
      var phrase = ds.words.join(' ').trim();
      var res = evaluateDialogueReply(phrase, turn);
      if (res.ok) {
        chime(true);
        ds.passed = true;
        ds.feedback = { ok: true, msg: res.reason };
        renderDialogueTurn(false);
      } else {
        chime(false);
        ds.feedback = { ok: false, msg: res.reason };
        if ($('dlgFbSlot')) $('dlgFbSlot').innerHTML = '<div class="dlg-fb is-bad">' + esc(res.reason) + '</div>';
      }
    }
    $('sttSendBtn').onclick = submitCurrentWords;

    var micBtn = $('dlgMicBtn');
    var stEl = $('dlgStatus');
    var listening = false;
    var baseWordsBeforeRec = [];

    micBtn.onclick = function () {
      if (ds.passed) return;
      clearErrorNow();
      if (listening) {
        listening = false;
        micBtn.textContent = '🎙️ Говорить';
        micBtn.className = 'btn3d green mic-btn-compact';
        if (window.LQ_VOSK) window.LQ_VOSK.stop();
        return;
      }
      if (!window.LQ_VOSK) {
        stEl.textContent = 'Микрофон недоступен — нажмите «⌨️ Текстом».';
        return;
      }
      listening = true;
      baseWordsBeforeRec = ds.words.slice();
      micBtn.textContent = '⏹ Стоп';
      micBtn.className = 'btn3d coral mic-btn-compact';
      window.LQ_VOSK.start({
        grammar: buildDialogueGrammar(dlg, turn),
        onStatus: function (msg) { if (stEl) stEl.textContent = msg; },
        onPartial: function (txt) {
          var add = txt ? txt.trim().split(/\s+/) : [];
          ds.words = baseWordsBeforeRec.concat(add);
          syncChipsUI();
        },
        onFinal: function (txt) {
          listening = false;
          if (micBtn) { micBtn.textContent = '🎙️ Говорить'; micBtn.className = 'btn3d green mic-btn-compact'; }
          var add = txt ? txt.trim().split(/\s+/) : [];
          ds.words = baseWordsBeforeRec.concat(add);
          syncChipsUI();
          if (stEl) stEl.textContent = ds.words.length
            ? 'Проверьте слова (лишнее можно удалить кликом) и нажмите «Отправить →».'
            : 'Ничего не услышали — попробуйте снова или нажмите «⌨️ Текстом».';
        },
        onError: function (msg) {
          listening = false;
          if (micBtn) { micBtn.textContent = '🎙️ Говорить'; micBtn.className = 'btn3d green mic-btn-compact'; }
          if (stEl) stEl.textContent = 'Ошибка микрофона: ' + msg + '. Можно ответить через «⌨️ Текстом».';
        }
      });
    };

    if (autoSpeak) setTimeout(function () { speak(turnBotEn(turn), false); }, 180);
  }

  function finishVoiceDialogue() {
    var dlg = dlgSession.dlg;
    state.doneSituations[dlg.id] = true;
    state.xp += 35;
    bumpStreak();
    saveState();
    renderTopbar();
    chime(true);
    openModal(
      '<div style="text-align:center">' + snakeImg('happy', 100, true) +
      '<h2 class="snake-scale-text" style="margin-top:8px">Диалог пройден!</h2>' +
      '<p class="muted">Ситуация «' + esc(dlg.title) + '» освоена · +35 XP</p></div>' +
      '<div class="modal-actions"><button type="button" id="mDlgDone" class="btn3d green full">К списку ситуаций</button></div>'
    );
    $('mDlgDone').onclick = function () { closeModal(); closeLesson(); showView('situations'); };
  }

  /* ==================== 3. Вкладка «Кино, мемы и песни» (10 карточек / 1 час + fullscreen player) ==================== */
  var cinemaHourBucket = -1;
  function renderCinema() {
    var el = $('view-cinema');
    if (isGuestMode()) {
      renderGuestLockedView(el, 'Кино и клипы', 'Создайте бесплатный профиль (без почты и ПДн), чтобы смотреть короткие клипы с разбором фраз.');
      return;
    }
    var batch = window.getHourlyCinemaBatch ? window.getHourlyCinemaBatch(Date.now(), state.doneVideos) : { clips: V2.VIDEO_CLIPS || [], nextUpdateMs: 3600000, hourBucket: 0 };
    cinemaHourBucket = batch.hourBucket;

    var cat = state.cinemaCat || 'all';
    var counts = { all: batch.clips.length, movie: 0, meme: 0, song: 0 };
    batch.clips.forEach(function (c) { if (counts[c.cat] !== undefined) counts[c.cat]++; });
    var shown = cat === 'all' ? batch.clips : batch.clips.filter(function (c) { return c.cat === cat; });

    var html = '<div class="cinema-head">' +
      '<div class="section-head" style="margin:0">' + snakeImg('smart', 52, true) +
        '<div><h1 class="section-title" style="margin:0">Кино, мемы и песни</h1><p class="muted" style="margin:2px 0 0;font-size:.82rem">10 проверенных отрывков обновляются каждый час · 4 ⚡ за разбор</p></div></div>' +
      '<div class="cinema-timer" id="cinemaTimer">🕒 Новые 10 клипов через ' + fmtMMSS(batch.nextUpdateMs) + '</div>' +
    '</div>';

    html += '<div class="level-tabs" role="tablist">' +
      [
        ['all', 'Все (' + counts.all + ')'],
        ['movie', '🎬 Кино (' + counts.movie + ')'],
        ['meme', '😂 Мемы (' + counts.meme + ')'],
        ['song', '🎵 Песни (' + counts.song + ')']
      ].map(function (item) {
        return '<button type="button" class="level-chip' + (cat === item[0] ? ' is-on' : '') + '" data-ccat="' + item[0] + '">' + item[1] + '</button>';
      }).join('') + '</div>';

    html += '<div class="cinema-grid">';
    shown.forEach(function (v) {
      var done = !!state.doneVideos[v.id];
      var thumb = 'https://i.ytimg.com/vi/' + v.ytId + '/hqdefault.jpg';
      html += '<button type="button" class="cinema-tile' + (done ? ' is-done' : '') + '" data-cid="' + v.id + '">' +
        '<div class="cinema-thumb">' +
          '<img src="' + thumb + '" alt="' + esc(v.title) + '" loading="lazy">' +
          '<span class="cinema-thumb-badge">' + esc(v.level) + ' · ' + esc(v.tag || (v.cat === 'movie' ? '🎬 Кино' : v.cat === 'meme' ? '😂 Мем' : v.cat === 'song' ? '🎵 Песня' : 'Клип')) + '</span>' +
          '<span class="cinema-thumb-play">' + (done ? '✓ Пройдено' : '▶ 4 ⚡') + '</span>' +
        '</div>' +
        '<div class="cinema-tile-title">' + esc(v.title) + '</div>' +
        '<div class="cinema-tile-meta"><span>Отрезок ' + v.start + '–' + v.end + ' сек</span><span>🔊 + квиз</span></div>' +
      '</button>';
    });
    html += '</div>';
    el.innerHTML = html;

    el.querySelectorAll('[data-ccat]').forEach(function (b) {
      b.addEventListener('click', function () { state.cinemaCat = b.getAttribute('data-ccat'); saveState(); renderCinema(); });
    });
    el.querySelectorAll('[data-cid]').forEach(function (b) {
      b.addEventListener('click', function () {
        var clip = batch.clips.find(function (x) { return x.id === b.getAttribute('data-cid'); });
        if (clip) openCinemaPlayer(clip);
      });
    });
  }

  var cinemaSession = null;
  function openCinemaPlayer(clip) {
    if (!state.doneVideos[clip.id] && !spendEnergy(4)) return;
    cinemaSession = { clip: clip, audioMode: false, subs: false, picked: null, checked: false, replayN: 0 };
    openLessonOverlay();
    renderCinemaOverlay();
  }

  function cinemaCatLabel(v) {
    return v.tag || (v.cat === 'movie' ? '🎬 Кино' : v.cat === 'meme' ? '😂 Мем' : v.cat === 'song' ? '🎵 Песня' : 'Клип');
  }

  function renderCinemaOverlay() {
    var cs = cinemaSession;
    if (!cs) return;
    var v = cs.clip;
    var enLine = v.en || v.enLine || '';
    var ruLine = v.ru || v.ruLine || '';
    var qObj = v.quiz || { q: v.question || '', options: v.options || [], ans: typeof v.answerIndex === 'number' ? v.answerIndex : 0, note: '' };
    var opts = Array.isArray(qObj.options) ? qObj.options : [];
    var ansIdx = typeof qObj.ans === 'number' ? qObj.ans : 0;

    $('lessonProg').style.width = cs.checked ? '100%' : '50%';
    $('lessonMeta').textContent = '🎬 ' + v.level;

    var embedUrl = 'https://www.youtube.com/embed/' + v.ytId + '?start=' + v.start + '&end=' + v.end + '&rel=0&modestbranding=1&r=' + cs.replayN;

    var mediaHtml = cs.audioMode
      ? '<div class="card" style="margin:0;padding:12px;background:var(--bg-soft)"><div style="display:flex;align-items:center;gap:12px">' +
          '<button type="button" class="speak-btn" id="cAudioBtn">🔊</button>' +
          '<div><b>Аудио-версия сцены (нейроголос)</b><div class="muted" style="font-size:.82rem">Работает даже без YouTube и VPN</div></div>' +
        '</div></div>'
      : '<div class="cinema-video-box"><iframe src="' + embedUrl + '" title="' + esc(v.title) + '" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>';

    $('lessonBody').innerHTML =
      '<div class="cinema-stage">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">' +
          '<h2 class="q-title">' + esc(v.title) + '</h2>' +
          '<span class="q-badge">' + esc(cinemaCatLabel(v)) + '</span>' +
        '</div>' +
        mediaHtml +
        '<div class="cinema-bar">' +
          '<div style="display:flex;gap:6px">' +
            '<button type="button" class="btn3d sm" id="cReplayBtn">↺ Повтор</button>' +
            '<button type="button" class="btn3d sm" id="cSubsBtn">' + (cs.subs ? 'Скрыть субтитры' : 'EN / RU') + '</button>' +
          '</div>' +
          '<button type="button" class="btn3d sm" id="cModeBtn">' + (cs.audioMode ? '📺 Видео' : '🔊 Аудио-версия') + '</button>' +
        '</div>' +
        (cs.subs ? '<div class="cinema-subs"><b>EN:</b> ' + esc(enLine) + '<br><span class="muted"><b>RU:</b> ' + esc(ruLine) + '</span></div>' : '') +
        '<div style="font-weight:900;font-size:.94rem">' + esc(qObj.q) + '</div>' +
        '<div class="choices">' + opts.map(function (o, i) {
          var cls = 'choice-card' + (cs.picked === i ? ' is-sel' : '');
          if (cs.checked) {
            if (i === ansIdx) cls += ' is-ok';
            else if (cs.picked === i) cls += ' is-bad';
          }
          return '<button type="button" class="' + cls + '" data-copt="' + i + '"><span class="choice-num">' + (i + 1) + '</span><span>' + esc(o) + '</span></button>';
        }).join('') + '</div>' +
      '</div>';

    var foot = $('lessonFoot');
    if (cs.checked) {
      var ok = cs.picked === ansIdx;
      foot.className = 'lesson-foot ' + (ok ? 'is-ok' : 'is-bad');
      $('footInner').innerHTML =
        '<div class="fb-wrap"><div class="fb-title">' + (ok ? '✅ Верно! +25 XP' : '❌ Верный вариант: «' + esc(opts[ansIdx] || '') + '»') + '</div>' + (qObj.note ? '<div class="fb-note">' + esc(qObj.note) + '</div>' : '') + '</div>' +
        '<button type="button" id="cDoneBtn" class="btn3d ' + (ok ? 'green' : 'blue') + '">К списку клипов</button>';
      $('cDoneBtn').onclick = function () { closeLesson(); renderCinema(); };
    } else {
      foot.className = 'lesson-foot';
      $('footInner').innerHTML =
        '<div class="fb-wrap"><span class="muted" style="font-size:.86rem">Выберите правильный ответ по отрывку</span></div>' +
        '<button type="button" id="cCheckBtn" class="btn3d green"' + (cs.picked === null ? ' disabled' : '') + '>Проверить</button>';
      $('cCheckBtn').onclick = function () {
        cs.checked = true;
        var ok = cs.picked === ansIdx;
        chime(ok);
        if (ok) {
          if (!state.doneVideos[v.id]) { state.doneVideos[v.id] = true; state.xp += 25; }
          bumpStreak();
        } else {
          loseHeart();
        }
        saveState();
        renderTopbar();
        renderCinemaOverlay();
      };
    }

    if ($('cAudioBtn')) $('cAudioBtn').onclick = function () { speak(enLine, false); };
    $('cReplayBtn').onclick = function () { cs.replayN++; if (cs.audioMode) speak(enLine, false); else renderCinemaOverlay(); };
    $('cSubsBtn').onclick = function () { cs.subs = !cs.subs; renderCinemaOverlay(); };
    $('cModeBtn').onclick = function () { cs.audioMode = !cs.audioMode; renderCinemaOverlay(); if (cs.audioMode) speak(enLine, false); };
    $('lessonBody').querySelectorAll('[data-copt]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (cs.checked) return;
        cs.picked = Number(b.getAttribute('data-copt'));
        renderCinemaOverlay();
      });
    });
  }

  /* ==================== 4. Вкладка «Словарь / Повторение» ==================== */
  function renderReview() {
    var el = $('view-review');
    if (isGuestMode()) {
      renderGuestLockedView(el, 'Работа над ошибками и испытания', 'Создайте бесплатный профиль (без почты и ПДн), чтобы сохранять ошибки, повторять слова и проходить испытания.');
      return;
    }
    var srsList = Object.keys(state.srs).map(function (k) { return state.srs[k]; });
    var mistakesCount = state.mistakes.length;
    var html = '<div class="card">' +
      '<div class="hero-snake">' + snakeImg(mistakesCount ? 'oops' : 'happy', 64, true) +
        '<div><h2 class="snake-scale-text" style="margin:0">Работа над ошибками</h2><p class="muted" style="margin:4px 0 0">' +
        (mistakesCount ? 'Накопилось ' + mistakesCount + ' сложных заданий. Повторение бесплатно (0 ⚡) и заряжает +' + ENERGY_DRILL_GAIN + ' ⚡ (лимит ' + ENERGY_BONUS_CAP_24H + ' ⚡/24 ч)!' : 'Ошибок пока нет — можно повторить слова (+' + ENERGY_DRILL_GAIN + ' ⚡) или пройти испытание за ❤️ жизнь.') +
        '</p></div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<button type="button" id="revEnergyBtn" class="btn3d green" style="flex:1">⚡ Повторить слова (+' + ENERGY_DRILL_GAIN + ' ⚡)</button>' +
        '<button type="button" id="revHeartBtn" class="btn3d blue" style="flex:1">❤️ Восстановить жизнь</button>' +
      '</div>' +
    '</div>';

    html += '<div class="card"><h3 style="font-family:\'El Messiri\',serif;font-size:1.18rem">Личный словарь (' + srsList.length + ')</h3>';
    if (!srsList.length) {
      html += '<p class="muted">Слова появятся здесь автоматически после первого урока или теста уровня.</p>';
    } else {
      srsList.forEach(function (w) {
        html += '<div class="word-row">' +
          '<div><div class="word-en">' + esc(w.en) + ' <span class="word-tr">' + esc(w.tr || '') + '</span></div><div class="word-ru">' + esc(w.ru) + '</div></div>' +
          '<button type="button" class="speak-btn" data-say="' + esc(w.en) + '" aria-label="Озвучить">🔊</button>' +
        '</div>';
      });
    }
    html += '</div>';
    el.innerHTML = html;

    $('revEnergyBtn').addEventListener('click', startEnergyMistakeDrill);
    $('revHeartBtn').addEventListener('click', function () { openHeartsModal(false); });
    el.querySelectorAll('[data-say]').forEach(function (b) {
      b.addEventListener('click', function () { speak(b.getAttribute('data-say'), false); });
    });
  }

  /* ==================== 5. Экран «Профиль» + Вход «Ник + пароль» без ПДн ==================== */
  function showRecoveryKeyModal(displayName, recoveryKey) {
    openModal(
      '<div class="hero-snake">' + snakeImg('happy', 58, true) +
        '<div><h2 class="snake-scale-text rec-title" style="margin:0">Сохраните ключ восстановления</h2>' +
        '<p class="muted" style="margin:2px 0 0;font-size:.84rem">Профиль <b>' + esc(displayName) + '</b> создан без почты и телефона.</p></div></div>' +
      '<p class="muted" style="margin:0 0 8px;font-size:.85rem">Этот ключ показывается <b>только один раз</b>. Если забудете пароль, восстановить доступ и весь прогресс можно только с ним:</p>' +
      '<div id="recKeyValue" class="rec-key-box">' + esc(recoveryKey) + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0">' +
        '<button type="button" id="recCopyBtn" class="btn3d blue sm" style="flex:1">📋 Скопировать ключ</button>' +
        '<button type="button" id="recDownloadBtn" class="btn3d sm" style="flex:1">💾 Скачать .txt</button>' +
      '</div>' +
      '<label class="rec-chk-row"><input type="checkbox" id="recConfirmChk"> <span>Я сохранил(а) ключ восстановления в надёжном месте</span></label>' +
      '<div class="modal-actions" style="margin-top:10px">' +
        '<button type="button" id="recDoneBtn" class="btn3d green full" disabled>Готово, перейти в профиль</button>' +
      '</div>'
    );
    $('recCopyBtn').onclick = async function () {
      try { await navigator.clipboard.writeText(recoveryKey); } catch (e) {}
      $('recCopyBtn').textContent = '✓ Ключ скопирован';
    };
    $('recDownloadBtn').onclick = function () {
      var txt = 'SnakeSpeak — Ключ восстановления профиля (без ПДн)\n' +
        'Ник: ' + displayName + '\n' +
        'Ключ восстановления: ' + recoveryKey + '\n\n' +
        'Храните файл в надёжном месте. Без него сбросить забытый пароль невозможно.\n';
      var blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'snakespeak-recovery-' + displayName.replace(/[^a-zA-Z0-9_]/g, '') + '.txt';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 300);
      $('recDownloadBtn').textContent = '✓ Файл сохранён';
    };
    $('recConfirmChk').onchange = function () {
      $('recDoneBtn').disabled = !$('recConfirmChk').checked;
    };
    $('recDoneBtn').onclick = function () {
      closeModal();
      showView('profile');
    };
  }

  function openAuthModal(defaultTab) {
    var hasLocal = AUTH && AUTH.hasLocalProfile ? AUTH.hasLocalProfile() : false;
    var tab = defaultTab || 'login'; // 'login' | 'register' | 'recovery' | 'transfer'
    var sess = AUTH ? AUTH.getSession() : null;

    function renderAuthBox() {
      hasLocal = AUTH && AUTH.hasLocalProfile ? AUTH.hasLocalProfile() : false;
      var tabsHtml = '<div class="level-tabs" style="margin-bottom:12px">' +
        '<button type="button" class="level-chip' + (tab === 'login' ? ' is-on' : '') + '" data-atab="login">Войти</button>' +
        (!hasLocal ? '<button type="button" class="level-chip' + (tab === 'register' ? ' is-on' : '') + '" data-atab="register">Создать профиль</button>' : '') +
        '<button type="button" class="level-chip' + (tab === 'recovery' ? ' is-on' : '') + '" data-atab="recovery">Сброс пароля</button>' +
        '<button type="button" class="level-chip' + (tab === 'transfer' ? ' is-on' : '') + '" data-atab="transfer">Код переноса</button>' +
      '</div>';

      var bodyHtml = '';
      if (tab === 'transfer') {
        bodyHtml =
          '<p class="muted" style="margin:0 0 10px;font-size:.86rem">Зашифрованный код <code>SS1:...</code> позволяет перенести прогресс между Mac, iPhone и планшетом без облака и без ПДн.</p>' +
          (sess && !sess.isGuest
            ? '<div class="auth-field"><label class="auth-label">Экспорт профиля «' + esc(sess.displayName) + '»</label>' +
              '<div class="pw-wrap"><input type="password" id="trExpPass" class="auth-input" placeholder="Пароль от текущего профиля"><button type="button" class="pw-eye" data-eye="trExpPass">👁</button></div>' +
              '<button type="button" id="trExpBtn" class="btn3d blue sm" style="margin-top:6px">Сгенерировать код переноса</button>' +
              '<textarea id="trExpOut" class="auth-input" rows="2" readonly placeholder="Здесь появится код SS1:…" style="margin-top:6px;font-size:.78rem"></textarea></div>'
            : '') +
          '<div class="auth-field"><label class="auth-label">Импорт кода переноса</label>' +
            '<textarea id="trImpCode" class="auth-input" rows="2" placeholder="Вставьте код SS1:…"></textarea>' +
            '<div class="pw-wrap" style="margin-top:6px"><input type="password" id="trImpPass" class="auth-input" placeholder="Пароль от профиля"><button type="button" class="pw-eye" data-eye="trImpPass">👁</button></div>' +
            '<div id="authErrBox" class="auth-err"></div>' +
            '<button type="button" id="trImpBtn" class="btn3d green full" style="margin-top:8px">Восстановить прогресс из кода</button>' +
          '</div>';
      } else if (tab === 'recovery') {
        bodyHtml =
          '<p class="muted" style="margin:0 0 10px;font-size:.85rem">Введите ник и одноразовый ключ восстановления <code>SNAKE-XXXX-...</code>, чтобы задать новый пароль. Весь прогресс сохранится.</p>' +
          '<div class="auth-field">' +
            '<label class="auth-label" for="recNick">Ник профиля</label>' +
            '<input type="text" id="recNick" class="auth-input" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="snake_hero">' +
          '</div>' +
          '<div class="auth-field">' +
            '<label class="auth-label" for="recKeyInp">Ключ восстановления</label>' +
            '<input type="text" id="recKeyInp" class="auth-input" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="SNAKE-XXXX-XXXX-XXXX-XXXX">' +
          '</div>' +
          '<div class="auth-field">' +
            '<label class="auth-label" for="recNewPass">Новый пароль</label>' +
            '<div class="pw-wrap">' +
              '<input type="password" id="recNewPass" class="auth-input" autocomplete="new-password" placeholder="Не короче 6 символов">' +
              '<button type="button" class="pw-eye" data-eye="recNewPass" aria-label="Показать пароль">👁</button>' +
            '</div>' +
          '</div>' +
          '<div id="authErrBox" class="auth-err"></div>' +
          '<div class="modal-actions" style="margin-top:10px">' +
            '<button type="button" id="recResetBtn" class="btn3d green full">Сбросить пароль и войти</button>' +
          '</div>';
      } else if (tab === 'register' && hasLocal) {
        bodyHtml =
          '<p class="auth-err" style="margin:0 0 10px">На этом устройстве уже сохранён 1 локальный профиль. Войдите в него или сначала удалите его с устройства в разделе «Профиль».</p>' +
          '<div class="modal-actions"><button type="button" id="goLoginTabBtn" class="btn3d green full">Перейти ко входу</button></div>';
      } else {
        bodyHtml =
          '<div class="auth-field">' +
            '<label class="auth-label" for="authNick">Выдуманный ник</label>' +
            '<input type="text" id="authNick" class="auth-input" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="snake_hero">' +
            '<div id="nickHint" class="auth-hint">Латиница, цифры и _ (3–20 символов). Не вводите ФИО, почту или телефон.</div>' +
          '</div>' +
          '<div class="auth-field">' +
            '<label class="auth-label" for="authPass">Пароль</label>' +
            '<div class="pw-wrap">' +
              '<input type="password" id="authPass" class="auth-input" autocomplete="' + (tab === 'register' ? 'new-password' : 'current-password') + '" placeholder="Придумайте уникальный пароль">' +
              '<button type="button" class="pw-eye" data-eye="authPass" aria-label="Показать пароль">👁</button>' +
            '</div>' +
          '</div>' +
          '<div id="authErrBox" class="auth-err"></div>' +
          '<div id="nickSugBox" class="nick-sug-row" hidden></div>' +
          '<div class="modal-actions" style="margin-top:10px">' +
            '<button type="button" id="authSubmitBtn" class="btn3d green full">' + (tab === 'register' ? 'Создать профиль и получить ключ' : 'Войти в профиль') + '</button>' +
          '</div>' +
          (tab === 'login' ? '<button type="button" id="forgotPassLink" class="auth-link-btn">Забыли пароль? Восстановить по ключу →</button>' : '') +
          '<div class="auth-note">🔒 Личные данные не собираются. ' + (tab === 'register' ? 'После создания вы получите одноразовый Ключ восстановления на случай, если забудете пароль.' : '☁️ Профиль и прогресс автоматически синхронизируются между всеми Вашими устройствами (телефон, планшет, ноутбук) в зашифрованном виде без ПДн.') + '</div>';
      }

      openModal(
        '<div class="hero-snake">' + snakeImg('smart', 56, true) +
          '<div><h2 class="snake-scale-text" style="margin:0">Профиль без ПДн</h2><p class="muted" style="margin:2px 0 0;font-size:.84rem">Клиентское шифрование AES-256-GCM · без email и телефона</p></div></div>' +
        tabsHtml + bodyHtml +
        '<div class="modal-actions"><button type="button" id="mCloseAuth" class="btn3d full">Закрыть</button></div>'
      );

      $('modalBox').querySelectorAll('[data-atab]').forEach(function (b) {
        b.onclick = function () { tab = b.getAttribute('data-atab'); renderAuthBox(); };
      });
      $('modalBox').querySelectorAll('[data-eye]').forEach(function (b) {
        b.onclick = function () {
          var inp = $(b.getAttribute('data-eye'));
          if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
        };
      });
      $('mCloseAuth').onclick = closeModal;
      if ($('goLoginTabBtn')) $('goLoginTabBtn').onclick = function () { tab = 'login'; renderAuthBox(); };
      if ($('forgotPassLink')) $('forgotPassLink').onclick = function () { tab = 'recovery'; renderAuthBox(); };

      if (tab === 'transfer') {
        if ($('trExpBtn')) $('trExpBtn').onclick = async function () {
          try {
            var code = await AUTH.exportTransferCode(sess.displayName, $('trExpPass').value, state);
            $('trExpOut').value = code;
            $('trExpOut').select();
            try { await navigator.clipboard.writeText(code); } catch (e) {}
            $('authErrBox').textContent = '';
          } catch (err) { $('authErrBox').textContent = err.message; }
        };
        $('trImpBtn').onclick = async function () {
          try {
            var res = await AUTH.importTransferCode($('trImpCode').value, $('trImpPass').value);
            state = Object.assign(defaultState(), res.state);
            saveState(); applyTheme(); renderTopbar(); closeModal(); showView('profile');
          } catch (err) { $('authErrBox').textContent = err.message; }
        };
      } else if (tab === 'recovery') {
        $('recResetBtn').onclick = async function () {
          $('authErrBox').textContent = '';
          try {
            var res = await AUTH.resetPasswordWithRecovery($('recNick').value, $('recKeyInp').value, $('recNewPass').value);
            state = Object.assign(defaultState(), res.state || state);
            saveState(); applyTheme(); renderTopbar(); closeModal(); showView('profile');
          } catch (err) {
            $('authErrBox').textContent = err.message || 'Неверный ник или ключ восстановления';
          }
        };
      } else if ($('authNick')) {
        var nickInp = $('authNick');
        var nickHint = $('nickHint');
        var sugBox = $('nickSugBox');
        nickInp.addEventListener('input', function () {
          if (sugBox) { sugBox.hidden = true; sugBox.innerHTML = ''; }
          var v = AUTH.validateNick(nickInp.value);
          if (!nickInp.value.trim()) {
            nickInp.classList.remove('is-err');
            nickHint.className = 'auth-hint';
            nickHint.textContent = 'Латиница, цифры и _ (3–20 символов). Не вводите ФИО, почту или телефон.';
          } else if (!v.ok) {
            nickInp.classList.add('is-err');
            nickHint.className = 'auth-err';
            nickHint.textContent = v.msg;
          } else {
            nickInp.classList.remove('is-err');
            nickHint.className = 'auth-hint';
            nickHint.textContent = '✓ Ник подходит (личных данных нет).';
          }
        });
        $('authSubmitBtn').onclick = async function () {
          $('authErrBox').textContent = '';
          if (sugBox) { sugBox.hidden = true; sugBox.innerHTML = ''; }
          try {
            var res = await AUTH.registerOrLogin(nickInp.value, $('authPass').value, tab, state);
            state = Object.assign(defaultState(), res.state);
            saveState(); applyTheme(); renderTopbar();
            if (res.source === 'created' && res.recoveryKey) {
              showRecoveryKeyModal(res.displayName || nickInp.value.trim(), res.recoveryKey);
            } else {
              closeModal(); showView('profile');
            }
          } catch (err) {
            $('authErrBox').textContent = err.message || 'Неверный ник или пароль';
            if (err && err.code === 'NICK_UNAVAILABLE' && Array.isArray(err.suggestions) && err.suggestions.length && sugBox) {
              sugBox.innerHTML = '<span class="nick-sug-lbl">Свободные варианты:</span>' + err.suggestions.map(function (n) {
                return '<button type="button" class="nick-sug-btn" data-nsug="' + esc(n) + '">' + esc(n) + '</button>';
              }).join('');
              sugBox.hidden = false;
              sugBox.querySelectorAll('[data-nsug]').forEach(function (btn) {
                btn.onclick = function () {
                  nickInp.value = btn.getAttribute('data-nsug');
                  nickInp.dispatchEvent(new Event('input'));
                  $('authErrBox').textContent = '';
                };
              });
            }
          }
        };
      }
    }
    renderAuthBox();
  }

  function renderProfile() {
    var el = $('view-profile');
    var sess = AUTH ? AUTH.getSession() : null;
    var profiles = AUTH ? AUTH.listProfiles() : [];
    var doneCount = Object.keys(state.completed).length;
    var sitCount = Object.keys(state.doneSituations || {}).length;
    var vidCount = Object.keys(state.doneVideos || {}).length;

    var accountBanner = sess && !sess.isGuest
      ? '<div class="card">' +
          '<div class="hero-snake">' + snakeImg('happy', 58, true) +
            '<div><h3 style="margin:0">Профиль: ' + esc(sess.displayName) + '</h3>' +
            '<p class="muted" style="margin:2px 0 0;font-size:.84rem">Прогресс защищён шифрованием без ПДн · готов к переносу между устройствами</p></div></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="button" id="profTransferBtn" class="btn3d blue sm">🔑 Код переноса</button>' +
            '<button type="button" id="profLogoutBtn" class="btn3d coral sm">Выйти в гостя</button>' +
          '</div>' +
        '</div>'
      : '<div class="card">' +
          '<div class="hero-snake">' + snakeImg('smart', 58, true) +
            '<div><h3 style="margin:0">Гостевой режим (только это устройство)</h3>' +
            '<p class="muted" style="margin:2px 0 0;font-size:.84rem">' +
              (profiles.length ? 'На этом устройстве уже сохранён 1 локальный профиль. Войдите в него или удалите (×), чтобы создать новый.' : 'Создайте 1 уникальный профиль (ник + пароль без почты и ФИО) с Ключом восстановления.') +
            '</p></div></div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
            '<button type="button" id="profLoginBtn" class="btn3d green sm">Войти</button>' +
            (!profiles.length ? '<button type="button" id="profRegBtn" class="btn3d blue sm">Создать профиль</button>' : '') +
            '<button type="button" id="profTransferBtn" class="btn3d sm">🔑 Вставить код</button>' +
          '</div>' +
          (profiles.length ? '<div class="profile-chip-label">Профиль в этом браузере (виден только на этом устройстве):</div><div class="profile-chip-row">' + profiles.map(function (p) {
            return '<span class="profile-chip-wrap">' +
              '<button type="button" class="profile-chip" data-pchip="' + esc(p.displayName) + '" title="Войти по паролю">👤 ' + esc(p.displayName) + '</button>' +
              '<button type="button" class="profile-chip-del" data-pdel="' + esc(p.id) + '" data-pname="' + esc(p.displayName) + '" title="Забыть на этом устройстве" aria-label="Забыть профиль ' + esc(p.displayName) + ' на этом устройстве">×</button>' +
            '</span>';
          }).join('') + '</div>' : '') +
        '</div>';

    el.innerHTML = accountBanner +
      '<div class="card">' +
        '<div class="hero-snake">' + snakeImg('idle', 68, true) +
          '<div><h2 class="snake-scale-text" style="margin:0">Прогресс SnakeSpeak</h2><p class="muted" style="margin:4px 0 0">Уровень <b>' + state.level + '</b> · XP: <b>' + state.xp + '</b></p></div></div>' +
        '<div class="grid-2">' +
          '<div class="stat-box"><span class="stat-val" style="color:var(--blue)">' + state.level + '</span><span class="stat-lbl">Текущий уровень</span></div>' +
          '<div class="stat-box"><span class="stat-val" style="color:var(--green)">★ ' + state.xp + '</span><span class="stat-lbl">Очков опыта (XP)</span></div>' +
          '<div class="stat-box"><span class="stat-val" style="color:var(--amber)">⚡ ' + state.energy + '/' + ENERGY_MAX + '</span><span class="stat-lbl">Энергия (+1 / 2 мин)</span></div>' +
          '<div class="stat-box"><span class="stat-val" style="color:var(--coral)">❤️ ' + state.hearts + '/' + HEARTS_MAX + '</span><span class="stat-lbl">Жизни (+1/час)</span></div>' +
          '<div class="stat-box"><span class="stat-val">' + doneCount + ' / ' + DATA.UNITS.length + '</span><span class="stat-lbl">Блоков пути</span></div>' +
          '<div class="stat-box"><span class="stat-val">' + sitCount + ' / ' + V2.DIALOGUES.length + ' · ' + vidCount + '</span><span class="stat-lbl">Ситуации · Клипы</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<h3>Настройки</h3>' +
        '<div class="modal-actions" style="margin-top:8px">' +
          '<button type="button" id="profTestBtn" class="btn3d blue full">🎓 Пройти тест уровня (0 ⚡)</button>' +
          '<button type="button" id="profThemeBtn" class="btn3d full">' + (state.theme === 'dark' ? '☀️ Светлая тема' : '🌙 Тёмная тема') + '</button>' +
          '<button type="button" id="profSoundBtn" class="btn3d full">' + (state.soundOn ? '🔊 Звуки включены' : '🔇 Звуки выключены') + '</button>' +
          '<button type="button" id="profResetBtn" class="btn3d coral full">Сбросить прогресс текущего профиля</button>' +
          (sess && !sess.isGuest ? '<button type="button" id="profDeleteDeviceBtn" class="btn3d coral full">Удалить профиль с этого устройства</button>' : '') +
        '</div>' +
      '</div>';

    if ($('profLoginBtn')) $('profLoginBtn').onclick = function () { openAuthModal('login'); };
    if ($('profRegBtn')) $('profRegBtn').onclick = function () { openAuthModal('register'); };
    if ($('profTransferBtn')) $('profTransferBtn').onclick = function () { openAuthModal('transfer'); };
    if ($('profSwitchBtn')) $('profSwitchBtn').onclick = function () { openAuthModal('login'); };
    if ($('profLogoutBtn')) $('profLogoutBtn').onclick = function () {
      AUTH.logout();
      state = loadState();
      applyTheme(); renderTopbar(); renderProfile();
    };
    el.querySelectorAll('[data-pchip]').forEach(function (c) {
      c.onclick = function () { openAuthModal('login'); setTimeout(function () { if ($('authNick')) $('authNick').value = c.getAttribute('data-pchip'); }, 20); };
    });
    el.querySelectorAll('[data-pdel]').forEach(function (b) {
      b.onclick = function () {
        var pid = b.getAttribute('data-pdel');
        var pname = b.getAttribute('data-pname') || '';
        openModal(
          '<div class="hero-snake">' + snakeImg('oops', 60, true) +
            '<div><h2 class="snake-scale-text" style="margin:0">Забыть профиль «' + esc(pname) + '»?</h2>' +
            '<p class="muted" style="margin:4px 0 0;font-size:.86rem">Ник и локальный прогресс будут полностью удалены из этого браузера.</p></div></div>' +
          '<div class="modal-actions">' +
            '<button type="button" id="mDoForget" class="btn3d coral full">Удалить с этого устройства</button>' +
            '<button type="button" id="mNoForget" class="btn3d full">Отмена</button>' +
          '</div>'
        );
        $('mDoForget').onclick = function () {
          if (AUTH && AUTH.forgetProfile) AUTH.forgetProfile(pid);
          closeModal();
          state = loadState();
          applyTheme(); renderTopbar(); renderProfile();
        };
        $('mNoForget').onclick = closeModal;
      };
    });

    $('profTestBtn').onclick = startPlacementTest;
    $('profThemeBtn').onclick = function () { state.theme = state.theme === 'dark' ? 'light' : 'dark'; saveState(); applyTheme(); renderProfile(); };
    $('profSoundBtn').onclick = function () { state.soundOn = !state.soundOn; saveState(); renderProfile(); };
    if ($('profDeleteDeviceBtn') && sess && !sess.isGuest) {
      $('profDeleteDeviceBtn').onclick = function () {
        openModal(
          '<div class="hero-snake">' + snakeImg('oops', 60, true) +
            '<div><h2 class="snake-scale-text" style="margin:0">Удалить профиль «' + esc(sess.displayName) + '» с этого устройства?</h2>' +
            '<p class="muted" style="margin:4px 0 0;font-size:.86rem">Ник и локальный прогресс будут полностью удалены из этого браузера, а приложение перейдёт в гостевой режим.</p></div></div>' +
          '<div class="modal-actions">' +
            '<button type="button" id="mDoDelDevice" class="btn3d coral full">Удалить с этого устройства</button>' +
            '<button type="button" id="mNoDelDevice" class="btn3d full">Отмена</button>' +
          '</div>'
        );
        $('mDoDelDevice').onclick = function () {
          if (AUTH && AUTH.forgetProfile) AUTH.forgetProfile(sess.accountId);
          closeModal();
          state = loadState();
          applyTheme(); renderTopbar(); renderProfile();
        };
        $('mNoDelDevice').onclick = closeModal;
      };
    }
    $('profResetBtn').onclick = function () {
      openModal(
        '<div class="hero-snake">' + snakeImg('oops', 64, true) + '<div><h2 class="snake-scale-text">Сбросить прогресс?</h2><p class="muted" style="margin:4px 0 0">Уроки, словарь и очки текущего профиля будут очищены.</p></div></div>' +
        '<div class="modal-actions"><button type="button" id="mDoReset" class="btn3d coral full">Да, сбросить</button><button type="button" id="mNoReset" class="btn3d full">Отмена</button></div>'
      );
      $('mDoReset').onclick = function () {
        var keepTheme = state.theme;
        state = defaultState(); state.theme = keepTheme; state.onboarded = true;
        saveState(); renderTopbar(); closeModal(); showView('path');
      };
      $('mNoReset').onclick = closeModal;
    };
  }

  /* ==================== Модалки (приветствие, шпаргалка) ==================== */
  function openModal(html) { activeLiveModal = null; $('modalBox').innerHTML = html; $('modalBack').hidden = false; }
  function closeModal() { activeLiveModal = null; $('modalBack').hidden = true; }

  function openGuideModal(unitId) {
    var u = DATA.UNITS.find(function (x) { return x.id === unitId; });
    if (!u) return;
    var cost = unitEnergyCost(u);
    var rules = u.guide.rules.map(function (r) { return '<div class="rule-item">💡 ' + esc(r) + '</div>'; }).join('');
    var words = u.words.map(function (w) {
      return '<div class="word-row"><div><div class="word-en">' + esc(w.en) + ' <span class="word-tr">' + esc(w.tr || '') + '</span></div><div class="word-ru">' + esc(w.ru) + '</div></div>' +
        '<button type="button" class="speak-btn" data-say="' + esc(w.en) + '" aria-label="Озвучить">🔊</button></div>';
    }).join('');
    openModal(
      '<div class="hero-snake">' + snakeImg('smart', 64, true) + '<div><div class="q-badge">' + u.level + ' · Шпаргалка</div><h2 class="snake-scale-text" style="margin:4px 0 0">' + esc(u.guide.title) + '</h2></div></div>' +
      rules + '<h3 style="margin:12px 0 6px">Слова и фразы</h3>' + words +
      '<div class="modal-actions"><button type="button" id="mGoLesson" class="btn3d green full">Начать урок (' + cost + ' ⚡)</button><button type="button" id="mCloseGuide" class="btn3d full">Закрыть</button></div>'
    );
    $('modalBox').querySelectorAll('[data-say]').forEach(function (b) { b.onclick = function () { speak(b.getAttribute('data-say'), false); }; });
    $('mGoLesson').onclick = function () { closeModal(); startUnitLesson(u); };
    $('mCloseGuide').onclick = closeModal;
  }

  function showWelcomeModal() {
    var hasLoc = AUTH && AUTH.hasLocalProfile ? AUTH.hasLocalProfile() : false;
    openModal(
      '<div style="text-align:center">' + snakeImg('idle', 84, true) +
      '<h2 class="snake-scale-text" style="margin:8px 0 6px">Добро пожаловать в SnakeSpeak!</h2>' +
      '<p class="muted" style="margin:0 0 12px;font-size:.9rem">Создайте бесплатный профиль (ник + пароль без почты и ПДн), чтобы открыть все уроки, Ситуации и Кино и сохранить прогресс.</p></div>' +
      '<div class="modal-actions">' +
        (!hasLoc ? '<button type="button" id="wCreateProf" class="btn3d green full">Создать профиль (ник + пароль)</button>' : '') +
        '<button type="button" id="wLoginProf" class="btn3d ' + (hasLoc ? 'green' : 'blue') + ' full">Войти</button>' +
      '</div>' +
      '<button type="button" id="wTryGuest" class="auth-link-btn" style="margin-top:10px">Попробовать как гость (1-й урок и тест)</button>'
    );
    if ($('wCreateProf')) $('wCreateProf').onclick = function () { state.onboarded = true; saveState(); openAuthModal('register'); };
    $('wLoginProf').onclick = function () { state.onboarded = true; saveState(); openAuthModal('login'); };
    $('wTryGuest').onclick = function () { state.onboarded = true; saveState(); closeModal(); showView('path'); };
  }

  /* ==================== 6. Движок уроков, блица ⚡ и испытаний ❤️ (100dvh без скролла) ==================== */
  var session = null;
  var questionTimerId = null;

  function clearQuestionTimer() {
    if (questionTimerId) { clearInterval(questionTimerId); questionTimerId = null; }
  }
  function openLessonOverlay() { $('lessonOverlay').hidden = false; }
  function closeLesson() {
    clearQuestionTimer();
    if (window.LQ_VOSK) window.LQ_VOSK.stop();
    if (currentAudio) { try { currentAudio.pause(); } catch (e) {} currentAudio = null; }
    $('lessonOverlay').hidden = true;
    session = null;
    dlgSession = null;
    cinemaSession = null;
    renderTopbar();
  }
  $('lessonClose').addEventListener('click', closeLesson);

  function startUnitLesson(unit) {
    tickEconomy();
    if (state.hearts <= 0) { openHeartsModal(true); return; }
    var cost = unitEnergyCost(unit);
    if (!spendEnergy(cost)) return;
    var qs = unit.lessons.filter(function (q) { return !(q.type === 'listen' && Date.now() < state.audioSkipUntil); });
    session = { kind: 'unit', unit: unit, queue: qs, index: 0, mistakes: 0, answered: false, pickedTiles: [], selected: null };
    openLessonOverlay();
    renderQuestion();
  }

  function startEnergyMistakeDrill() {
    if (bonusEnergyUsed24h() >= ENERGY_BONUS_CAP_24H) { openEnergyModal(0); return; }
    var pool = [];
    if (state.mistakes.length) pool = state.mistakes.slice(0, 3);
    if (pool.length < 3) {
      DATA.UNITS.forEach(function (u) {
        u.lessons.forEach(function (q) { if (q.type === 'choice' || q.type === 'tiles') pool.push(q); });
      });
    }
    session = { kind: 'energy-drill', queue: shuffle(pool).slice(0, 3), index: 0, mistakes: 0, answered: false, pickedTiles: [], selected: null };
    openLessonOverlay();
    renderQuestion();
  }

  function startEnergyBlitz() {
    if (bonusEnergyUsed24h() >= ENERGY_BONUS_CAP_24H) { openEnergyModal(0); return; }
    var words = [];
    DATA.UNITS.forEach(function (u) { (u.words || []).forEach(function (w) { words.push(w); }); });
    var picked = shuffle(words).slice(0, 5);
    var qs = picked.map(function (w) {
      var wrong = shuffle(words.filter(function (x) { return x.ru !== w.ru; })).slice(0, 3).map(function (x) { return x.ru; });
      return { type: 'choice', prompt: 'Быстро переведите: «' + w.en + '»', speak: w.en, options: shuffle([w.ru].concat(wrong)), answer: w.ru };
    });
    session = { kind: 'blitz', queue: qs, index: 0, correct: 0, mistakes: 0, deadline: Date.now() + 30000, answered: false, pickedTiles: [], selected: null };
    openLessonOverlay();
    renderQuestion();
    clearQuestionTimer();
    questionTimerId = setInterval(function () {
      if (!session || session.kind !== 'blitz') { clearQuestionTimer(); return; }
      var left = Math.max(0, Math.ceil((session.deadline - Date.now()) / 1000));
      if ($('lessonMeta')) $('lessonMeta').textContent = '⏱ ' + left + 'с · ' + session.correct + '/5';
      if (left <= 0) { clearQuestionTimer(); finishBlitz(); }
    }, 250);
  }

  function finishBlitz() {
    clearQuestionTimer();
    var ok = session && session.correct >= 4;
    var gained = ok ? grantBonusEnergy(ENERGY_BLITZ_GAIN) : 0;
    chime(ok);
    openModal(
      '<div style="text-align:center">' + snakeImg(ok ? 'happy' : 'oops', 92, true) +
      '<h2 class="snake-scale-text" style="margin-top:6px">' + (ok ? ('Блиц пройден!' + (gained ? ' +' + gained + ' ⚡' : '')) : 'Немного не хватило') + '</h2>' +
      '<p class="muted">Верных ответов: <b>' + (session ? session.correct : 0) + ' из 5</b>' +
        (ok ? (gained ? '. Энергия пополнена (за 24 ч: ' + bonusEnergyUsed24h() + ' / ' + ENERGY_BONUS_CAP_24H + ' ⚡).' : '. Суточный лимит доп. энергии (' + ENERGY_BONUS_CAP_24H + ' ⚡) исчерпан.') : '. Для +' + ENERGY_BLITZ_GAIN + ' ⚡ нужно минимум 4 верных за 30 секунд.') + '</p></div>' +
      '<div class="modal-actions"><button type="button" id="mBlitzDone" class="btn3d green full">Готово</button></div>'
    );
    $('mBlitzDone').onclick = function () { closeModal(); closeLesson(); };
  }

  /* ---- Испытания за ❤️ жизнь (0 ошибок, 25с на вопрос в Идеальной серии, 3 ступени в Испытании змейки) ---- */
  function startHeartPerfectRun() {
    if (manualHeartsUsed24h() >= HEART_CAP_24H) { openHeartsModal(false); return; }
    var tilesPool = [], listenPool = [], typePool = [];
    DATA.UNITS.forEach(function (u) {
      u.lessons.forEach(function (q) {
        if (q.type === 'tiles') tilesPool.push(q);
        else if (q.type === 'listen') listenPool.push(q);
        else if (q.type === 'type') typePool.push(q);
      });
    });
    var qs = []
      .concat(shuffle(tilesPool).slice(0, 2))
      .concat(shuffle(listenPool).slice(0, 1))
      .concat(shuffle(typePool).slice(0, 2));
    if (qs.length < 5) {
      DATA.UNITS.forEach(function (u) { u.lessons.forEach(function (q) { if (qs.length < 5 && q.type === 'choice') qs.push(q); }); });
    }
    session = { kind: 'heart-perfect', queue: qs.slice(0, 5), index: 0, mistakes: 0, qLimitSec: 25, answered: false, pickedTiles: [], selected: null };
    openLessonOverlay();
    renderQuestion();
  }

  function startHeartSnakeTrial() {
    if (manualHeartsUsed24h() >= HEART_CAP_24H) { openHeartsModal(false); return; }
    var trials = [
      {
        type: 'tiles',
        prompt: 'Ступень 1/3 · Соберите предложение без ошибок: «Я бы хотел чашку кофе, пожалуйста»',
        bank: ['I', 'would', 'like', 'a', 'cup', 'of', 'coffee', 'please', 'tea', 'want'],
        answer: 'I would like a cup of coffee please'
      },
      {
        type: 'type',
        prompt: 'Ступень 2/3 · Аудиодиктант: прослушайте и напишите фразу по-английски',
        speak: 'Could you speak a bit slower please',
        hint: '6–7 слов (вежливая просьба говорить медленнее)',
        accept: ['Could you speak a bit slower please', 'Could you speak slower please', 'Could you speak a little slower please']
      },
      {
        type: 'type',
        prompt: 'Ступень 3/3 · Найдите ошибку и напишите правильно: «She don\'t like coffee»',
        hint: 'Исправьте форму глагола для she (3-е лицо ед. ч.)',
        accept: ["She doesn't like coffee", 'She does not like coffee']
      }
    ];
    session = { kind: 'heart-trial', queue: trials, index: 0, mistakes: 0, answered: false, pickedTiles: [], selected: null };
    openLessonOverlay();
    renderQuestion();
  }

  function failHeartChallenge(reason) {
    clearQuestionTimer();
    chime(false);
    openModal(
      '<div style="text-align:center">' + snakeImg('oops', 92, true) +
      '<h2 class="snake-scale-text" style="margin-top:6px">Испытание прервано</h2>' +
      '<p class="muted">' + esc(reason) + ' В испытании за ❤️ жизнь нельзя допускать ошибок — попробуйте снова!</p></div>' +
      '<div class="modal-actions"><button type="button" id="mFailH" class="btn3d blue full">Понятно</button></div>'
    );
    $('mFailH').onclick = function () { closeModal(); closeLesson(); };
  }

  function winHeartChallenge() {
    clearQuestionTimer();
    var ok = grantManualHeart();
    chime(true);
    openModal(
      '<div style="text-align:center">' + snakeImg('happy', 96, true) +
      '<h2 class="snake-scale-text" style="margin-top:6px">' + (ok ? 'Идеально! +1 ❤️' : 'Испытание пройдено!') + '</h2>' +
      '<p class="muted">' + (ok ? 'Восстановлено за 24 ч: ' + manualHeartsUsed24h() + ' / ' + HEART_CAP_24H + ' ❤️.' : 'Дневной лимит 5 / 5 ❤️ уже достигнут.') + '</p></div>' +
      '<div class="modal-actions"><button type="button" id="mWinH" class="btn3d green full">Продолжить</button></div>'
    );
    $('mWinH').onclick = function () { closeModal(); closeLesson(); };
  }

  /* ---- Тест уровня (0 ⚡) ---- */
  function startPlacementTest() {
    var byLv = { A0: [], A1: [], A2: [], B1: [] };
    if (Array.isArray(DATA.PLACEMENT_BANK)) {
      DATA.PLACEMENT_BANK.forEach(function (q) { if (byLv[q.level]) byLv[q.level].push(q); });
    } else if (DATA.PLACEMENT_BANK && typeof DATA.PLACEMENT_BANK === 'object') {
      Object.keys(byLv).forEach(function (k) {
        if (Array.isArray(DATA.PLACEMENT_BANK[k])) byLv[k] = DATA.PLACEMENT_BANK[k].slice();
      });
    }
    Object.keys(byLv).forEach(function (k) { byLv[k] = shuffle(byLv[k]); });
    session = { kind: 'placement', byLv: byLv, curLvIdx: 0, asked: 0, maxQ: 8, okByLv: { A0: 0, A1: 0, A2: 0, B1: 0 }, answered: false, pickedTiles: [], selected: null };
    openLessonOverlay();
    nextPlacementQuestion();
  }

  function nextPlacementQuestion() {
    if (session.asked >= session.maxQ) { finishPlacementTest(); return; }
    var lv = LEVEL_ORDER[session.curLvIdx];
    var q = session.byLv[lv].pop();
    if (!q) {
      for (var i = 0; i < LEVEL_ORDER.length; i++) {
        if (session.byLv[LEVEL_ORDER[i]].length) { q = session.byLv[LEVEL_ORDER[i]].pop(); break; }
      }
    }
    if (!q) { finishPlacementTest(); return; }
    session.currentQ = q;
    renderQuestion();
  }

  function renderQuestion() {
    clearQuestionTimer();
    var q = session.kind === 'placement' ? session.currentQ : session.queue[session.index];
    if (!q) {
      if (session.kind === 'blitz') finishBlitz();
      else if (session.kind === 'heart-perfect' || session.kind === 'heart-trial') winHeartChallenge();
      else finishLesson();
      return;
    }
    session.currentQ = q;
    session.answered = false;
    session.selected = null;
    session.pickedTiles = [];

    var total = session.kind === 'placement' ? session.maxQ : session.queue.length;
    var cur = session.kind === 'placement' ? session.asked : session.index;
    $('lessonProg').style.width = Math.round((cur / total) * 100) + '%';

    if (session.kind === 'placement') $('lessonMeta').textContent = '🎓 ' + (cur + 1) + '/' + total;
    else if (session.kind === 'blitz') $('lessonMeta').textContent = '⏱ ' + Math.max(0, Math.ceil((session.deadline - Date.now()) / 1000)) + 'с · ' + session.correct + '/5';
    else if (session.kind === 'heart-perfect') {
      var leftSec = session.qLimitSec || 25;
      $('lessonMeta').textContent = '🎯 ' + (cur + 1) + '/5 · ' + leftSec + 'с';
      questionTimerId = setInterval(function () {
        if (!session || session.answered) { clearQuestionTimer(); return; }
        leftSec--;
        if ($('lessonMeta')) $('lessonMeta').textContent = '🎯 ' + (cur + 1) + '/5 · ' + leftSec + 'с';
        if (leftSec <= 0) failHeartChallenge('Время на вопрос (25 сек) вышло.');
      }, 1000);
    } else if (session.kind === 'heart-trial') $('lessonMeta').textContent = '🐍 ' + (cur + 1) + '/3 · 0 ошибок';
    else if (session.kind === 'energy-drill') $('lessonMeta').textContent = '⚡ ' + (cur + 1) + '/' + total;
    else $('lessonMeta').textContent = '❤️ ' + state.hearts;

    var body = $('lessonBody');
    var badge = session.kind === 'placement' ? 'Тест · ' + q.level :
      session.kind === 'blitz' ? '⚡ Блиц змейки' :
      session.kind === 'heart-perfect' ? '🎯 Идеальная серия (0 ошибок)' :
      session.kind === 'heart-trial' ? '🐍 Испытание змейки' :
      q.type === 'listen' ? '🎧 Аудирование' : q.type === 'tiles' ? '🧩 Соберите фразу' : q.type === 'pairs' ? '🔗 Найдите пары' : q.type === 'type' ? '⌨️ Введите ответ' : '✨ Выбор ответа';

    var html = '<div class="q-badge">' + esc(badge) + '</div><h2 class="q-title">' + esc(q.prompt) + '</h2>';

    if (q.type === 'choice') {
      if (q.speak) html += '<div class="q-prompt-box"><button type="button" class="speak-btn" id="qSpeakBtn" aria-label="Прослушать">🔊</button><span class="q-prompt-text">' + esc(q.speak) + '</span></div>';
      var opts = shuffle(q.options);
      session._opts = opts;
      html += '<div class="choices">' + opts.map(function (o, i) {
        return '<button type="button" class="choice-card" data-opt="' + i + '"><span class="choice-num">' + (i + 1) + '</span><span>' + esc(o) + '</span></button>';
      }).join('') + '</div>';
    } else if (q.type === 'listen') {
      html += '<div class="audio-controls"><button type="button" class="speak-btn speak-btn-lg" id="qSpeakBtn" aria-label="Прослушать">🔊</button><button type="button" class="btn3d sm" id="qSlowBtn">🐢 0.7×</button></div>';
      if (q.mode === 'tiles') {
        var bank = shuffle(q.bank); session._bank = bank;
        html += '<div id="ansLine" class="answer-line"><span class="muted">Нажимайте слова по порядку…</span></div><div id="tileBank" class="tile-bank">' + bank.map(function (w, i) { return '<button type="button" class="tile" data-ti="' + i + '">' + esc(w) + '</button>'; }).join('') + '</div>';
      } else {
        var lopts = shuffle(q.options); session._opts = lopts;
        html += '<div class="choices">' + lopts.map(function (o, i) { return '<button type="button" class="choice-card" data-opt="' + i + '"><span class="choice-num">' + (i + 1) + '</span><span>' + esc(o) + '</span></button>'; }).join('') + '</div>';
      }
      if (session.kind === 'unit' || session.kind === 'placement') {
        html += '<button type="button" id="skipAudioBtn" class="link-muted">Не могу сейчас слушать (пропустить на 15 мин)</button>';
      }
    } else if (q.type === 'tiles') {
      if (q.speak) html += '<div class="audio-controls"><button type="button" class="btn3d sm" id="qSpeakBtn">🔊 Послушать подсказку</button></div>';
      var tbank = shuffle(q.bank); session._bank = tbank;
      html += '<div id="ansLine" class="answer-line"><span class="muted">Собирайте фразу из плиток ниже…</span></div><div id="tileBank" class="tile-bank">' + tbank.map(function (w, i) { return '<button type="button" class="tile" data-ti="' + i + '">' + esc(w) + '</button>'; }).join('') + '</div>';
    } else if (q.type === 'pairs') {
      var lefts = shuffle(q.pairs.map(function (p, i) { return { id: i, text: p[0] }; }));
      var rights = shuffle(q.pairs.map(function (p, i) { return { id: i, text: p[1] }; }));
      session.pairState = { selL: null, selR: null, matched: 0, total: q.pairs.length };
      html += '<div class="pairs-grid"><div class="pairs-col">' + lefts.map(function (x) { return '<button type="button" class="pair-btn" data-pl="' + x.id + '">' + esc(x.text) + '</button>'; }).join('') + '</div><div class="pairs-col">' + rights.map(function (x) { return '<button type="button" class="pair-btn" data-pr="' + x.id + '">' + esc(x.text) + '</button>'; }).join('') + '</div></div>';
    } else if (q.type === 'type') {
      if (q.speak) html += '<div class="audio-controls"><button type="button" class="speak-btn speak-btn-lg" id="qSpeakBtn" aria-label="Прослушать">🔊</button><button type="button" class="btn3d sm" id="qSlowBtn">🐢 0.7×</button></div>';
      if (q.hint) html += '<p class="muted" style="margin:0;font-size:.86rem">Подсказка: ' + esc(q.hint) + '</p>';
      html += '<input type="text" id="typeInput" class="type-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Введите ответ на английском…">';
    }

    body.innerHTML = html;

    if ($('qSpeakBtn')) $('qSpeakBtn').onclick = function () { speak(q.speak, false); };
    if ($('qSlowBtn')) $('qSlowBtn').onclick = function () { speak(q.speak, true); };
    if ($('skipAudioBtn')) $('skipAudioBtn').onclick = function () {
      state.audioSkipUntil = Date.now() + 15 * 60 * 1000; saveState();
      if (session.kind === 'placement') { session.asked++; nextPlacementQuestion(); } else { session.index++; renderQuestion(); }
    };

    if (q.type === 'choice' || (q.type === 'listen' && q.mode !== 'tiles')) {
      body.querySelectorAll('.choice-card').forEach(function (c) {
        c.addEventListener('click', function () {
          if (session.answered) return;
          body.querySelectorAll('.choice-card').forEach(function (x) { x.classList.remove('is-sel'); });
          c.classList.add('is-sel');
          session.selected = session._opts[Number(c.getAttribute('data-opt'))];
          if (session.kind === 'blitz') { checkAnswer(); return; }
          renderFootReady(true);
        });
      });
    } else if (q.type === 'tiles' || (q.type === 'listen' && q.mode === 'tiles')) {
      bindTiles();
    } else if (q.type === 'pairs') {
      bindPairs();
    } else if (q.type === 'type') {
      var inp = $('typeInput');
      inp.focus();
      inp.addEventListener('input', function () { renderFootReady(inp.value.trim().length > 0); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !session.answered && inp.value.trim()) checkAnswer(); });
    }

    if (q.type === 'listen' || (q.type === 'type' && q.speak)) setTimeout(function () { speak(q.speak, false); }, 180);
    renderFootReady(false);
  }

  function bindTiles() {
    var bankEl = $('tileBank'), lineEl = $('ansLine');
    function redrawLine() {
      if (!session.pickedTiles.length) { lineEl.innerHTML = '<span class="muted">Собирайте фразу из плиток ниже…</span>'; renderFootReady(false); return; }
      lineEl.innerHTML = session.pickedTiles.map(function (t, pos) { return '<button type="button" class="tile" data-pos="' + pos + '">' + esc(t.word) + '</button>'; }).join('');
      lineEl.querySelectorAll('.tile').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (session.answered) return;
          var pos = Number(btn.getAttribute('data-pos'));
          var rem = session.pickedTiles.splice(pos, 1)[0];
          var orig = bankEl.querySelector('[data-ti="' + rem.ti + '"]');
          if (orig) orig.classList.remove('is-used');
          redrawLine();
        });
      });
      renderFootReady(true);
    }
    bankEl.querySelectorAll('.tile').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (session.answered || btn.classList.contains('is-used')) return;
        var ti = Number(btn.getAttribute('data-ti'));
        btn.classList.add('is-used');
        session.pickedTiles.push({ ti: ti, word: session._bank[ti] });
        redrawLine();
      });
    });
  }

  function bindPairs() {
    var ps = session.pairState;
    function tryMatch() {
      if (ps.selL === null || ps.selR === null) return;
      var bL = $('lessonBody').querySelector('[data-pl="' + ps.selL + '"]');
      var bR = $('lessonBody').querySelector('[data-pr="' + ps.selR + '"]');
      if (ps.selL === ps.selR) {
        chime(true);
        bL.classList.remove('is-sel'); bR.classList.remove('is-sel');
        bL.classList.add('is-done'); bR.classList.add('is-done');
        ps.matched++;
        ps.selL = null; ps.selR = null;
        if (ps.matched >= ps.total) {
          session.answered = true;
          showSingleRowFoot(true, 'Все пары найдены!', '');
        }
      } else {
        chime(false);
        bL.classList.add('is-bad'); bR.classList.add('is-bad');
        setTimeout(function () {
          bL.classList.remove('is-bad', 'is-sel'); bR.classList.remove('is-bad', 'is-sel');
          ps.selL = null; ps.selR = null;
        }, 360);
      }
    }
    $('lessonBody').querySelectorAll('[data-pl]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.classList.contains('is-done')) return;
        $('lessonBody').querySelectorAll('[data-pl]').forEach(function (x) { x.classList.remove('is-sel'); });
        b.classList.add('is-sel'); ps.selL = Number(b.getAttribute('data-pl')); tryMatch();
      });
    });
    $('lessonBody').querySelectorAll('[data-pr]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.classList.contains('is-done')) return;
        $('lessonBody').querySelectorAll('[data-pr]').forEach(function (x) { x.classList.remove('is-sel'); });
        b.classList.add('is-sel'); ps.selR = Number(b.getAttribute('data-pr')); tryMatch();
      });
    });
  }

  function renderFootReady(canCheck) {
    var foot = $('lessonFoot');
    foot.className = 'lesson-foot';
    $('footInner').innerHTML =
      '<div class="fb-wrap"><span class="muted" style="font-size:.86rem">' + (session.kind === 'blitz' ? 'Нажмите правильный перевод!' : 'Выберите ответ и проверьте') + '</span></div>' +
      (session.kind === 'blitz' ? '' : '<button type="button" id="checkBtn" class="btn3d green"' + (canCheck ? '' : ' disabled') + '>Проверить</button>');
    if ($('checkBtn')) $('checkBtn').onclick = checkAnswer;
  }

  function showSingleRowFoot(ok, title, note) {
    var foot = $('lessonFoot');
    foot.className = 'lesson-foot ' + (ok ? 'is-ok' : 'is-bad');
    $('footInner').innerHTML =
      '<div class="fb-wrap"><div class="fb-title">' + esc(title) + '</div>' + (note ? '<div class="fb-note">' + esc(note) + '</div>' : '') + '</div>' +
      '<button type="button" id="nextBtn" class="btn3d ' + (ok ? 'green' : 'coral') + '">Далее →</button>';
    $('nextBtn').onclick = advanceSession;
  }

  function advanceSession() {
    if (!session) return;
    if (session.kind === 'placement') {
      session.asked++;
      nextPlacementQuestion();
    } else if (session.kind === 'unit' && state.hearts <= 0) {
      closeLesson();
      openHeartsModal(true);
    } else {
      session.index++;
      renderQuestion();
    }
  }

  function checkAnswer() {
    if (!session || session.answered) return;
    var q = session.currentQ;
    var ok = false, expected = '';

    if (q.type === 'choice' || (q.type === 'listen' && q.mode !== 'tiles')) {
      ok = session.selected === q.answer;
      expected = q.answer;
      $('lessonBody').querySelectorAll('.choice-card').forEach(function (c) {
        var val = session._opts[Number(c.getAttribute('data-opt'))];
        if (val === q.answer) c.classList.add('is-ok');
        else if (val === session.selected && !ok) c.classList.add('is-bad');
      });
    } else if (q.type === 'tiles' || (q.type === 'listen' && q.mode === 'tiles')) {
      var built = session.pickedTiles.map(function (t) { return t.word; }).join(' ');
      ok = normText(built) === normText(q.answer);
      expected = q.answer;
    } else if (q.type === 'type') {
      var typed = normText($('typeInput').value);
      var accepts = (q.accept || [q.answer]).map(normText);
      ok = accepts.indexOf(typed) !== -1;
      expected = (q.accept && q.accept[0]) || q.answer;
    }

    session.answered = true;
    chime(ok);

    if (session.kind === 'blitz') {
      if (ok) session.correct++;
      session.index++;
      setTimeout(function () { if (session && session.kind === 'blitz') renderQuestion(); }, 220);
      return;
    }

    if (session.kind === 'heart-perfect' || session.kind === 'heart-trial') {
      if (!ok) {
        failHeartChallenge('Верный ответ: «' + expected + '».');
        return;
      }
      showSingleRowFoot(true, '✅ Точно!', '');
      return;
    }

    if (session.kind === 'placement') {
      if (ok) {
        session.okByLv[q.level] = (session.okByLv[q.level] || 0) + 1;
        session.curLvIdx = Math.min(LEVEL_ORDER.length - 1, session.curLvIdx + 1);
      } else {
        session.curLvIdx = Math.max(0, session.curLvIdx - 1);
      }
    } else if (!ok) {
      session.mistakes++;
      if (session.kind === 'unit') {
        loseHeart();
        if (!state.mistakes.some(function (m) { return m.prompt === q.prompt; })) state.mistakes.push(q);
      }
    }
    saveState();

    showSingleRowFoot(
      ok,
      ok ? '✅ Верно!' : '❌ Не совсем так',
      ok ? '' : 'Верный ответ: ' + expected
    );
  }

  function finishLesson() {
    clearQuestionTimer();
    if (session.kind === 'energy-drill') {
      var gained = grantBonusEnergy(ENERGY_DRILL_GAIN);
      state.mistakes = state.mistakes.slice(3);
      state.xp += 15;
      bumpStreak();
      saveState();
      renderTopbar();
      chime(true);
      openModal(
        '<div style="text-align:center">' + snakeImg('happy', 96, true) +
        '<h2 class="snake-scale-text" style="margin-top:8px">Повторение завершено!' + (gained ? ' +' + gained + ' ⚡' : '') + '</h2>' +
        '<p class="muted">Слова закреплены (+15 XP). ' + (gained ? 'Доп. энергия за 24 ч: ' + bonusEnergyUsed24h() + ' / ' + ENERGY_BONUS_CAP_24H + ' ⚡.' : 'Суточный лимит доп. энергии (' + ENERGY_BONUS_CAP_24H + ' ⚡) исчерпан.') + '</p></div>' +
        '<div class="modal-actions"><button type="button" id="mDrillDone" class="btn3d green full">Продолжить</button></div>'
      );
      $('mDrillDone').onclick = function () { closeModal(); closeLesson(); showView(currentView); };
      return;
    }

    var u = session.unit;
    state.completed[u.id] = 'done';
    addWordsToSrs(u);
    var xpGain = session.mistakes === 0 ? 30 : 20;
    state.xp += xpGain;
    bumpStreak();
    var allLvDone = DATA.UNITS.filter(function (x) { return x.level === state.level; }).every(function (x) { return !!state.completed[x.id]; });
    var curIdx = LEVEL_ORDER.indexOf(state.level);
    if (allLvDone && curIdx < LEVEL_ORDER.length - 1) state.level = LEVEL_ORDER[curIdx + 1];
    saveState();
    renderTopbar();
    chime(true);
    openModal(
      '<div style="text-align:center">' + snakeImg('happy', 96, true) +
      '<h2 class="snake-scale-text" style="margin-top:8px">Урок пройден!</h2>' +
      '<p class="muted">Блок «' + esc(u.title) + '» · +' + xpGain + ' XP · Ошибок: ' + session.mistakes + '</p></div>' +
      '<div class="modal-actions"><button type="button" id="mUnitDone" class="btn3d green full">К карте пути</button></div>'
    );
    $('mUnitDone').onclick = function () { closeModal(); closeLesson(); showView('path'); };
  }

  function finishPlacementTest() {
    var assigned = 'A0';
    if ((session.okByLv.B1 || 0) >= 2) assigned = 'B1';
    else if ((session.okByLv.A2 || 0) >= 2) assigned = 'A2';
    else if ((session.okByLv.A1 || 0) >= 1 && (session.okByLv.A0 || 0) >= 1) assigned = 'A1';
    state.level = assigned;
    var assignedIdx = LEVEL_ORDER.indexOf(assigned);
    DATA.UNITS.forEach(function (u) {
      if (LEVEL_ORDER.indexOf(u.level) < assignedIdx) {
        if (!state.completed[u.id]) state.completed[u.id] = 'tested';
        addWordsToSrs(u);
      }
    });
    state.xp += 30;
    bumpStreak();
    saveState();
    renderTopbar();
    chime(true);
    var lvObj = DATA.LEVELS.find(function (l) { return l.id === assigned; }) || DATA.LEVELS[0];
    openModal(
      '<div style="text-align:center">' + snakeImg('happy', 96, true) +
      '<div class="q-badge" style="margin:8px auto">Результат теста</div>' +
      '<h2 class="snake-scale-text" style="margin-top:6px">Ваш уровень: ' + esc(lvObj.name) + '</h2>' +
      '<p class="muted">' + esc(lvObj.desc) + '. Предыдущие блоки открыты (+30 XP).</p></div>' +
      '<div class="modal-actions"><button type="button" id="mTestDone" class="btn3d green full">Открыть мой путь (' + assigned + ')</button></div>'
    );
    $('mTestDone').onclick = function () { closeModal(); closeLesson(); showView('path'); };
  }

  /* ==================== Тик-таймер (⚡, ❤️ и таймер обновления 10 клипов раз в час) ==================== */
  setInterval(function () {
    tickEconomy();
    updateLiveModalTimers();
    if (currentView === 'cinema' && window.getHourlyCinemaBatch) {
      var b = window.getHourlyCinemaBatch(Date.now(), state.doneVideos);
      if (b.hourBucket !== cinemaHourBucket) {
        renderCinema();
      } else if ($('cinemaTimer')) {
        $('cinemaTimer').textContent = '🕒 Новые 10 клипов через ' + fmtMMSS(b.nextUpdateMs);
      }
    }
  }, 1000);

  /* ==================== Инициализация ==================== */
  document.querySelectorAll('.nav-btn').forEach(function (b) {
    b.addEventListener('click', function () { showView(b.getAttribute('data-view')); });
  });
  $('topTestBtn').addEventListener('click', startPlacementTest);
  $('topLevel').addEventListener('click', function () { state.filterLevel = state.level; saveState(); showView('path'); });
  $('topEnergyBtn').addEventListener('click', function () { openEnergyModal(0); });
  $('topHeartsBtn').addEventListener('click', function () { openHeartsModal(false); });
  if ($('guestBannerBtn')) $('guestBannerBtn').addEventListener('click', function () {
    var hasLoc = AUTH && AUTH.hasLocalProfile ? AUTH.hasLocalProfile() : false;
    openAuthModal(hasLoc ? 'login' : 'register');
  });

  tickEconomy();
  applyTheme();
  renderTopbar();
  showView('path');
  if (isGuestMode() && !state.onboarded) showWelcomeModal();
  window.__lq = { state: state, startPlacementTest: startPlacementTest, showView: showView, openEnergyModal: openEnergyModal, openHeartsModal: openHeartsModal, openAuthModal: openAuthModal };
})();
