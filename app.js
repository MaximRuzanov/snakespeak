/* app.js — SnakeSpeak v1: игровой PWA-тренажёр английского (A0–B1) с белой змейкой */
(function () {
  'use strict';

  var DATA = window.LQ_DATA;
  var LEVEL_ORDER = ['A0', 'A1', 'A2', 'B1'];
  var STORAGE_KEY = 'lq.state.v1';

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

  /* ==================== Белая змейка (SVG-маскот, 4 эмоции) ==================== */
  function snakeSVG(mood, size) {
    var sz = size || 72;
    var m = mood || 'greet';
    var cls = m === 'happy' ? 'snake-happy' : m === 'support' ? 'snake-support' : 'snake-greet';
    var eyes = m === 'happy'
      ? '<path d="M40 42 Q46 35 52 42" fill="none" stroke="#1E293B" stroke-width="3.2" stroke-linecap="round"/><path d="M68 42 Q74 35 80 42" fill="none" stroke="#1E293B" stroke-width="3.2" stroke-linecap="round"/>'
      : '<circle cx="46" cy="42" r="5.2" fill="#1E293B"/><circle cx="47.8" cy="40.2" r="1.9" fill="#FFFFFF"/><circle cx="74" cy="42" r="5.2" fill="#1E293B"/><circle cx="75.8" cy="40.2" r="1.9" fill="#FFFFFF"/>';
    var glasses = m === 'scholar'
      ? '<circle cx="46" cy="42" r="10.5" fill="rgba(59,130,246,0.14)" stroke="#3B82F6" stroke-width="3"/><circle cx="74" cy="42" r="10.5" fill="rgba(59,130,246,0.14)" stroke="#3B82F6" stroke-width="3"/><line x1="56.5" y1="42" x2="63.5" y2="42" stroke="#3B82F6" stroke-width="3"/>'
      : '';
    var mouth = m === 'support'
      ? '<path d="M51 55 Q60 59 69 55" fill="none" stroke="#1E293B" stroke-width="2.6" stroke-linecap="round"/>'
      : '<path d="M49 53 Q60 62 71 53" fill="none" stroke="#1E293B" stroke-width="2.8" stroke-linecap="round"/><path d="M60 58 L60 66 M60 66 L56 70 M60 66 L64 70" fill="none" stroke="#EF4444" stroke-width="2.5" stroke-linecap="round"/>';
    var stars = m === 'happy'
      ? '<path d="M18 22l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z" fill="#F59E0B"/><path d="M102 18l2 4 4.4.6-3.2 3.1.8 4.4-4-2.1-4 2.1.8-4.4-3.2-3.1 4.4-.6z" fill="#F59E0B"/>'
      : '';
    return '<span class="snake-wrap ' + cls + '" aria-hidden="true">' +
      '<svg width="' + sz + '" height="' + sz + '" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">' +
      stars +
      '<path d="M30 102 C22 86, 38 78, 60 80 C84 82, 96 72, 90 56" fill="none" stroke="#94A3B8" stroke-width="22" stroke-linecap="round" opacity="0.35"/>' +
      '<path d="M30 100 C22 84, 38 76, 60 78 C84 80, 96 70, 90 54" fill="none" stroke="#FFFFFF" stroke-width="18" stroke-linecap="round"/>' +
      '<ellipse cx="60" cy="46" rx="30" ry="23" fill="#FFFFFF" stroke="#94A3B8" stroke-width="3"/>' +
      '<ellipse cx="60" cy="56" rx="20" ry="9" fill="#E2E8F0"/>' +
      '<circle cx="38" cy="51" r="4" fill="#FCA5A5" opacity="0.45"/><circle cx="82" cy="51" r="4" fill="#FCA5A5" opacity="0.45"/>' +
      eyes + glasses + mouth +
      '<rect x="38" y="66" width="44" height="11" rx="5.5" fill="#22C55E" stroke="#16A34A" stroke-width="2"/>' +
      '<rect x="66" y="72" width="11" height="19" rx="4.5" fill="#16A34A"/>' +
      '</svg></span>';
  }

  /* ==================== Состояние и сохранение ==================== */
  function defaultState() {
    var dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return {
      level: 'A0',
      xp: 0,
      streak: 0,
      lastDay: '',
      hearts: 5,
      completed: {},     // unitId -> 'done' | 'tested'
      mistakes: [],      // [{ unitId, prompt, answer, explain, en, ru }]
      srs: {},           // en -> { en, ru, tr, strength: 0..3, nextTs }
      theme: dark ? 'dark' : 'light',
      soundOn: true,
      onboarded: false,
      audioSkipUntil: 0,
      filterLevel: 'ALL'
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return Object.assign(defaultState(), JSON.parse(raw));
    } catch (e) { return defaultState(); }
  }
  var state = loadState();
  function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {} }

  /* ==================== Звук и озвучка (TTS) ==================== */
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
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 0.23);
    } catch (e) {}
  }

  function speak(text, slow) {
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

  function normText(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[’'`]/g, "'")
      .replace(/\bdon't\b/g, 'do not')
      .replace(/\bdoesn't\b/g, 'does not')
      .replace(/\bdidn't\b/g, 'did not')
      .replace(/\bi'm\b/g, 'i am')
      .replace(/\bwe're\b/g, 'we are')
      .replace(/\bwe'll\b/g, 'we will')
      .replace(/\bi'll\b/g, 'i will')
      .replace(/[^a-zа-яё0-9\s]/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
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

  /* ==================== Тема и шапка ==================== */
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme === 'dark' ? 'dark' : 'light');
    $('topThemeBtn').textContent = state.theme === 'dark' ? '☀️' : '🌙';
  }

  function renderTopbar() {
    $('topLevel').textContent = state.level;
    $('topStreak').textContent = String(state.streak || 0);
    $('topXp').textContent = String(state.xp || 0);
    $('topHearts').textContent = String(state.hearts);
  }

  /* ==================== Навигация по 3 вкладкам ==================== */
  var currentView = 'path';
  function showView(v) {
    currentView = v;
    ['path', 'review', 'profile'].forEach(function (name) {
      $('view-' + name).hidden = name !== v;
    });
    document.querySelectorAll('.nav-btn').forEach(function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-view') === v);
    });
    if (v === 'path') renderPath();
    else if (v === 'review') renderReview();
    else renderProfile();
  }

  /* ==================== Вкладка «Путь» (Карта уроков) ==================== */
  function unitStatus(unit, idx) {
    if (state.completed[unit.id]) return state.completed[unit.id]; // 'done' | 'tested'
    var lvIdx = LEVEL_ORDER.indexOf(unit.level);
    var curLvIdx = LEVEL_ORDER.indexOf(state.level);
    if (lvIdx < curLvIdx) return 'unlocked';
    if (lvIdx === curLvIdx) {
      // Первый незавершённый юнит своего уровня — current
      var firstOpen = DATA.UNITS.find(function (u) { return u.level === state.level && !state.completed[u.id]; });
      if (firstOpen && firstOpen.id === unit.id) return 'current';
      return 'unlocked';
    }
    // Если предыдущий юнит завершён — тоже открыт
    if (idx > 0 && state.completed[DATA.UNITS[idx - 1].id]) return 'current';
    return 'locked';
  }

  function renderPath() {
    var el = $('view-path');
    var chips = '<div class="level-tabs" role="tablist">' +
      ['ALL'].concat(LEVEL_ORDER).map(function (lv) {
        var lbl = lv === 'ALL' ? 'Все уровни' : lv;
        return '<button type="button" class="level-chip' + (state.filterLevel === lv ? ' is-on' : '') + '" data-flv="' + lv + '">' + lbl + '</button>';
      }).join('') + '</div>';

    var units = DATA.UNITS.filter(function (u) { return state.filterLevel === 'ALL' || u.level === state.filterLevel; });
    var html = chips;
    var offsets = ['off-0', 'off-1', 'off-2'];

    units.forEach(function (unit) {
      var globalIdx = DATA.UNITS.indexOf(unit);
      var st = unitStatus(unit, globalIdx);
      var off = offsets[globalIdx % 3];
      var nodeCls = st === 'done' || st === 'tested' ? 'done' : st === 'current' ? 'current' : st === 'unlocked' ? 'unlocked' : 'locked';
      var badge = st === 'current' ? '<span class="node-tag">Начать</span>' : '';
      var mascot = st === 'current' ? '<div class="node-mascot">' + snakeSVG('greet', 74) + '</div>' : '';
      var sub = st === 'done' ? 'Пройдено ✓' : st === 'tested' ? 'Открыто тестом ✓' : st === 'locked' ? 'Пройдите предыдущий блок или Тест уровня' : unit.subtitle;
      html += '<section class="unit-section">' +
        '<div class="unit-banner lv-' + unit.level + '">' +
          '<div><div class="unit-kicker">Уровень ' + unit.level + '</div><div class="unit-title">' + esc(unit.title) + '</div></div>' +
          '<button type="button" class="guide-btn" data-guide="' + unit.id + '">📖 Шпаргалка</button>' +
        '</div>' +
        '<div class="path-nodes"><div class="node-wrap ' + off + '">' +
          badge +
          '<button type="button" class="node-btn ' + nodeCls + '" data-unit="' + unit.id + '" aria-label="' + esc(unit.title) + '">' + (st === 'done' || st === 'tested' ? '★' : unit.icon) + '</button>' +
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
        var uid = b.getAttribute('data-unit');
        var u = DATA.UNITS.find(function (x) { return x.id === uid; });
        var st = unitStatus(u, DATA.UNITS.indexOf(u));
        if (st === 'locked') {
          openModal(
            '<div class="hero-snake">' + snakeSVG('scholar', 68) + '<div><h2>Блок уровня ' + u.level + '</h2><p class="muted" style="margin:0">Пройдите предыдущие уроки или запустите «Тест уровня», чтобы открыть этот уровень сразу.</p></div></div>' +
            '<div class="modal-actions">' +
              '<button type="button" class="btn3d blue full" id="mStartTest">🎓 Пройти тест уровня</button>' +
              '<button type="button" class="btn3d full" id="mUnlockAnyway">Открыть урок для тренировки</button>' +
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

  /* ==================== Вкладка «Повторение» ==================== */
  function renderReview() {
    var el = $('view-review');
    var srsList = Object.keys(state.srs).map(function (k) { return state.srs[k]; });
    var mistakesCount = state.mistakes.length;
    var html = '<div class="card">' +
      '<div class="hero-snake">' + snakeSVG(mistakesCount ? 'support' : 'happy', 64) +
        '<div><h2 style="margin:0">Работа над ошибками</h2><p class="muted" style="margin:4px 0 0">' +
        (mistakesCount ? 'Накопилось ' + mistakesCount + ' сложных заданий. Быстрая практика восстановит ❤️ жизни и закрепит слова.' : 'Ошибок пока нет — можно повторить изученные слова или восстановить жизни.') +
        '</p></div></div>' +
      '<button type="button" id="revDrillBtn" class="btn3d green full">⚡ Тренировка повторения (+1 ❤️)</button>' +
    '</div>';

    html += '<div class="card"><h3>Личный словарь (' + srsList.length + ')</h3>';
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

    $('revDrillBtn').addEventListener('click', startMistakeDrill);
    el.querySelectorAll('[data-say]').forEach(function (b) {
      b.addEventListener('click', function () { speak(b.getAttribute('data-say'), false); });
    });
  }

  /* ==================== Вкладка «Профиль» ==================== */
  function renderProfile() {
    var el = $('view-profile');
    var doneCount = Object.keys(state.completed).length;
    var wordsCount = Object.keys(state.srs).length;
    el.innerHTML =
      '<div class="card">' +
        '<div class="hero-snake">' + snakeSVG('greet', 72) +
          '<div><h2 style="margin:0">Ваш прогресс</h2><p class="muted" style="margin:4px 0 0">Уровень <b>' + state.level + '</b> · можно повысить в любой момент через тест</p></div></div>' +
        '<div class="grid-2">' +
          '<div class="stat-box"><span class="stat-val" style="color:var(--blue)">' + state.level + '</span><span class="stat-lbl">Текущий уровень</span></div>' +
          '<div class="stat-box"><span class="stat-val" style="color:var(--green)">⚡ ' + state.xp + '</span><span class="stat-lbl">Очков опыта (XP)</span></div>' +
          '<div class="stat-box"><span class="stat-val" style="color:var(--amber)">🔥 ' + state.streak + '</span><span class="stat-lbl">Серия дней</span></div>' +
          '<div class="stat-box"><span class="stat-val">' + doneCount + ' / ' + DATA.UNITS.length + '</span><span class="stat-lbl">Тем пройдено (' + wordsCount + ' слов)</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<h3>Настройки и уровень</h3>' +
        '<div class="modal-actions">' +
          '<button type="button" id="profTestBtn" class="btn3d blue full">🎓 Пройти тест на определение уровня</button>' +
          '<button type="button" id="profThemeBtn" class="btn3d full">Тема: ' + (state.theme === 'dark' ? 'Тёмная 🌙' : 'Светлая ☀️') + ' (переключить)</button>' +
          '<button type="button" id="profSoundBtn" class="btn3d full">Звуковые эффекты: ' + (state.soundOn ? 'Вкл. 🔔' : 'Выкл. 🔕') + '</button>' +
          '<button type="button" id="profResetBtn" class="btn3d coral full">Сбросить весь прогресс</button>' +
        '</div>' +
      '</div>';

    $('profTestBtn').onclick = startPlacementTest;
    $('profThemeBtn').onclick = function () { state.theme = state.theme === 'dark' ? 'light' : 'dark'; saveState(); applyTheme(); renderProfile(); };
    $('profSoundBtn').onclick = function () { state.soundOn = !state.soundOn; saveState(); renderProfile(); };
    $('profResetBtn').onclick = function () {
      openModal(
        '<h2>Сбросить прогресс?</h2><p class="muted">Обнулятся уровень, XP, серия дней и словарь. Отменить это действие нельзя.</p>' +
        '<div class="modal-actions">' +
          '<button type="button" id="mDoReset" class="btn3d coral full">Да, сбросить</button>' +
          '<button type="button" id="mCancelReset" class="btn3d full">Отмена</button>' +
        '</div>'
      );
      $('mDoReset').onclick = function () {
        var keepTheme = state.theme;
        state = defaultState(); state.theme = keepTheme; state.onboarded = true;
        saveState(); renderTopbar(); closeModal(); showView('path');
      };
      $('mCancelReset').onclick = closeModal;
    };
  }

  /* ==================== Модалки (Шпаргалка, Приветствие, 0 жизней) ==================== */
  function openModal(html) { $('modalBox').innerHTML = html; $('modalBack').hidden = false; }
  function closeModal() { $('modalBack').hidden = true; }
  $('modalBack').addEventListener('click', function (e) { if (e.target === $('modalBack')) closeModal(); });

  function openGuideModal(unitId) {
    var u = DATA.UNITS.find(function (x) { return x.id === unitId; });
    if (!u) return;
    var rules = u.guide.map(function (r) { return '<div class="rule-item">' + r + '</div>'; }).join('');
    var words = u.words.map(function (w) { return '<span style="display:inline-block;margin:3px 6px 3px 0;padding:4px 9px;border-radius:10px;background:var(--bg-soft);border:1px solid var(--border);font-size:.86rem"><b>' + esc(w.en) + '</b> — ' + esc(w.ru) + '</span>'; }).join('');
    openModal(
      '<div class="hero-snake">' + snakeSVG('scholar', 64) + '<div><div class="q-badge">Шпаргалка · ' + u.level + '</div><h2 style="margin:6px 0 0">' + esc(u.title) + '</h2></div></div>' +
      rules +
      '<h3 style="margin:12px 0 6px">Ключевые слова</h3><div>' + words + '</div>' +
      '<div class="modal-actions"><button type="button" id="mGuideClose" class="btn3d green full">Понятно, поехали!</button></div>'
    );
    $('mGuideClose').onclick = closeModal;
  }

  function showWelcomeModal() {
    openModal(
      '<div style="text-align:center">' + snakeSVG('greet', 96) +
      '<h2 style="margin-top:8px">Привет! Я — Ваша белая змейка в SnakeSpeak</h2>' +
      '<p class="muted">Учим английский короткими игровыми уроками от <b>A0</b> до <b>B1</b>. Вы можете начать с самого начала или пройти быстрый тест — и упражнения сразу станут сложнее.</p></div>' +
      '<div class="modal-actions">' +
        '<button type="button" id="wStartZero" class="btn3d green full">🚀 Начать с нуля (A0)</button>' +
        '<button type="button" id="wStartTest" class="btn3d blue full">🎓 Пройти тест на уровень</button>' +
      '</div>'
    );
    $('wStartZero').onclick = function () { state.onboarded = true; saveState(); closeModal(); renderPath(); };
    $('wStartTest').onclick = function () { state.onboarded = true; saveState(); closeModal(); startPlacementTest(); };
  }

  function showZeroHeartsModal() {
    openModal(
      '<div style="text-align:center">' + snakeSVG('support', 88) +
      '<h2 style="margin-top:6px">Жизни закончились — ничего страшного!</h2>' +
      '<p class="muted">Никаких платных блокировок: сделайте короткую практику ошибок (3–5 карточек), и мы сразу восстановим ❤️ жизни.</p></div>' +
      '<div class="modal-actions">' +
        '<button type="button" id="zhPractice" class="btn3d green full">❤️ Восстановить практикой ошибок</button>' +
        '<button type="button" id="zhClose" class="btn3d full">Вернуться на карту</button>' +
      '</div>'
    );
    $('zhPractice').onclick = function () { closeModal(); startMistakeDrill(); };
    $('zhClose').onclick = function () { closeModal(); closeLesson(); };
  }

  /* ==================== Движок уроков и адаптивного теста ==================== */
  var session = null;

  function openLessonOverlay() { $('lessonOverlay').hidden = false; }
  function closeLesson() { $('lessonOverlay').hidden = true; session = null; renderTopbar(); showView(currentView); }
  $('lessonClose').addEventListener('click', closeLesson);

  function startUnitLesson(unit) {
    if (state.hearts <= 0) { showZeroHeartsModal(); return; }
    var queue = unit.lessons.map(function (q) { return Object.assign({}, q); });
    // Если пользователь прошёл тест на более высокий уровень, чем этот урок, усложняем часть карточек выбора в ввод
    var lvCur = LEVEL_ORDER.indexOf(state.level);
    var lvUnit = LEVEL_ORDER.indexOf(unit.level);
    if (lvCur > lvUnit) {
      queue.forEach(function (q) {
        if (q.type === 'tiles' && q.target && q.target.split(' ').length <= 5) {
          q.hardModeHint = 'Повышенная сложность (' + state.level + ')';
        }
      });
    }
    session = {
      kind: 'unit',
      unit: unit,
      queue: queue,
      totalInitial: queue.length,
      index: 0,
      correctCount: 0,
      mistakes: [],
      reviewPhase: false,
      answered: false,
      selected: null,
      pickedTiles: [],
      pairState: null
    };
    openLessonOverlay();
    renderQuestion();
  }

  function startMistakeDrill() {
    var pool = [];
    // Берём накопленные ошибки, дополняем словами из словаря или A0-1
    state.mistakes.slice(-5).forEach(function (m) {
      if (m.raw) pool.push(Object.assign({}, m.raw));
    });
    if (pool.length < 4) {
      var u0 = DATA.UNITS.find(function (u) { return u.level === state.level; }) || DATA.UNITS[0];
      u0.lessons.slice(0, 5 - pool.length).forEach(function (q) {
        if (q.type !== 'pairs') pool.push(Object.assign({}, q));
      });
    }
    session = {
      kind: 'drill',
      queue: pool.slice(0, 5),
      totalInitial: Math.min(5, pool.length),
      index: 0,
      correctCount: 0,
      mistakes: [],
      answered: false,
      selected: null,
      pickedTiles: [],
      pairState: null
    };
    openLessonOverlay();
    renderQuestion();
  }

  function startPlacementTest() {
    session = {
      kind: 'placement',
      bandIdx: 1, // стартуем с A1 (индекс 1), адаптируемся вверх до B1 или вниз до A0
      usedIds: {},
      asked: 0,
      maxQ: 12,
      scoreByBand: { A0: [0, 0], A1: [0, 0], A2: [0, 0], B1: [0, 0] },
      streakOk: 0,
      currentQ: null,
      answered: false,
      selected: null,
      pickedTiles: [],
      pairState: null
    };
    openLessonOverlay();
    nextPlacementQuestion();
  }

  function nextPlacementQuestion() {
    if (session.asked >= session.maxQ) { finishPlacementTest(); return; }
    // Выбираем неиспользованный вопрос из текущего bandIdx (или ближайшего доступного)
    var q = null;
    var order = [session.bandIdx, session.bandIdx + 1, session.bandIdx - 1, 0, 1, 2, 3];
    for (var i = 0; i < order.length; i++) {
      var bi = order[i];
      if (bi < 0 || bi > 3) continue;
      var lv = LEVEL_ORDER[bi];
      var cand = DATA.PLACEMENT_BANK[lv].find(function (item) { return !session.usedIds[item.id]; });
      if (cand) { q = Object.assign({}, cand); session.usedIds[cand.id] = true; break; }
    }
    if (!q) { finishPlacementTest(); return; }
    session.currentQ = q;
    session.answered = false;
    session.selected = null;
    session.pickedTiles = [];
    renderQuestion();
  }

  function currentQuestionObj() {
    if (!session) return null;
    if (session.kind === 'placement') return session.currentQ;
    return session.queue[session.index];
  }

  function renderQuestion() {
    var q = currentQuestionObj();
    if (!q) { finishLesson(); return; }

    // Пропуск аудирования на 15 мин, если пользователь нажал «Не могу сейчас слушать»
    if (q.type === 'listen' && Date.now() < (state.audioSkipUntil || 0)) {
      if (session.kind === 'placement') { session.asked++; nextPlacementQuestion(); return; }
      session.index++; renderQuestion(); return;
    }

    session.answered = false;
    session.selected = null;
    session.pickedTiles = [];
    session.pairState = null;

    var prog = session.kind === 'placement'
      ? Math.round(session.asked / session.maxQ * 100)
      : Math.round(session.index / Math.max(1, session.queue.length) * 100);
    $('lessonProg').style.width = prog + '%';

    var meta = $('lessonMeta');
    if (session.kind === 'placement') {
      meta.className = 'stat-pill level';
      meta.textContent = '🎓 ' + q.level + ' · ' + (session.asked + 1) + '/' + session.maxQ;
    } else if (session.kind === 'drill') {
      meta.className = 'stat-pill xp';
      meta.textContent = '🔁 Повтор';
    } else {
      meta.className = 'stat-pill hearts';
      meta.textContent = '❤️ ' + state.hearts;
    }

    var body = $('lessonBody');
    var badgeTxt = session.kind === 'placement'
      ? 'Тест уровня · сложность ' + q.level
      : session.reviewPhase ? 'Работа над ошибками' : (q.hardModeHint || (q.type === 'listen' ? 'Аудирование' : q.type === 'pairs' ? 'Пары слов' : q.type === 'tiles' ? 'Сборка фразы' : q.type === 'type' ? 'Ввод ответа' : 'Выбор ответа'));

    var html = '<div class="q-badge">' + esc(badgeTxt) + '</div>';
    if (session.kind === 'placement') {
      html += '<div style="display:flex;align-items:center;gap:10px">' + snakeSVG('scholar', 52) + '<h2 class="q-title">' + esc(q.prompt) + '</h2></div>';
    } else {
      html += '<h2 class="q-title">' + esc(q.prompt) + '</h2>';
    }

    if (q.type === 'choice') {
      if (q.speak) {
        html += '<div class="q-prompt-box"><button type="button" class="speak-btn" id="qSpeakBtn" aria-label="Прослушать">🔊</button><span class="q-prompt-text">' + esc(q.speak) + '</span></div>';
      }
      var opts = shuffle(q.options);
      session._opts = opts;
      html += '<div class="choices">' + opts.map(function (o, i) {
        return '<button type="button" class="choice-card" data-opt="' + i + '"><span class="choice-num">' + (i + 1) + '</span><span>' + esc(o) + '</span></button>';
      }).join('') + '</div>';
    } else if (q.type === 'listen') {
      html += '<div class="audio-controls">' +
        '<button type="button" class="speak-btn speak-btn-lg" id="qSpeakBtn" aria-label="Прослушать">🔊</button>' +
        '<button type="button" class="btn3d sm" id="qSlowBtn">🐢 0.7×</button>' +
      '</div>';
      if (q.mode === 'tiles') {
        var bank = shuffle(q.bank);
        session._bank = bank;
        html += '<div id="ansLine" class="answer-line"><span class="muted">Нажимайте слова по порядку…</span></div>' +
          '<div id="tileBank" class="tile-bank">' + bank.map(function (w, i) { return '<button type="button" class="tile" data-ti="' + i + '">' + esc(w) + '</button>'; }).join('') + '</div>';
      } else {
        var lopts = shuffle(q.options);
        session._opts = lopts;
        html += '<div class="choices">' + lopts.map(function (o, i) {
          return '<button type="button" class="choice-card" data-opt="' + i + '"><span class="choice-num">' + (i + 1) + '</span><span>' + esc(o) + '</span></button>';
        }).join('') + '</div>';
      }
      html += '<button type="button" id="skipAudioBtn" class="link-muted">Не могу сейчас слушать (пропустить на 15 мин)</button>';
    } else if (q.type === 'tiles') {
      if (q.speak) {
        html += '<div class="audio-controls"><button type="button" class="btn3d sm" id="qSpeakBtn">🔊 Послушать подсказку</button></div>';
      }
      var tbank = shuffle(q.bank);
      session._bank = tbank;
      html += '<div id="ansLine" class="answer-line"><span class="muted">Собирайте фразу из плиток ниже…</span></div>' +
        '<div id="tileBank" class="tile-bank">' + tbank.map(function (w, i) { return '<button type="button" class="tile" data-ti="' + i + '">' + esc(w) + '</button>'; }).join('') + '</div>';
    } else if (q.type === 'pairs') {
      var lefts = shuffle(q.pairs.map(function (p, i) { return { id: i, text: p[0] }; }));
      var rights = shuffle(q.pairs.map(function (p, i) { return { id: i, text: p[1] }; }));
      session.pairState = { selL: null, selR: null, matched: 0, total: q.pairs.length };
      html += '<div class="pairs-grid">' +
        '<div class="pairs-col">' + lefts.map(function (x) { return '<button type="button" class="pair-btn" data-pl="' + x.id + '">' + esc(x.text) + '</button>'; }).join('') + '</div>' +
        '<div class="pairs-col">' + rights.map(function (x) { return '<button type="button" class="pair-btn" data-pr="' + x.id + '">' + esc(x.text) + '</button>'; }).join('') + '</div>' +
      '</div>';
    } else if (q.type === 'type') {
      if (q.hint) html += '<p class="muted" style="margin:0">Подсказка: ' + esc(q.hint) + '</p>';
      html += '<input type="text" id="typeInput" class="type-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Введите ответ на английском…">';
    }

    body.innerHTML = html;

    // Привязка обработчиков карточки
    if ($('qSpeakBtn')) $('qSpeakBtn').onclick = function () { speak(q.speak, false); };
    if ($('qSlowBtn')) $('qSlowBtn').onclick = function () { speak(q.speak, true); };
    if ($('skipAudioBtn')) $('skipAudioBtn').onclick = function () {
      state.audioSkipUntil = Date.now() + 15 * 60 * 1000;
      saveState();
      if (session.kind === 'placement') { session.asked++; nextPlacementQuestion(); }
      else { session.index++; renderQuestion(); }
    };

    if (q.type === 'choice' || (q.type === 'listen' && q.mode !== 'tiles')) {
      body.querySelectorAll('.choice-card').forEach(function (c) {
        c.addEventListener('click', function () {
          if (session.answered) return;
          body.querySelectorAll('.choice-card').forEach(function (x) { x.classList.remove('is-sel'); });
          c.classList.add('is-sel');
          session.selected = session._opts[Number(c.getAttribute('data-opt'))];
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

    if (q.type === 'listen') setTimeout(function () { speak(q.speak, false); }, 180);
    renderFootReady(false);
  }

  function bindTiles() {
    var bankEl = $('tileBank'), lineEl = $('ansLine');
    function redrawLine() {
      if (!session.pickedTiles.length) {
        lineEl.innerHTML = '<span class="muted">Собирайте фразу из плиток ниже…</span>';
        renderFootReady(false);
        return;
      }
      lineEl.innerHTML = session.pickedTiles.map(function (ti, pos) {
        return '<button type="button" class="tile" data-pos="' + pos + '">' + esc(session._bank[ti]) + '</button>';
      }).join('');
      lineEl.querySelectorAll('.tile').forEach(function (b) {
        b.addEventListener('click', function () {
          if (session.answered) return;
          var pos = Number(b.getAttribute('data-pos'));
          var ti = session.pickedTiles.splice(pos, 1)[0];
          var orig = bankEl.querySelector('[data-ti="' + ti + '"]');
          if (orig) orig.classList.remove('used');
          redrawLine();
        });
      });
      renderFootReady(true);
    }
    bankEl.querySelectorAll('.tile').forEach(function (b) {
      b.addEventListener('click', function () {
        if (session.answered || b.classList.contains('used')) return;
        var ti = Number(b.getAttribute('data-ti'));
        b.classList.add('used');
        session.pickedTiles.push(ti);
        redrawLine();
      });
    });
  }

  function bindPairs() {
    var body = $('lessonBody'), ps = session.pairState;
    function tryMatch() {
      if (ps.selL == null || ps.selR == null) return;
      var lb = body.querySelector('[data-pl="' + ps.selL + '"]');
      var rb = body.querySelector('[data-pr="' + ps.selR + '"]');
      if (ps.selL === ps.selR) {
        chime(true);
        lb.classList.remove('is-sel'); rb.classList.remove('is-sel');
        lb.classList.add('is-done'); rb.classList.add('is-done');
        ps.matched++;
        ps.selL = null; ps.selR = null;
        if (ps.matched >= ps.total) {
          session.answered = true;
          session.correctCount++;
          showFeedback(true, 'Все пары собраны верно!', '');
        }
      } else {
        chime(false);
        lb.classList.add('is-err'); rb.classList.add('is-err');
        setTimeout(function () {
          lb.classList.remove('is-err', 'is-sel'); rb.classList.remove('is-err', 'is-sel');
        }, 380);
        ps.selL = null; ps.selR = null;
      }
    }
    body.querySelectorAll('[data-pl]').forEach(function (b) {
      b.addEventListener('click', function () {
        body.querySelectorAll('[data-pl]').forEach(function (x) { x.classList.remove('is-sel'); });
        b.classList.add('is-sel'); ps.selL = Number(b.getAttribute('data-pl')); tryMatch();
      });
    });
    body.querySelectorAll('[data-pr]').forEach(function (b) {
      b.addEventListener('click', function () {
        body.querySelectorAll('[data-pr]').forEach(function (x) { x.classList.remove('is-sel'); });
        b.classList.add('is-sel'); ps.selR = Number(b.getAttribute('data-pr')); tryMatch();
      });
    });
  }

  function renderFootReady(canCheck) {
    var foot = $('lessonFoot');
    foot.className = 'lesson-foot';
    var q = currentQuestionObj();
    if (q && q.type === 'pairs') {
      $('footInner').innerHTML = '<span class="muted">Соедините все 4 пары слов</span>';
      return;
    }
    $('footInner').innerHTML = '<button type="button" id="checkBtn" class="btn3d green full"' + (canCheck ? '' : ' disabled') + '>Проверить</button>';
    $('checkBtn').onclick = checkAnswer;
  }

  function checkAnswer() {
    if (session.answered) return;
    var q = currentQuestionObj();
    var ok = false, rightAns = '';

    if (q.type === 'choice' || (q.type === 'listen' && q.mode !== 'tiles')) {
      rightAns = q.answer;
      ok = session.selected === q.answer;
    } else if (q.type === 'tiles' || (q.type === 'listen' && q.mode === 'tiles')) {
      rightAns = q.target;
      var built = session.pickedTiles.map(function (ti) { return session._bank[ti]; }).join(' ');
      ok = normText(built) === normText(q.target);
    } else if (q.type === 'type') {
      var val = ($('typeInput') ? $('typeInput').value : '');
      rightAns = q.answers[0];
      ok = q.answers.some(function (a) { return normText(val) === normText(a); });
    }

    session.answered = true;
    chime(ok);

    if (session.kind === 'placement') {
      var lv = q.level;
      session.scoreByBand[lv][1]++;
      if (ok) {
        session.scoreByBand[lv][0]++;
        session.streakOk++;
        if (session.bandIdx < 3) session.bandIdx++;
      } else {
        session.streakOk = 0;
        if (session.bandIdx > 0) session.bandIdx--;
      }
      session.asked++;
      showFeedback(ok, ok ? 'Отлично!' : 'Правильный ответ: ' + rightAns, q.explain || '');
      return;
    }

    if (ok) {
      session.correctCount++;
      showFeedback(true, 'Верно! Так держать', q.explain || '');
    } else {
      if (session.kind === 'unit') {
        state.hearts = Math.max(0, state.hearts - 1);
        saveState();
        renderTopbar();
        $('lessonMeta').textContent = '❤️ ' + state.hearts;
      }
      session.mistakes.push(q);
      // Сохраняем ошибку в глобальный список для «Повторения»
      if (!state.mistakes.some(function (m) { return m.prompt === q.prompt; })) {
        state.mistakes.push({ prompt: q.prompt, answer: rightAns, raw: q });
        if (state.mistakes.length > 20) state.mistakes.shift();
        saveState();
      }
      showFeedback(false, 'Правильный ответ: ' + rightAns, q.explain || '');
    }
  }

  function showFeedback(ok, title, note) {
    var foot = $('lessonFoot');
    foot.className = 'lesson-foot ' + (ok ? 'is-ok' : 'is-bad');
    $('footInner').innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;flex:1;min-width:200px">' +
        snakeSVG(ok ? 'happy' : 'support', 48) +
        '<div><p class="fb-title">' + esc(title) + '</p>' + (note ? '<p class="fb-note">' + esc(note) + '</p>' : '') + '</div>' +
      '</div>' +
      '<button type="button" id="nextBtn" class="btn3d ' + (ok ? 'green' : 'coral') + '" style="min-width:130px">Далее →</button>';
    $('nextBtn').onclick = function () {
      if (session.kind === 'placement') { nextPlacementQuestion(); return; }
      if (session.kind === 'unit' && state.hearts <= 0) { showZeroHeartsModal(); return; }
      session.index++;
      // Если основные задания кончились, но были ошибки — запускаем «Работу над ошибками»
      if (session.index >= session.queue.length && session.mistakes.length > 0 && !session.reviewPhase) {
        session.reviewPhase = true;
        session.queue = session.queue.concat(session.mistakes.splice(0));
      }
      renderQuestion();
    };
  }

  function finishLesson() {
    chime(true);
    bumpStreak();
    var earnedXp = session.kind === 'drill' ? 15 : 25;
    state.xp += earnedXp;

    if (session.kind === 'unit' && session.unit) {
      state.completed[session.unit.id] = 'done';
      addWordsToSrs(session.unit);
      // Если пройдены все юниты текущего уровня — автоматически повышаем уровень!
      var sameLv = DATA.UNITS.filter(function (u) { return u.level === state.level; });
      if (sameLv.every(function (u) { return !!state.completed[u.id]; })) {
        var nextIdx = LEVEL_ORDER.indexOf(state.level) + 1;
        if (nextIdx < LEVEL_ORDER.length) state.level = LEVEL_ORDER[nextIdx];
      }
    } else if (session.kind === 'drill') {
      state.hearts = Math.min(5, state.hearts + 2);
      state.mistakes = state.mistakes.slice(3);
    }

    saveState();
    renderTopbar();
    $('lessonProg').style.width = '100%';
    openModal(
      '<div style="text-align:center">' + snakeSVG('happy', 96) +
      '<h2 style="margin-top:8px">' + (session.kind === 'drill' ? 'Ошибки отработаны!' : 'Урок пройден!') + '</h2>' +
      '<p class="muted">' + (session.kind === 'drill' ? 'Восстановлено ❤️ +2 жизни и начислено +' + earnedXp + ' XP.' : 'Отличный темп! Вы заработали <b>+' + earnedXp + ' XP</b>, а слова урока добавлены в «Повторение».') + '</p></div>' +
      '<div class="modal-actions"><button type="button" id="mFinishOk" class="btn3d green full">Отлично!</button></div>'
    );
    $('mFinishOk').onclick = function () { closeModal(); closeLesson(); };
  }

  function finishPlacementTest() {
    chime(true);
    bumpStreak();
    // Вычисляем итоговый уровень по доле верных ответов в старших бандах
    var sb = session.scoreByBand;
    var assigned = 'A0';
    if (sb.B1[1] > 0 && sb.B1[0] / sb.B1[1] >= 0.65) assigned = 'B1';
    else if (sb.A2[1] > 0 && sb.A2[0] / sb.A2[1] >= 0.6) assigned = 'A2';
    else if (sb.A1[1] > 0 && sb.A1[0] / sb.A1[1] >= 0.6) assigned = 'A1';

    state.level = assigned;
    state.filterLevel = assigned;
    state.xp += 30;
    var assignedIdx = LEVEL_ORDER.indexOf(assigned);
    // Открываем все предыдущие уровни как «Открыто тестом» и добавляем их слова в словарь
    DATA.UNITS.forEach(function (u) {
      if (LEVEL_ORDER.indexOf(u.level) < assignedIdx) {
        if (!state.completed[u.id]) state.completed[u.id] = 'tested';
        addWordsToSrs(u);
      }
    });
    saveState();
    renderTopbar();
    $('lessonProg').style.width = '100%';

    var lvObj = DATA.LEVELS.find(function (l) { return l.id === assigned; });
    openModal(
      '<div style="text-align:center">' + snakeSVG('happy', 96) +
      '<div class="q-badge" style="margin:8px auto">Результат теста</div>' +
      '<h2 style="margin-top:6px">Ваш уровень: ' + esc(lvObj.name) + '</h2>' +
      '<p class="muted">' + esc(lvObj.desc) + '. Все предыдущие блоки отмечены пройденными и доступны для повторения, а упражнения теперь соответствуют уровню <b>' + assigned + '</b> (+30 XP)!</p></div>' +
      '<div class="modal-actions"><button type="button" id="mTestDone" class="btn3d green full">Открыть мой путь (' + assigned + ')</button></div>'
    );
    $('mTestDone').onclick = function () { closeModal(); closeLesson(); showView('path'); };
  }

  /* ==================== Инициализация ==================== */
  document.querySelectorAll('.nav-btn').forEach(function (b) {
    b.addEventListener('click', function () { showView(b.getAttribute('data-view')); });
  });
  $('topTestBtn').addEventListener('click', startPlacementTest);
  $('topLevel').addEventListener('click', function () { state.filterLevel = state.level; saveState(); showView('path'); });
  $('topThemeBtn').addEventListener('click', function () { state.theme = state.theme === 'dark' ? 'light' : 'dark'; saveState(); applyTheme(); if (currentView === 'profile') renderProfile(); });

  applyTheme();
  renderTopbar();
  showView('path');
  if (!state.onboarded) showWelcomeModal();
  window.__lq = { state: state, startPlacementTest: startPlacementTest, showView: showView };
})();
