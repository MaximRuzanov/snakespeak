/* vosk-stt.js — Улучшенный локальный Vosk WASM (контекстная грамматика + шумоподавление + мягкое фонетическое сравнение) */
(function () {
  'use strict';

  var VOSK_CDN = 'https://cdn.jsdelivr.net/npm/vosk-browser@0.0.8/dist/vosk.js';
  var MODEL_URL = 'https://ccoreilly.github.io/vosk-browser/models/vosk-model-small-en-us-0.15.tar.gz';

  var modelPromise = null;
  var activeSession = null;

  var BASE_WORDS = [
    'i', 'am', 'im', 'you', 'we', 'they', 'he', 'she', 'it', 'my', 'your', 'me', 'us',
    'hello', 'hi', 'hey', 'good', 'morning', 'afternoon', 'evening', 'bye', 'goodbye', 'see',
    'please', 'thank', 'thanks', 'sorry', 'excuse', 'yes', 'no', 'sure', 'okay', 'ok', 'fine', 'great', 'nice',
    'can', 'could', 'would', 'like', 'want', 'need', 'have', 'has', 'had', 'do', 'does', 'did', 'is', 'are', 'was',
    'get', 'give', 'take', 'make', 'go', 'come', 'look', 'looking', 'just', 'only', 'here', 'there', 'where', 'what', 'how', 'much', 'many',
    'a', 'an', 'the', 'to', 'for', 'of', 'in', 'on', 'at', 'with', 'without', 'from', 'by', 'and', 'or', 'but', 'not',
    'one', 'two', 'three', 'four', 'five', 'ten', 'twenty', 'name', 'meet', 'coffee', 'tea', 'water', 'latte', 'espresso', 'milk', 'sugar', 'cup', 'glass',
    'table', 'menu', 'bill', 'check', 'card', 'cash', 'pay', 'room', 'hotel', 'key', 'passport', 'booking', 'reservation', 'wifi', 'password',
    'size', 'medium', 'large', 'small', 'try', 'price', 'cost', 'buy', 'shop', 'store', 'bag',
    'airport', 'flight', 'gate', 'ticket', 'boarding', 'pass', 'window', 'aisle', 'seat', 'luggage', 'taxi', 'station', 'street', 'center', 'left', 'right', 'straight',
    'work', 'job', 'project', 'team', 'meeting', 'call', 'email', 'deadline', 'help', 'problem', 'today', 'tomorrow', 'now', 'later', 'time', 'ready',
    '[unk]'
  ];

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (window.Vosk) { resolve(); return; }
      var s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('Не удалось загрузить движок Vosk')); };
      document.head.appendChild(s);
    });
  }

  function ensureModel(onStatus) {
    if (modelPromise) return modelPromise;
    modelPromise = (async function () {
      if (onStatus) onStatus('Загружаем локальную модель английского (1 раз, кэшируется)…');
      await loadScript(VOSK_CDN);
      if (!window.Vosk || !window.Vosk.createModel) throw new Error('Vosk WASM недоступен');
      return await window.Vosk.createModel(MODEL_URL);
    })().catch(function (err) {
      modelPromise = null;
      throw err;
    });
    return modelPromise;
  }

  function buildGrammar(extraWords) {
    if (!extraWords || !extraWords.length) return null;
    var set = {};
    BASE_WORDS.forEach(function (w) { set[w] = true; });
    extraWords.forEach(function (w) {
      String(w || '').toLowerCase().replace(/[^a-z'\s]/g, ' ').split(/\s+/).forEach(function (tok) {
        if (tok && tok.length > 0) set[tok] = true;
      });
    });
    set['[unk]'] = true;
    return JSON.stringify(Object.keys(set));
  }

  async function startListening(opts) {
    stopListening();
    var onStatus = opts.onStatus || function () {};
    var onPartial = opts.onPartial || function () {};
    var onFinal = opts.onFinal || function () {};
    var onError = opts.onError || function () {};

    try {
      var model = await ensureModel(onStatus);
      onStatus('Включаем микрофон…');
      var stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }
      });
      var AC = window.AudioContext || window.webkitAudioContext;
      var ctx = new AC();
      var src = ctx.createMediaStreamSource(stream);
      var grammarJson = buildGrammar(opts.grammar);
      var rec;
      try {
        rec = grammarJson ? new model.KaldiRecognizer(ctx.sampleRate, grammarJson) : new model.KaldiRecognizer(ctx.sampleRate);
      } catch (e) {
        rec = new model.KaldiRecognizer(ctx.sampleRate);
      }

      var collected = [];
      var lastPartial = '';

      rec.on('result', function (msg) {
        var txt = msg && msg.result && msg.result.text ? msg.result.text.replace(/\[unk\]/g, '').trim() : '';
        lastPartial = '';
        if (txt) {
          collected.push(txt);
          onPartial(collected.join(' '));
        }
      });
      rec.on('partialresult', function (msg) {
        var p = msg && msg.result && msg.result.partial ? msg.result.partial.replace(/\[unk\]/g, '').trim() : '';
        lastPartial = p;
        var full = (collected.join(' ') + ' ' + p).trim();
        if (full) onPartial(full);
      });

      var proc = ctx.createScriptProcessor(4096, 1, 1);
      proc.onaudioprocess = function (ev) {
        try { rec.acceptWaveform(ev.inputBuffer); } catch (e) {}
      };
      src.connect(proc);
      proc.connect(ctx.destination);

      activeSession = {
        stop: function () {
          try { proc.disconnect(); } catch (e) {}
          try { src.disconnect(); } catch (e) {}
          try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
          try { ctx.close(); } catch (e) {}
          var finalText = (collected.join(' ') + ' ' + lastPartial).replace(/\s+/g, ' ').trim();
          try { rec.remove(); } catch (e) {}
          activeSession = null;
          onFinal(finalText);
        }
      };
      onStatus('Слушаю… Говорите по-английски, затем нажмите «Стоп».');
    } catch (err) {
      activeSession = null;
      onError(err && err.message ? err.message : 'Нет доступа к микрофону');
    }
  }

  function stopListening() {
    if (activeSession) activeSession.stop();
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    var dp = [];
    for (var i = 0; i <= b.length; i++) dp[i] = i;
    for (var j = 1; j <= a.length; j++) {
      var prev = dp[0];
      dp[0] = j;
      for (var k = 1; k <= b.length; k++) {
        var tmp = dp[k];
        dp[k] = a[j - 1] === b[k - 1] ? prev : 1 + Math.min(prev, dp[k], dp[k - 1]);
        prev = tmp;
      }
    }
    return dp[b.length];
  }

  var SLIP_MAP = {
    hooking: 'looking', booking: 'looking', cooking: 'looking', walking: 'looking',
    gonna: 'can i', wanna: 'want to', im: 'i am', dont: 'do not', cant: 'cannot', id: 'i would',
    kofi: 'coffee', copy: 'coffee', tee: 'tea', pleas: 'please', tanks: 'thanks', tank: 'thank'
  };

  function normalizeSpoken(text) {
    return String(text || '').toLowerCase()
      .replace(/[^a-z0-9'\s]/g, ' ')
      .replace(/\bi'm\b/g, 'i am')
      .replace(/\bi'd\b/g, 'i would')
      .replace(/\bdon't\b/g, 'do not')
      .replace(/\bcan't\b/g, 'cannot')
      .replace(/\s+/g, ' ').trim();
  }

  function fuzzyContainsWord(spokenWords, targetWord) {
    targetWord = targetWord.toLowerCase();
    for (var i = 0; i < spokenWords.length; i++) {
      var w = spokenWords[i];
      if (w === targetWord) return true;
      if (SLIP_MAP[w] === targetWord) return true;
      var maxDist = targetWord.length >= 6 ? 2 : targetWord.length >= 4 ? 1 : 0;
      if (maxDist > 0 && levenshtein(w, targetWord) <= maxDist) return true;
    }
    return false;
  }

  function fuzzyMatchesPhrase(spoken, phrase) {
    var normS = normalizeSpoken(spoken);
    var normP = normalizeSpoken(phrase);
    if (!normS || !normP) return false;
    if (normS.indexOf(normP) !== -1) return true;
    // Apply slip expansion
    var expanded = normS.split(' ').map(function (w) { return SLIP_MAP[w] || w; }).join(' ');
    if (expanded.indexOf(normP) !== -1) return true;
    var sWords = expanded.split(' ');
    var pWords = normP.split(' ').filter(function (w) { return w.length > 1; });
    if (!pWords.length) return false;
    var hits = 0;
    pWords.forEach(function (pw) { if (fuzzyContainsWord(sWords, pw)) hits++; });
    return (hits / pWords.length) >= 0.72;
  }

  window.LQ_VOSK = {
    start: startListening,
    stop: stopListening,
    isActive: function () { return !!activeSession; },
    fuzzyMatchesPhrase: fuzzyMatchesPhrase,
    normalizeSpoken: normalizeSpoken
  };
})();
