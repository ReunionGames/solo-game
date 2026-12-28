/* Chronicles of the Kingdom — Epic Journey SafeStorage, Return Record & Device-Local Mute (Build Plan v5) */
(function () {
  'use strict';
  if (window.ckEpicStorage) return;

  var mem = {};
  var RETURN_KEY = 'ckEpicJourneyReturn';
  var MUTE_KEY = 'ckEpicJourneyMuted';
  var consumedKeys = {};

  function getItem(k) {
    try {
      var v = window.localStorage.getItem(k);
      if (v !== null) return v;
    } catch (e) {}
    return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null;
  }

  function setItem(k, v) {
    var s = String(v);
    mem[k] = s;
    try { window.localStorage.setItem(k, s); } catch (e) {}
  }

  function removeItem(k) {
    delete mem[k];
    try { window.localStorage.removeItem(k); } catch (e) {}
  }

  function getJSON(k, fallback) {
    var raw = getItem(k);
    if (raw == null) return fallback;
    try { return JSON.parse(raw); } catch (e) { return fallback; }
  }

  function setJSON(k, obj) {
    try { setItem(k, JSON.stringify(obj)); } catch (e) {}
  }

  function writeReturn(rec) {
    if (!rec || typeof rec !== 'object') return;
    var payload = {
      kind: rec.kind || 'discovery',
      id: rec.id || null,
      cardId: rec.cardId || null,
      completed: !!rec.completed,
      escaped: !!rec.escaped,
      at: rec.at || Date.now()
    };
    setJSON(RETURN_KEY, payload);
  }

  function consumeReturn() {
    var rec = getJSON(RETURN_KEY, null);
    if (!rec || typeof rec !== 'object') return null;
    removeItem(RETURN_KEY);
    var sig = [rec.kind, rec.id, rec.cardId, rec.at].join('|');
    if (consumedKeys[sig]) return null;
    consumedKeys[sig] = true;
    return rec;
  }

  function getMuted() {
    return getItem(MUTE_KEY) === '1';
  }

  function setMuted(flag) {
    setItem(MUTE_KEY, flag ? '1' : '0');
  }

  function hasMutedSetting() {
    return getItem(MUTE_KEY) !== null;
  }

  window.ckEpicStorage = {
    RETURN_KEY: RETURN_KEY,
    MUTE_KEY: MUTE_KEY,
    getItem: getItem,
    setItem: setItem,
    removeItem: removeItem,
    getJSON: getJSON,
    setJSON: setJSON,
    writeReturn: writeReturn,
    consumeReturn: consumeReturn,
    getMuted: getMuted,
    setMuted: setMuted,
    hasMutedSetting: hasMutedSetting
  };
})();
