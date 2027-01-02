/* The King's Gate: shared theme helper for Conquest (preview /conquest-next/).
   Sizes the land to the cover-fitted painting and plays the win moment.
   Game logic, scoring, saved progress, sign-in and leaderboards are not decided here.
   onEnd(perfect) is called from the existing end of over(), after renderEnd.
   The swing is driven here, not by CSS transitions: ?test=1 turns transitions off. */
(function(){
  'use strict';
  var PHONE = {w:780, h:1688, left:266/780, right:514/780};
  var DESK = {w:2560, h:1600, left:850/2560, right:1722/2560};
  var raf = 0;
  var state = 'closed';
  var SWING_MS = 1400;
  var FADE_MS = 450;

  window.KingsGateTheme = {
    land: "The King's Gate",
    game: 'conquest',
    fonts: { display: "'Cinzel',serif", body: "'EB Garamond',Georgia,serif" },
    onEnd: onEnd,
    close: closeGate,
    state: function(){ return state; }
  };

  function phone(){ return window.matchMedia('(max-width:699px)').matches; }
  function el(id){ return document.getElementById(id); }

  function layout(){
    var stage = el('kgStage');
    if(!stage) return;
    var art = phone() ? PHONE : DESK;
    var vw = window.innerWidth, vh = window.innerHeight;
    var scale = Math.max(vw / art.w, vh / art.h);
    var dw = art.w * scale, dh = art.h * scale;
    stage.style.width = dw + 'px';
    stage.style.height = dh + 'px';
    stage.style.left = ((vw - dw) / 2) + 'px';
    stage.style.top = '0px';
    stage.style.setProperty('--kg-hl', (art.left * 100) + '%');
    stage.style.setProperty('--kg-hr', (art.right * 100) + '%');
  }

  function ensure(){
    var b = document.body;
    if(!b || !b.classList.contains('kings-gate')) return;
    if(!el('kgStage')){
      var d = document.createElement('div');
      d.id = 'kgStage';
      d.setAttribute('aria-hidden','true');
      d.innerHTML = '<div id="kgRoom"></div><div id="kgDark"></div><div id="kgDL"></div><div id="kgDR"></div><div id="kgLight"></div><div id="kgShade"></div>';
      b.insertBefore(d, b.firstChild);
    }
    layout();
  }

  function reduced(){
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function clearInline(){
    ['kgDark','kgDL','kgDR','kgLight'].forEach(function(id){
      var n = el(id);
      if(!n) return;
      n.style.transition = 'none';
      n.style.transform = '';
      n.style.opacity = '';
      n.style.visibility = '';
    });
  }

  function closeGate(){
    var b = document.body;
    if(!b) return;
    if(raf) cancelAnimationFrame(raf);
    raf = 0;
    b.classList.remove('kg-opening','kg-open','kg-reduced');
    clearInline();
    var dl = el('kgDL'), dr = el('kgDR');
    if(dl) dl.style.transform = 'scaleX(1)';
    if(dr) dr.style.transform = 'scaleX(1)';
    state = 'closed';
  }

  function ease(t){
    return t < 0.5 ? 2*t*t : 1 - Math.pow(-2*t + 2, 2) / 2;
  }

  function finishOpen(){
    var b = document.body;
    b.classList.remove('kg-opening');
    b.classList.add('kg-open');
    var dark = el('kgDark'), dl = el('kgDL'), dr = el('kgDR'), light = el('kgLight');
    if(dark){ dark.style.opacity = '0'; dark.style.visibility = 'hidden'; }
    if(dl){ dl.style.opacity = '0'; dl.style.visibility = 'hidden'; dl.style.transform = 'scaleX(1)'; }
    if(dr){ dr.style.opacity = '0'; dr.style.visibility = 'hidden'; dr.style.transform = 'scaleX(1)'; }
    if(light){ light.style.opacity = '1'; light.style.transform = 'scale(1)'; }
    state = 'open';
    raf = 0;
  }

  function onEnd(perfect){
    if(!perfect){ closeGate(); return; }
    var b = document.body;
    if(!b) return;
    closeGate();
    var dl = el('kgDL'), dr = el('kgDR'), dark = el('kgDark'), light = el('kgLight');
    var rm = reduced();
    if(rm) b.classList.add('kg-reduced');
    b.classList.add('kg-opening');
    state = 'opening';
    var t0 = performance.now();
    var dur = rm ? FADE_MS : SWING_MS;
    function frame(now){
      var t = Math.min(1, (now - t0) / dur);
      var e = ease(t);
      if(rm){
        var gone = String(1 - e);
        if(dl){ dl.style.opacity = gone; dl.style.transform = 'scaleX(1)'; }
        if(dr){ dr.style.opacity = gone; dr.style.transform = 'scaleX(1)'; }
        if(dark) dark.style.opacity = gone;
        if(light){ light.style.opacity = String(e); light.style.transform = 'scale(1)'; }
      } else {
        var sx = 1 - e * 0.98;
        if(dl) dl.style.transform = 'scaleX(' + sx + ')';
        if(dr) dr.style.transform = 'scaleX(' + sx + ')';
        var lt = Math.min(1, Math.max(0, (t - 0.15) / 0.75));
        if(light){
          light.style.opacity = String(lt);
          light.style.transform = 'scale(' + (0.92 + 0.08 * lt) + ')';
        }
      }
      if(t < 1){ raf = requestAnimationFrame(frame); }
      else finishOpen();
    }
    raf = requestAnimationFrame(frame);
  }

  if(document.body) ensure(); else document.addEventListener('DOMContentLoaded', ensure);
  addEventListener('resize', layout);
  addEventListener('orientationchange', layout);
})();
