/* vosk-stt.js — Локальный английский Vosk WASM (работает в Яндекс Браузере и офлайн) */
(function () {
  'use strict';

  var VOSK_CDN = 'https://cdn.jsdelivr.net/npm/vosk-browser@0.0.8/dist/vosk.js';
  var MODEL_URL = 'https://ccoreilly.github.io/vosk-browser/models/vosk-model-small-en-us-0.15.tar.gz';

  var scriptLoaded = false;
  var modelPromise = null;
  var activeSession = null;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (window.Vosk) { scriptLoaded = true; resolve(); return; }
      var s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = function () { scriptLoaded = true; resolve(); };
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
      var model = await window.Vosk.createModel(MODEL_URL);
      return model;
    })().catch(function (err) {
      modelPromise = null;
      throw err;
    });
    return modelPromise;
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
        audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 }
      });
      var AC = window.AudioContext || window.webkitAudioContext;
      var ctx = new AC();
      var src = ctx.createMediaStreamSource(stream);
      var rec = new model.KaldiRecognizer(ctx.sampleRate);
      var collected = [];

      rec.on('result', function (msg) {
        var txt = msg && msg.result && msg.result.text ? msg.result.text.trim() : '';
        if (txt) {
          collected.push(txt);
          onPartial(collected.join(' '));
        }
      });
      rec.on('partialresult', function (msg) {
        var p = msg && msg.result && msg.result.partial ? msg.result.partial.trim() : '';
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
          var finalText = collected.join(' ').trim();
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

  window.LQ_VOSK = {
    start: startListening,
    stop: stopListening,
    isActive: function () { return !!activeSession; }
  };
})();
