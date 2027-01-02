/* The Scroll House: shared theme helper for Period Catch and Period Blitz.
   - Positions Blitz's window rain cleanly inside the room's window opening at any viewport aspect.
   - Preloads active/correct/wrong jar state sprites so there is no flicker on tap.
   - Provides ScrollHouseTheme.flashJar(period, ok) for immediate right/wrong feedback. */
(function(){
  'use strict';

  var WINDOW_RECTS = {
    phone:   { rw: 780,  rh: 1688, x: 564,  y: 456, w: 31, h: 136 },
    desktop: { rw: 2560, rh: 1600, x: 1665, y: 322, w: 70, h: 164 }
  };

  function placeRain(){
    var el = document.getElementById('shRain');
    if(!el) return;
    var vw = window.innerWidth || 390;
    var vh = window.innerHeight || 844;
    var spec = vw < 700 ? WINDOW_RECTS.phone : WINDOW_RECTS.desktop;
    /* Exact match to background-size: cover; background-position: center bottom */
    var scale = Math.max(vw / spec.rw, vh / spec.rh);
    var drawnW = spec.rw * scale;
    var drawnH = spec.rh * scale;
    var offX = (vw - drawnW) / 2;
    var offY = vh - drawnH;
    el.style.left = Math.round(offX + spec.x * scale) + 'px';
    el.style.top = Math.round(offY + spec.y * scale) + 'px';
    el.style.width = Math.max(8, Math.round(spec.w * scale)) + 'px';
    el.style.height = Math.max(20, Math.round(spec.h * scale)) + 'px';
  }

  var jarTimers = {};
  function flashJar(period, ok){
    var b = document.querySelector('#pads .pad[data-p="' + period + '"]');
    if(!b) return;
    clearTimeout(jarTimers[period]);
    b.classList.remove('jar-ok', 'jar-no');
    void b.offsetWidth;
    b.classList.add(ok ? 'jar-ok' : 'jar-no');
    jarTimers[period] = setTimeout(function(){
      b.classList.remove('jar-ok', 'jar-no');
    }, ok ? 380 : 480);
  }

  function preloadJarStates(){
    var epic = document.body && document.body.classList.contains('scroll-house-epic');
    var base = epic
      ? ((window.innerWidth < 700) ? '../period-blitz-next/art/buttons/phone/' : '../period-blitz-next/art/buttons/')
      : '../period-catch-next/art/buttons/';
    var states = ['active', 'correct', 'wrong'];
    for(var p = 1; p <= 7; p++){
      for(var i = 0; i < states.length; i++){
        var im = new Image();
        im.src = base + 'jar-button-' + p + '-' + states[i] + '.webp';
      }
    }
  }

  window.ScrollHouseTheme = {
    land: 'The Scroll House',
    flashJar: flashJar,
    placeRain: placeRain
  };

  function init(){
    placeRain();
    preloadJarStates();
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('resize', placeRain);
})();
