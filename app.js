/* app.js — SnakeSpeak v2: белая змейка (4 арта WebP), нейроозвучка edge-tts, Vosk-диалоги, Кино и мемы, Путь A0–B1 */
(function () {
  'use strict';

  var DATA = window.LQ_DATA;
  var V2 = window.LQ_V2 || { DIALOGUES: [], VIDEO_CLIPS: [] };
  var AUDIO_MAP = window.LQ_AUDIO_MAP || {};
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

  /* ==================== Белая змейка (4 арта WebP от @Дизайнер) ==================== */
  var SNAKE_FILES = {
    greet: 'img/snake-idle.webp',
    idle: 'img/snake-idle.webp',
    happy: 'img/snake-happy.webp',
    support: 'img/snake-oops.webp',
    oops: 'img/snake-oops.webp',
    scholar: 'img/snake-smart.webp',
    smart: 'img/snake-smart.webp'
  };
  function snakeImg(mood, size, round) {
    var sz = size || 72;
    var m = mood || 'idle';
    var src = SNAKE_FILES[m] || SNAKE_FILES.idle;
    var cls = 'snake-img mood-' + (m === 'greet' ? 'idle' : m === 'support' ? 'oops' : m === 'scholar' ? 'smart' : m) + (round ? ' round' : '');
    return '<img src="' + src + '" width="' + sz + '" height="' + sz + '" class="' + cls + '" alt="Белая змейка SnakeSpeak" loading="eager">';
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
      completed: {},
      doneSituations: {},
      doneVideos: {},
      mistakes: [],
      srs: {},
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
      .replace(/\bdon't\b/g, 'do not')
      .replace(/\bdoesn't\b/g, 'does not')
      .replace(/\bdidn't\b/g, 'did not')
      .replace(/\bi'm\b/g, 'i am')
      .replace(/\bwe're\b/g, 'we are')
      .replace(/\bwe'll\b/g, 'we will')
      .replace(/\bi'll\b/g, 'i will')
      .replace(/\bthat's\b/g, 'that is')
      .replace(/\blet's\b/g, 'let us')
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

  /* ==================== Тема, шапка и навигация ==================== */
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme === 'dark' ? 'dark' : 'light');
    if ($('topThemeBtn')) $('topThemeBtn').textContent = state.theme === 'dark' ? '☀️' : '🌙';
  }
  function renderTopbar() {
    $('topLevel').textContent = state.level;
    $('topStreak').textContent = String(state.streak || 0);
    $('topXp').textContent = String(state.xp || 0);
    $('topHearts').textContent = String(state.hearts);
  }

  var currentView = 'path';
  function showView(v) {
    currentView = v;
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

    units.forEach(function (unit) {
      var globalIdx = DATA.UNITS.indexOf(unit);
      var st = unitStatus(unit, globalIdx);
      var off = offsets[globalIdx % 3];
      var nodeCls = st === 'done' || st === 'tested' ? 'done' : st === 'current' ? 'current' : st === 'unlocked' ? 'unlocked' : 'locked';
      var badge = st === 'current' ? '<button type="button" class="node-tag" data-unit="' + unit.id + '">Начать</button>' : '';
      var mascot = st === 'current' ? '<div class="node-mascot">' + snakeImg('idle', 68, true) + '</div>' : '';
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
            '<div class="hero-snake">' + snakeImg('smart', 72, true) + '<div><h2 class="snake-scale-text">Блок уровня ' + u.level + '</h2><p class="muted" style="margin:4px 0 0">Пройдите предыдущие уроки или запустите «Тест уровня», чтобы открыть этот уровень сразу.</p></div></div>' +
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

  /* ==================== 2. Вкладка «Ситуации» (8 сцен + фразы + Vosk-диалог) ==================== */
  function renderSituations() {
    var el = $('view-situations');
    var html = '<div class="section-head">' + snakeImg('idle', 60, true) +
      '<div><h1 class="section-title">Жизненные ситуации</h1><p class="muted" style="margin:2px 0 0;font-size:.88rem">Полезные фразы + живой диалог голосом (локальный Vosk, работает в Яндекс Браузере)</p></div></div>' +
      '<div class="sit-grid">';
    V2.DIALOGUES.forEach(function (d) {
      var done = !!state.doneSituations[d.id];
      html += '<button type="button" class="sit-card' + (done ? ' is-done' : '') + '" data-dlg="' + d.id + '">' +
        '<div class="sit-top"><span class="sit-ico">' + d.icon + '</span><span class="sit-lv">' + d.level + (done ? ' ✓' : '') + '</span></div>' +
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
      '<div class="hero-snake">' + snakeImg('idle', 68, true) +
        '<div><div class="q-badge">' + dlg.icon + ' ' + dlg.level + '</div><h2 class="snake-scale-text" style="margin:4px 0 0">' + esc(dlg.title) + '</h2><p class="muted" style="margin:2px 0 0;font-size:.86rem">' + esc(dlg.scene) + '</p></div></div>' +
      '<h3 style="margin:10px 0 4px">Ключевые фразы</h3>' + phrasesHtml +
      '<div class="modal-actions">' +
        '<button type="button" id="mStartVoiceDlg" class="btn3d green full">🎙️ Начать диалог голосом (' + dlg.turns.length + ' реплик)</button>' +
        '<button type="button" id="mCloseSit" class="btn3d full">Закрыть</button>' +
      '</div>'
    );
    $('modalBox').querySelectorAll('[data-say]').forEach(function (b) {
      b.addEventListener('click', function () { speak(b.getAttribute('data-say'), false); });
    });
    $('mStartVoiceDlg').onclick = function () { closeModal(); startVoiceDialogue(dlg); };
    $('mCloseSit').onclick = closeModal;
  }

  function evaluateDialogueReply(spoken, turn) {
    var n = normText(spoken);
    if (!n) return { ok: false, reason: 'Ничего не распознано. Попробуйте сказать чуть громче и чётче, или введите ответ текстом.' };
    // 1) Точное или частичное совпадение с естественными вариантами ответа
    for (var i = 0; i < (turn.accept || []).length; i++) {
      var acc = normText(turn.accept[i]);
      if (n.indexOf(acc) !== -1 || acc.indexOf(n) !== -1 && n.length >= 4) {
        return { ok: true };
      }
    }
    // 2) Проверка по ключевым смысловым словам (близко по смыслу)
    var words = n.split(' ');
    var hits = (turn.keywords || []).filter(function (kw) { return words.indexOf(normText(kw)) !== -1 || n.indexOf(normText(kw)) !== -1; });
    if (hits.length >= 1 && words.length >= 2) {
      return { ok: true, closeNote: 'Близко по смыслу — отличный живой ответ!' };
    }
    if (hits.length >= 1 && words.length === 1 && turn.accept.some(function (a) { return a.split(' ').length <= 2; })) {
      return { ok: true };
    }
    return {
      ok: false,
      reason: turn.errorRule || ('Ответ не совсем совпадает по смыслу с ситуацией. Подсказка: ' + turn.hint)
    };
  }

  function startVoiceDialogue(dlg) {
    session = {
      kind: 'dialogue',
      dlg: dlg,
      turnIdx: 0,
      history: [],
      showRu: false,
      lastHeard: '',
      lastError: null
    };
    openLessonOverlay();
    renderDialogueTurn(true);
  }

  function renderDialogueTurn(autoSpeak) {
    var dlg = session.dlg;
    var t = dlg.turns[session.turnIdx];
    if (!t) { finishVoiceDialogue(); return; }

    $('lessonProg').style.width = Math.round(session.turnIdx / dlg.turns.length * 100) + '%';
    var meta = $('lessonMeta');
    meta.className = 'stat-pill level';
    meta.textContent = dlg.icon + ' ' + (session.turnIdx + 1) + '/' + dlg.turns.length;

    var chatHtml = '<div class="chat-log">';
    session.history.forEach(function (h) {
      chatHtml += '<div class="bubble bubble-npc"><div class="bubble-en">' + esc(h.npc) + '</div></div>' +
        '<div class="bubble bubble-user"><div class="bubble-en">🎙️ ' + esc(h.user) + '</div></div>';
    });
    // Текущая реплика собеседника + белая змейка
    chatHtml += '<div style="display:flex;align-items:flex-end;gap:10px">' +
      snakeImg(session.lastError ? 'oops' : 'idle', 56, true) +
      '<div class="bubble bubble-npc" style="flex:1">' +
        '<div class="bubble-en">' + esc(t.npc) + '</div>' +
        (session.showRu ? '<div class="bubble-ru">' + esc(t.npcRu) + '</div>' : '') +
        '<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap">' +
          '<button type="button" id="dlgSpeak" class="btn3d sm">🔊 Прослушать</button>' +
          '<button type="button" id="dlgSlow" class="btn3d sm">🐢 0.7×</button>' +
          '<button type="button" id="dlgTr" class="btn3d sm">' + (session.showRu ? 'Скрыть перевод' : 'Перевод') + '</button>' +
        '</div>' +
      '</div></div>';

    if (session.lastError) {
      chatHtml += '<div class="bubble bubble-err">' +
        '<div><b>Что услышало приложение:</b> «' + esc(session.lastHeard || 'тишина') + '»</div>' +
        '<div style="margin-top:4px"><b>В чём ошибка:</b> ' + esc(session.lastError) + '</div>' +
        '<div style="margin-top:6px;display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span><b>Эталон:</b> ' + esc(t.expected) + '</span>' +
          '<button type="button" id="dlgSayExp" class="btn3d sm">🔊</button></div>' +
      '</div>';
    }
    chatHtml += '</div>';

    var bodyHtml = '<div class="q-badge">Голосовой диалог · ' + esc(dlg.title) + ' (' + dlg.level + ')</div>' +
      chatHtml +
      '<div class="goal-card"><b>Ваша задача:</b> ' + esc(t.goalRu) + '<div class="muted" style="margin-top:4px;font-size:.82rem">💡 ' + esc(t.hint) + '</div></div>' +
      '<div class="mic-panel">' +
        '<button type="button" id="micToggleBtn" class="mic-btn">🎙️ Ответить голосом</button>' +
        '<div id="sttStatus" class="stt-status">Локальный Vosk EN (работает в Яндекс Браузере)</div>' +
        '<div id="sttHeard" class="stt-heard">' + (session.lastHeard ? '🎙️ ' + esc(session.lastHeard) : '<span class="muted">Здесь появится Ваша распознанная речь…</span>') + '</div>' +
        '<div class="alt-type-row">' +
          '<input type="text" id="dlgTypeIn" class="type-input" style="padding:10px 12px;font-size:.95rem" placeholder="Или введите ответ текстом…">' +
          '<button type="button" id="dlgTypeSend" class="btn3d blue sm">Отправить</button>' +
        '</div>' +
      '</div>';

    $('lessonBody').innerHTML = bodyHtml;
    $('lessonFoot').className = 'lesson-foot';
    $('footInner').innerHTML = '<span class="muted" style="font-size:.85rem">Говорите естественно — засчитываются и близкие по смыслу фразы.</span>';

    $('dlgSpeak').onclick = function () { speak(t.npc, false); };
    $('dlgSlow').onclick = function () { speak(t.npc, true); };
    $('dlgTr').onclick = function () { session.showRu = !session.showRu; renderDialogueTurn(false); };
    if ($('dlgSayExp')) $('dlgSayExp').onclick = function () { speak(t.expected, false); };

    function submitReply(txt) {
      if (window.LQ_VOSK) window.LQ_VOSK.stop();
      session.lastHeard = txt;
      var res = evaluateDialogueReply(txt, t);
      chime(res.ok);
      if (res.ok) {
        session.lastError = null;
        session.history.push({ npc: t.npc, user: txt });
        $('lessonFoot').className = 'lesson-foot is-ok';
        $('footInner').innerHTML =
          '<div style="display:flex;align-items:center;gap:10px;flex:1">' + snakeImg('happy', 48, true) +
            '<div><p class="fb-title">Отлично сказано!</p><p class="fb-note">' + esc(res.closeNote || 'Естественный и понятный ответ.') + '</p></div></div>' +
          '<button type="button" id="dlgNextBtn" class="btn3d green" style="min-width:130px">Далее →</button>';
        $('dlgNextBtn').onclick = function () {
          session.turnIdx++; session.showRu = false; session.lastHeard = '';
          renderDialogueTurn(true);
        };
      } else {
        session.lastError = res.reason;
        renderDialogueTurn(false);
      }
    }

    var micBtn = $('micToggleBtn');
    var liveText = '';
    micBtn.onclick = function () {
      if (!window.LQ_VOSK) { $('sttStatus').textContent = 'Модуль Vosk не загружен — используйте ввод текстом.'; return; }
      if (window.LQ_VOSK.isActive()) {
        micBtn.classList.remove('is-rec');
        micBtn.textContent = '🎙️ Ответить голосом';
        window.LQ_VOSK.stop();
        return;
      }
      liveText = '';
      micBtn.classList.add('is-rec');
      micBtn.textContent = '⏹️ Стоп и проверить';
      window.LQ_VOSK.start({
        onStatus: function (s) { if ($('sttStatus')) $('sttStatus').textContent = s; },
        onPartial: function (p) {
          liveText = p;
          if ($('sttHeard')) $('sttHeard').textContent = '🎙️ ' + p;
        },
        onFinal: function (f) {
          var finalTxt = (f || liveText || '').trim();
          micBtn.classList.remove('is-rec');
          micBtn.textContent = '🎙️ Ответить голосом';
          submitReply(finalTxt);
        },
        onError: function (e) {
          micBtn.classList.remove('is-rec');
          micBtn.textContent = '🎙️ Ответить голосом';
          if ($('sttStatus')) $('sttStatus').textContent = '⚠️ ' + e + ' — можно ответить текстом ниже.';
        }
      });
    };

    $('dlgTypeSend').onclick = function () { var v = $('dlgTypeIn').value.trim(); if (v) submitReply(v); };
    $('dlgTypeIn').addEventListener('keydown', function (e) { if (e.key === 'Enter' && $('dlgTypeIn').value.trim()) submitReply($('dlgTypeIn').value.trim()); });

    if (autoSpeak) setTimeout(function () { speak(t.npc, false); }, 200);
  }

  function finishVoiceDialogue() {
    chime(true);
    bumpStreak();
    state.xp += 35;
    state.doneSituations[session.dlg.id] = true;
    saveState(); renderTopbar();
    $('lessonProg').style.width = '100%';
    openModal(
      '<div style="text-align:center">' + snakeImg('happy', 112, true) +
      '<h2 class="snake-scale-text" style="margin-top:10px">Диалог пройден!</h2>' +
      '<p class="muted">Вы уверенно провели сцену <b>«' + esc(session.dlg.title) + '»</b> и заработали <b>+35 XP</b>!</p></div>' +
      '<div class="modal-actions"><button type="button" id="mDlgOk" class="btn3d green full">К другим ситуациям</button></div>'
    );
    $('mDlgOk').onclick = function () { closeModal(); closeLesson(); };
  }

  /* ==================== 3. Вкладка «Кино и мемы» (YouTube + аудио-дубль) ==================== */
  var videoState = {}; // vidId -> { subs: bool, audioMode: bool, picked: string, checked: bool }

  function renderCinema() {
    var el = $('view-cinema');
    var html = '<div class="section-head">' + snakeImg('smart', 60, true) +
      '<div><h1 class="section-title">Кино и мемы</h1><p class="muted" style="margin:2px 0 0;font-size:.88rem">Короткие отрывки YouTube (5–15 сек) + аудио-дубль, если видео не грузится без VPN</p></div></div>';

    V2.VIDEO_CLIPS.forEach(function (v) {
      var vs = videoState[v.id] || (videoState[v.id] = { subs: false, audioMode: false, picked: null, checked: false, replayN: 0 });
      var done = !!state.doneVideos[v.id];
      var embedUrl = 'https://www.youtube.com/embed/' + v.ytId + '?start=' + v.start + '&end=' + v.end + '&rel=0&modestbranding=1&r=' + vs.replayN;

      html += '<article class="video-card" data-vcard="' + v.id + '">' +
        '<div class="video-meta">' +
          '<span class="q-badge">' + esc(v.level) + ' · ' + esc(v.tag) + (done ? ' ✓' : '') + '</span>' +
          '<span class="muted" style="font-size:.8rem">Отрезок ' + v.start + '–' + v.end + ' сек</span>' +
        '</div>' +
        '<h3 style="margin:0 0 6px;font-family:\'El Messiri\',serif;font-size:1.18rem">' + esc(v.title) + '</h3>' +
        (vs.audioMode
          ? '<div class="card" style="margin:8px 0;background:var(--bg-soft)">' +
              '<div style="display:flex;align-items:center;gap:12px">' +
                '<button type="button" class="speak-btn" data-vaudio="' + v.id + '">🔊</button>' +
                '<div><b>Аудио-версия сцены (нейроголос)</b><div class="muted" style="font-size:.84rem">Нажмите динамик, чтобы прослушать реплику из ролика</div></div>' +
              '</div></div>'
          : '<div class="video-frame"><iframe src="' + embedUrl + '" title="' + esc(v.title) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>') +
        '<div class="video-controls">' +
          (!vs.audioMode ? '<button type="button" class="btn3d sm" data-vreplay="' + v.id + '">↻ Повторить сцену</button>' : '') +
          '<button type="button" class="btn3d sm" data-vsubs="' + v.id + '">' + (vs.subs ? 'Скрыть субтитры' : '📝 Субтитры') + '</button>' +
          '<button type="button" class="btn3d sm blue" data-vmode="' + v.id + '">' + (vs.audioMode ? '🎬 Вернуть YouTube' : '🔊 Не грузится видео? Аудио-версия') + '</button>' +
        '</div>' +
        (vs.subs ? '<div class="sub-box"><div><b>EN:</b> ' + esc(v.quote) + '</div><div class="muted" style="margin-top:4px"><b>RU:</b> ' + esc(v.quoteRu) + '</div></div>' : '') +
        '<p style="font-weight:800;margin:8px 0">' + esc(v.question) + '</p>' +
        '<div class="choices">' + v.options.map(function (o, i) {
          var cls = 'choice-card';
          if (vs.checked && o === v.answer) cls += ' is-ok';
          else if (vs.checked && vs.picked === o && o !== v.answer) cls += ' is-bad';
          else if (vs.picked === o) cls += ' is-sel';
          return '<button type="button" class="' + cls + '" data-vopt="' + v.id + '" data-oi="' + i + '"><span class="choice-num">' + (i + 1) + '</span><span>' + esc(o) + '</span></button>';
        }).join('') + '</div>' +
        (vs.checked ? '<div class="sub-box" style="margin-top:10px;border-color:' + (vs.picked === v.answer ? 'var(--green)' : 'var(--coral)') + '"><b>' + (vs.picked === v.answer ? '✅ Верно! (+20 XP)' : '💡 Почти! Правильно: ' + esc(v.answer)) + '</b><div style="margin-top:4px">' + esc(v.explain) + '</div></div>' : '') +
      '</article>';
    });
    el.innerHTML = html;

    el.querySelectorAll('[data-vreplay]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-vreplay'); videoState[id].replayN++; renderCinema(); };
    });
    el.querySelectorAll('[data-vsubs]').forEach(function (b) {
      b.onclick = function () { var id = b.getAttribute('data-vsubs'); videoState[id].subs = !videoState[id].subs; renderCinema(); };
    });
    el.querySelectorAll('[data-vmode]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-vmode');
        videoState[id].audioMode = !videoState[id].audioMode;
        renderCinema();
        if (videoState[id].audioMode) {
          var clip = V2.VIDEO_CLIPS.find(function (x) { return x.id === id; });
          if (clip) speak(clip.quote, false);
        }
      };
    });
    el.querySelectorAll('[data-vaudio]').forEach(function (b) {
      b.onclick = function () {
        var clip = V2.VIDEO_CLIPS.find(function (x) { return x.id === b.getAttribute('data-vaudio'); });
        if (clip) speak(clip.quote, false);
      };
    });
    el.querySelectorAll('[data-vopt]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-vopt');
        var oi = Number(b.getAttribute('data-oi'));
        var clip = V2.VIDEO_CLIPS.find(function (x) { return x.id === id; });
        var vs = videoState[id];
        vs.picked = clip.options[oi];
        vs.checked = true;
        var ok = vs.picked === clip.answer;
        chime(ok);
        if (ok && !state.doneVideos[id]) {
          state.doneVideos[id] = true;
          state.xp += 20;
          bumpStreak();
          saveState(); renderTopbar();
        }
        renderCinema();
      };
    });
  }

  /* ==================== 4. Вкладка «Словарь / Повторение» ==================== */
  function renderReview() {
    var el = $('view-review');
    var srsList = Object.keys(state.srs).map(function (k) { return state.srs[k]; });
    var mistakesCount = state.mistakes.length;
    var html = '<div class="card">' +
      '<div class="hero-snake">' + snakeImg(mistakesCount ? 'oops' : 'happy', 68, true) +
        '<div><h2 class="snake-scale-text" style="margin:0">Работа над ошибками</h2><p class="muted" style="margin:4px 0 0">' +
        (mistakesCount ? 'Накопилось ' + mistakesCount + ' сложных заданий. Быстрая практика восстановит ❤️ жизни и закрепит слова.' : 'Ошибок пока нет — можно повторить изученные слова или восстановить жизни.') +
        '</p></div></div>' +
      '<button type="button" id="revDrillBtn" class="btn3d green full">⚡ Тренировка повторения (+2 ❤️)</button>' +
    '</div>';

    html += '<div class="card"><h3 style="font-family:\'El Messiri\',serif;font-size:1.2rem">Личный словарь (' + srsList.length + ')</h3>';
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

  /* ==================== 5. Экран «Профиль» (кнопка 👤 в шапке) ==================== */
  function renderProfile() {
    var el = $('view-profile');
    var doneCount = Object.keys(state.completed).length;
    var sitCount = Object.keys(state.doneSituations || {}).length;
    var vidCount = Object.keys(state.doneVideos || {}).length;
    el.innerHTML =
      '<div class="card">' +
        '<div class="hero-snake">' + snakeImg('idle', 76, true) +
          '<div><h2 class="snake-scale-text" style="margin:0">Ваш профиль SnakeSpeak</h2><p class="muted" style="margin:4px 0 0">Уровень <b>' + state.level + '</b> · тест доступен в любой момент</p></div></div>' +
        '<div class="grid-2">' +
          '<div class="stat-box"><span class="stat-val" style="color:var(--blue)">' + state.level + '</span><span class="stat-lbl">Текущий уровень</span></div>' +
          '<div class="stat-box"><span class="stat-val" style="color:var(--green)">⚡ ' + state.xp + '</span><span class="stat-lbl">Очков опыта (XP)</span></div>' +
          '<div class="stat-box"><span class="stat-val" style="color:var(--amber)">🔥 ' + state.streak + '</span><span class="stat-lbl">Серия дней</span></div>' +
          '<div class="stat-box"><span class="stat-val">' + doneCount + '/' + DATA.UNITS.length + '</span><span class="stat-lbl">Тем (' + sitCount + ' диалогов · ' + vidCount + ' видео)</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<h3>Прогресс и уровень</h3>' +
        '<div class="modal-actions">' +
          '<button type="button" id="profTestBtn" class="btn3d blue full">🎓 Пройти тест на определение уровня</button>' +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<h3>Настройки</h3>' +
        '<div class="modal-actions">' +
          '<button type="button" id="profThemeBtn" class="btn3d full">Тема: ' + (state.theme === 'dark' ? 'Тёмная 🌙' : 'Светлая ☀️') + ' (переключить)</button>' +
          '<button type="button" id="profSpeedBtn" class="btn3d full">Скорость озвучки: ' + (state.slowDefault ? 'Медленная 0.72× 🐢' : 'Обычная 1.0× 🔊') + '</button>' +
          '<button type="button" id="profSoundBtn" class="btn3d full">Звуковые эффекты: ' + (state.soundOn ? 'Вкл. 🔔' : 'Выкл. 🔕') + '</button>' +
          '<button type="button" id="profResetBtn" class="btn3d coral full">Сбросить весь прогресс</button>' +
        '</div>' +
      '</div>';

    $('profTestBtn').onclick = startPlacementTest;
    $('profThemeBtn').onclick = function () { state.theme = state.theme === 'dark' ? 'light' : 'dark'; saveState(); applyTheme(); renderProfile(); };
    $('profSpeedBtn').onclick = function () { state.slowDefault = !state.slowDefault; saveState(); renderProfile(); };
    $('profSoundBtn').onclick = function () { state.soundOn = !state.soundOn; saveState(); renderProfile(); };
    $('profResetBtn').onclick = function () {
      openModal(
        '<h2>Сбросить прогресс?</h2><p class="muted">Обнулятся уровень, XP, серия дней, диалоги и словарь.</p>' +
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

  /* ==================== Модалки ==================== */
  function openModal(html) { $('modalBox').innerHTML = html; $('modalBack').hidden = false; }
  function closeModal() { $('modalBack').hidden = true; }
  $('modalBack').addEventListener('click', function (e) { if (e.target === $('modalBack')) closeModal(); });

  function openGuideModal(unitId) {
    var u = DATA.UNITS.find(function (x) { return x.id === unitId; });
    if (!u) return;
    var rules = u.guide.map(function (r) { return '<div class="rule-item">' + r + '</div>'; }).join('');
    var words = u.words.map(function (w) { return '<span style="display:inline-block;margin:3px 6px 3px 0;padding:4px 9px;border-radius:10px;background:var(--bg-soft);border:1px solid var(--border);font-size:.86rem"><b>' + esc(w.en) + '</b> — ' + esc(w.ru) + '</span>'; }).join('');
    openModal(
      '<div class="hero-snake">' + snakeImg('smart', 72, true) + '<div><div class="q-badge">Шпаргалка · ' + u.level + '</div><h2 class="snake-scale-text" style="margin:6px 0 0">' + esc(u.title) + '</h2></div></div>' +
      rules +
      '<h3 style="margin:12px 0 6px">Ключевые слова</h3><div>' + words + '</div>' +
      '<div class="modal-actions"><button type="button" id="mGuideClose" class="btn3d green full">Понятно, поехали!</button></div>'
    );
    $('mGuideClose').onclick = closeModal;
  }

  function showWelcomeModal() {
    openModal(
      '<div style="text-align:center">' + snakeImg('idle', 112, true) +
      '<h2 class="snake-scale-text" style="margin-top:10px;font-size:1.5rem">Добро пожаловать в SnakeSpeak!</h2>' +
      '<p class="muted">Живая нейро-озвучка, <b>голосовые диалоги</b> в реальных ситуациях, <b>кино и мемы</b> и путь от <b>A0</b> до <b>B1</b>.</p></div>' +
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
      '<div style="text-align:center">' + snakeImg('oops', 100, true) +
      '<h2 style="margin-top:8px">Жизни закончились — ничего страшного!</h2>' +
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
  function closeLesson() {
    if (window.LQ_VOSK) window.LQ_VOSK.stop();
    $('lessonOverlay').hidden = true;
    session = null;
    renderTopbar();
    showView(currentView);
  }
  $('lessonClose').addEventListener('click', closeLesson);

  function startUnitLesson(unit) {
    if (state.hearts <= 0) { showZeroHeartsModal(); return; }
    var queue = unit.lessons.map(function (q) { return Object.assign({}, q); });
    session = {
      kind: 'unit', unit: unit, queue: queue, totalInitial: queue.length,
      index: 0, correctCount: 0, mistakes: [], reviewPhase: false,
      answered: false, selected: null, pickedTiles: [], pairState: null
    };
    openLessonOverlay();
    renderQuestion();
  }

  function startMistakeDrill() {
    var pool = [];
    state.mistakes.slice(-5).forEach(function (m) { if (m.raw) pool.push(Object.assign({}, m.raw)); });
    if (pool.length < 4) {
      var u0 = DATA.UNITS.find(function (u) { return u.level === state.level; }) || DATA.UNITS[0];
      u0.lessons.slice(0, 5 - pool.length).forEach(function (q) { if (q.type !== 'pairs') pool.push(Object.assign({}, q)); });
    }
    session = {
      kind: 'drill', queue: pool.slice(0, 5), totalInitial: Math.min(5, pool.length),
      index: 0, correctCount: 0, mistakes: [], answered: false, selected: null, pickedTiles: [], pairState: null
    };
    openLessonOverlay();
    renderQuestion();
  }

  function startPlacementTest() {
    session = {
      kind: 'placement', bandIdx: 1, usedIds: {}, asked: 0, maxQ: 12,
      scoreByBand: { A0: [0, 0], A1: [0, 0], A2: [0, 0], B1: [0, 0] },
      streakOk: 0, currentQ: null, answered: false, selected: null, pickedTiles: [], pairState: null
    };
    openLessonOverlay();
    nextPlacementQuestion();
  }

  function nextPlacementQuestion() {
    if (session.asked >= session.maxQ) { finishPlacementTest(); return; }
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
    session.answered = false; session.selected = null; session.pickedTiles = [];
    renderQuestion();
  }

  function currentQuestionObj() {
    if (!session) return null;
    return session.kind === 'placement' ? session.currentQ : session.queue[session.index];
  }

  function renderQuestion() {
    var q = currentQuestionObj();
    if (!q) { finishLesson(); return; }
    if (q.type === 'listen' && Date.now() < (state.audioSkipUntil || 0)) {
      if (session.kind === 'placement') { session.asked++; nextPlacementQuestion(); return; }
      session.index++; renderQuestion(); return;
    }

    session.answered = false; session.selected = null; session.pickedTiles = []; session.pairState = null;

    var prog = session.kind === 'placement'
      ? Math.round(session.asked / session.maxQ * 100)
      : Math.round(session.index / Math.max(1, session.queue.length) * 100);
    $('lessonProg').style.width = prog + '%';

    var meta = $('lessonMeta');
    if (session.kind === 'placement') { meta.className = 'stat-pill level'; meta.textContent = '🎓 ' + q.level + ' · ' + (session.asked + 1) + '/' + session.maxQ; }
    else if (session.kind === 'drill') { meta.className = 'stat-pill xp'; meta.textContent = '🔁 Повтор'; }
    else { meta.className = 'stat-pill hearts'; meta.textContent = '❤️ ' + state.hearts; }

    var body = $('lessonBody');
    var badgeTxt = session.kind === 'placement'
      ? 'Тест уровня · сложность ' + q.level
      : session.reviewPhase ? 'Работа над ошибками' : (q.type === 'listen' ? 'Аудирование (нейроголос)' : q.type === 'pairs' ? 'Пары слов' : q.type === 'tiles' ? 'Сборка фразы' : q.type === 'type' ? 'Ввод ответа' : 'Выбор ответа');

    var html = '<div class="q-badge">' + esc(badgeTxt) + '</div>';
    if (session.kind === 'placement') {
      html += '<div style="display:flex;align-items:center;gap:12px">' + snakeImg('smart', 58, true) + '<h2 class="q-title">' + esc(q.prompt) + '</h2></div>';
    } else {
      html += '<h2 class="q-title">' + esc(q.prompt) + '</h2>';
    }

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
      html += '<button type="button" id="skipAudioBtn" class="link-muted">Не могу сейчас слушать (пропустить на 15 мин)</button>';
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
      if (q.hint) html += '<p class="muted" style="margin:0">Подсказка: ' + esc(q.hint) + '</p>';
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
      if (!session.pickedTiles.length) { lineEl.innerHTML = '<span class="muted">Собирайте фразу из плиток ниже…</span>'; renderFootReady(false); return; }
      lineEl.innerHTML = session.pickedTiles.map(function (ti, pos) { return '<button type="button" class="tile" data-pos="' + pos + '">' + esc(session._bank[ti]) + '</button>'; }).join('');
      lineEl.querySelectorAll('.tile').forEach(function (b) {
        b.addEventListener('click', function () {
          if (session.answered) return;
          var ti = session.pickedTiles.splice(Number(b.getAttribute('data-pos')), 1)[0];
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
        b.classList.add('used');
        session.pickedTiles.push(Number(b.getAttribute('data-ti')));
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
        ps.matched++; ps.selL = null; ps.selR = null;
        if (ps.matched >= ps.total) { session.answered = true; session.correctCount++; showFeedback(true, 'Все пары собраны верно!', ''); }
      } else {
        chime(false);
        lb.classList.add('is-err'); rb.classList.add('is-err');
        setTimeout(function () { lb.classList.remove('is-err', 'is-sel'); rb.classList.remove('is-err', 'is-sel'); }, 380);
        ps.selL = null; ps.selR = null;
      }
    }
    body.querySelectorAll('[data-pl]').forEach(function (b) { b.addEventListener('click', function () { body.querySelectorAll('[data-pl]').forEach(function (x) { x.classList.remove('is-sel'); }); b.classList.add('is-sel'); ps.selL = Number(b.getAttribute('data-pl')); tryMatch(); }); });
    body.querySelectorAll('[data-pr]').forEach(function (b) { b.addEventListener('click', function () { body.querySelectorAll('[data-pr]').forEach(function (x) { x.classList.remove('is-sel'); }); b.classList.add('is-sel'); ps.selR = Number(b.getAttribute('data-pr')); tryMatch(); }); });
  }

  function renderFootReady(canCheck) {
    var foot = $('lessonFoot');
    foot.className = 'lesson-foot';
    var q = currentQuestionObj();
    if (q && q.type === 'pairs') { $('footInner').innerHTML = '<span class="muted">Соедините все 4 пары слов</span>'; return; }
    $('footInner').innerHTML = '<button type="button" id="checkBtn" class="btn3d green full"' + (canCheck ? '' : ' disabled') + '>Проверить</button>';
    $('checkBtn').onclick = checkAnswer;
  }

  function checkAnswer() {
    if (session.answered) return;
    var q = currentQuestionObj();
    var ok = false, rightAns = '';
    if (q.type === 'choice' || (q.type === 'listen' && q.mode !== 'tiles')) { rightAns = q.answer; ok = session.selected === q.answer; }
    else if (q.type === 'tiles' || (q.type === 'listen' && q.mode === 'tiles')) { rightAns = q.target; ok = normText(session.pickedTiles.map(function (ti) { return session._bank[ti]; }).join(' ')) === normText(q.target); }
    else if (q.type === 'type') { var val = ($('typeInput') ? $('typeInput').value : ''); rightAns = q.answers[0]; ok = q.answers.some(function (a) { return normText(val) === normText(a); }); }

    session.answered = true;
    chime(ok);

    if (session.kind === 'placement') {
      var lv = q.level;
      session.scoreByBand[lv][1]++;
      if (ok) { session.scoreByBand[lv][0]++; session.streakOk++; if (session.bandIdx < 3) session.bandIdx++; }
      else { session.streakOk = 0; if (session.bandIdx > 0) session.bandIdx--; }
      session.asked++;
      showFeedback(ok, ok ? 'Отлично!' : 'Правильный ответ: ' + rightAns, q.explain || '');
      return;
    }

    if (ok) {
      session.correctCount++;
      showFeedback(true, 'Верно! Так держать', q.explain || '');
    } else {
      if (session.kind === 'unit') { state.hearts = Math.max(0, state.hearts - 1); saveState(); renderTopbar(); $('lessonMeta').textContent = '❤️ ' + state.hearts; }
      session.mistakes.push(q);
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
        snakeImg(ok ? 'happy' : 'oops', 52, true) +
        '<div><p class="fb-title">' + esc(title) + '</p>' + (note ? '<p class="fb-note">' + esc(note) + '</p>' : '') + '</div>' +
      '</div>' +
      '<button type="button" id="nextBtn" class="btn3d ' + (ok ? 'green' : 'coral') + '" style="min-width:130px">Далее →</button>';
    $('nextBtn').onclick = function () {
      if (session.kind === 'placement') { nextPlacementQuestion(); return; }
      if (session.kind === 'unit' && state.hearts <= 0) { showZeroHeartsModal(); return; }
      session.index++;
      if (session.index >= session.queue.length && session.mistakes.length > 0 && !session.reviewPhase) {
        session.reviewPhase = true;
        session.queue = session.queue.concat(session.mistakes.splice(0));
      }
      renderQuestion();
    };
  }

  function finishLesson() {
    chime(true); bumpStreak();
    var earnedXp = session.kind === 'drill' ? 15 : 25;
    state.xp += earnedXp;
    if (session.kind === 'unit' && session.unit) {
      state.completed[session.unit.id] = 'done';
      addWordsToSrs(session.unit);
      var sameLv = DATA.UNITS.filter(function (u) { return u.level === state.level; });
      if (sameLv.every(function (u) { return !!state.completed[u.id]; })) {
        var nextIdx = LEVEL_ORDER.indexOf(state.level) + 1;
        if (nextIdx < LEVEL_ORDER.length) state.level = LEVEL_ORDER[nextIdx];
      }
    } else if (session.kind === 'drill') {
      state.hearts = Math.min(5, state.hearts + 2);
      state.mistakes = state.mistakes.slice(3);
    }
    saveState(); renderTopbar();
    $('lessonProg').style.width = '100%';
    openModal(
      '<div style="text-align:center">' + snakeImg('happy', 112, true) +
      '<h2 class="snake-scale-text" style="margin-top:8px">' + (session.kind === 'drill' ? 'Ошибки отработаны!' : 'Урок пройден!') + '</h2>' +
      '<p class="muted">' + (session.kind === 'drill' ? 'Восстановлено ❤️ +2 жизни и начислено +' + earnedXp + ' XP.' : 'Отличный темп! Вы заработали <b>+' + earnedXp + ' XP</b>, а слова урока добавлены в «Словарь».') + '</p></div>' +
      '<div class="modal-actions"><button type="button" id="mFinishOk" class="btn3d green full">Отлично!</button></div>'
    );
    $('mFinishOk').onclick = function () { closeModal(); closeLesson(); };
  }

  function finishPlacementTest() {
    chime(true); bumpStreak();
    var sb = session.scoreByBand;
    var assigned = 'A0';
    if (sb.B1[1] > 0 && sb.B1[0] / sb.B1[1] >= 0.65) assigned = 'B1';
    else if (sb.A2[1] > 0 && sb.A2[0] / sb.A2[1] >= 0.6) assigned = 'A2';
    else if (sb.A1[1] > 0 && sb.A1[0] / sb.A1[1] >= 0.6) assigned = 'A1';

    state.level = assigned; state.filterLevel = assigned; state.xp += 30;
    var assignedIdx = LEVEL_ORDER.indexOf(assigned);
    DATA.UNITS.forEach(function (u) {
      if (LEVEL_ORDER.indexOf(u.level) < assignedIdx) { if (!state.completed[u.id]) state.completed[u.id] = 'tested'; addWordsToSrs(u); }
    });
    saveState(); renderTopbar();
    $('lessonProg').style.width = '100%';

    var lvObj = DATA.LEVELS.find(function (l) { return l.id === assigned; });
    openModal(
      '<div style="text-align:center">' + snakeImg('happy', 112, true) +
      '<div class="q-badge" style="margin:8px auto">Результат теста</div>' +
      '<h2 class="snake-scale-text" style="margin-top:6px">Ваш уровень: ' + esc(lvObj.name) + '</h2>' +
      '<p class="muted">' + esc(lvObj.desc) + '. Все предыдущие блоки открыты для повторения, а упражнения настроены под уровень <b>' + assigned + '</b> (+30 XP)!</p></div>' +
      '<div class="modal-actions"><button type="button" id="mTestDone" class="btn3d green full">Открыть мой путь (' + assigned + ')</button></div>'
    );
    $('mTestDone').onclick = function () { closeModal(); closeLesson(); showView('path'); };
  }

  /* ==================== Инициализация ==================== */
  document.querySelectorAll('.nav-btn').forEach(function (b) {
    b.addEventListener('click', function () { showView(b.getAttribute('data-view')); });
  });
  $('topTestBtn').addEventListener('click', startPlacementTest);
  if ($('topProfileBtn')) $('topProfileBtn').addEventListener('click', function () { showView('profile'); });
  $('topLevel').addEventListener('click', function () { state.filterLevel = state.level; saveState(); showView('path'); });
  if ($('topThemeBtn')) $('topThemeBtn').addEventListener('click', function () { state.theme = state.theme === 'dark' ? 'light' : 'dark'; saveState(); applyTheme(); if (currentView === 'profile') renderProfile(); });

  applyTheme();
  renderTopbar();
  showView('path');
  if (!state.onboarded) showWelcomeModal();
  window.__lq = { state: state, startPlacementTest: startPlacementTest, showView: showView };
})();
