/* Chronicles of the Kingdom — Epic Journey Zero-Asset Web Audio (Build Plan v5)
   Mute is device-only: stored exclusively in ckEpicJourneyMuted via ckEpicStorage. */
(function () {
  'use strict';
  if (window.ckEpicAudio) return;

  var ctx = null;

  function isMuted() {
    return window.ckEpicStorage ? window.ckEpicStorage.getMuted() : false;
  }

  function setMuted(flag) {
    if (window.ckEpicStorage) window.ckEpicStorage.setMuted(!!flag);
    syncButton();
  }

  function toggleMuted() {
    setMuted(!isMuted());
    return isMuted();
  }

  function syncButton() {
    var btn = document.getElementById('audioBtn');
    if (!btn) return;
    var m = isMuted();
    btn.setAttribute('aria-pressed', m ? 'true' : 'false');
    btn.classList.toggle('is-muted', m);
    btn.title = m ? 'Sound muted (tap to unmute)' : 'Sound on (tap to mute)';
  }

  function ensureCtx() {
    if (isMuted()) return null;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume().catch(function () {});
      return ctx;
    } catch (e) { return null; }
  }

  function tone(freq, dur, gainPeak, delaySec, type) {
    var c = ensureCtx();
    if (!c) return;
    try {
      var now = c.currentTime + (delaySec || 0);
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(gainPeak || 0.04, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    } catch (e) {}
  }

  function play(cue) {
    if (isMuted()) return;
    switch (cue) {
      case 'pickup': tone(330, 0.10, 0.025, 0, 'triangle'); break;
      case 'settle': tone(246.94, 0.16, 0.035, 0, 'sine'); break;
      case 'flip':   tone(392, 0.24, 0.04, 0, 'sine'); tone(523.25, 0.34, 0.035, 0.08, 'sine'); break;
      case 'ripple': tone(587.33, 0.30, 0.03, 0, 'sine'); tone(783.99, 0.40, 0.025, 0.11, 'sine'); break;
      case 'unlock': tone(440, 0.22, 0.04, 0, 'triangle'); tone(659.25, 0.38, 0.035, 0.10, 'sine'); break;
      case 'seal':
        // Quiet ascending chime (~-21 dB)
        tone(392.00, 0.38, 0.032, 0.00, 'sine');
        tone(493.88, 0.42, 0.032, 0.12, 'sine');
        tone(587.33, 0.50, 0.034, 0.24, 'sine');
        tone(783.99, 0.72, 0.036, 0.38, 'sine');
        break;
    }
  }

  window.addEventListener('DOMContentLoaded', function () {
    syncButton();
    var btn = document.getElementById('audioBtn');
    if (btn) btn.addEventListener('click', function () { toggleMuted(); });
  });

  window.ckEpicAudio = {
    isMuted: isMuted,
    setMuted: setMuted,
    toggleMuted: toggleMuted,
    syncButton: syncButton,
    play: play
  };
})();
