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
    review: function(){review();},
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


  var timers = [];
  var panelRaf = 0;
  var revealCb = null;
  var sequence = false;
  var pendingToast = '';
  var toastTimer = 0;
  var toastObserver = null;
  var FADE_BOARD_MS = 300;
  var HOLD_MS = 600;
  var PANEL_MS = 450;

  function clamp(t){ return Math.max(0, Math.min(1, t)); }
  function later(fn, ms){ timers.push(setTimeout(fn, ms)); }
  function stopTimers(){
    timers.forEach(clearTimeout);
    timers = [];
    if(raf) cancelAnimationFrame(raf);
    if(panelRaf) cancelAnimationFrame(panelRaf);
    raf = 0; panelRaf = 0;
  }

  function makeOverlay(id){
    var n = el(id);
    if(!n){
      n = document.createElement('div');
      n.id = id;
      document.body.appendChild(n);
    }
    return n;
  }

  function setBoard(v){
    document.body.style.setProperty('--kg-board', String(v));
  }

  function endVisible(){
    var end = el('end');
    return !!(end && end.style.display && end.style.display !== 'none');
  }

  function syncToast(){
    var b = document.body, t = el('cktoast');
    if(!b || !t) return;
    var active = t.classList.contains('on') && endVisible() && !sequence;
    if(active){
      b.classList.add('kg-toast');
      var h = t.offsetHeight || 48;
      b.style.setProperty('--kg-toast-space', (h + 18) + 'px');
    } else {
      b.classList.remove('kg-toast');
      b.style.removeProperty('--kg-toast-space');
    }
  }

  function dismissEndToast(){
    var t = el('cktoast');
    if(t && t.classList.contains('on')) t.classList.remove('on');
    syncToast();
  }

  function observeToasts(){
    if(toastObserver || !document.body) return;
    var t = el('cktoast'), end = el('end');
    if(t){
      toastObserver = new MutationObserver(function(records){
        var t = el('cktoast');
        if(!t) return;
        var changed = records.some(function(r){ return r.type === 'childList' || r.type === 'characterData' || r.attributeName === 'class'; });
        if(!changed) return;
        if(sequence && t.classList.contains('on')) pendingToast = t.textContent;
        if(t.classList.contains('on') && endVisible()){
          clearTimeout(toastTimer);
          toastTimer = setTimeout(function(){
            if(endVisible() && !sequence) dismissEndToast();
          }, 2500);
        }
        syncToast();
      });
      toastObserver.observe(t, {attributes:true, attributeFilter:['class'], childList:true, characterData:true, subtree:true});
      if(end){
        new MutationObserver(syncToast).observe(end, {attributes:true, attributeFilter:['style']});
      }
      syncToast();
    }
  }

  function keySkip(ev){
    if(!sequence) return;
    if(ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Escape'){
      ev.preventDefault();
      ev.stopImmediatePropagation();
      reveal();
    }
  }

  function resetPresentation(){
    var b = document.body;
    stopTimers();
    sequence = false;
    revealCb = null;
    var skip = el('kgSkip'); if(skip) skip.remove();
    var verse = el('kgVerse'); if(verse) verse.remove();
    var end = el('end');
    if(end){
      end.inert = false;
      end.style.removeProperty('--kg-panel-opacity');
      end.style.removeProperty('--kg-panel-y');
      end.style.opacity = '';
    }
    if(document.body && document.body.classList.contains('kg-win')){
      var t = el('cktoast');
      if(t) t.classList.remove('on');
    }
    pendingToast = '';
    clearTimeout(toastTimer);
    b.classList.remove('kg-win','kg-sequence','kg-panel','kg-review','kg-passage','kg-verse-fade');
    b.style.removeProperty('--kg-board');
    if(end) syncToast();
  }

  function paint(t, rm, swinging){
    var dl = el('kgDL'), dr = el('kgDR'), dark = el('kgDark'), light = el('kgLight');
    var e = ease(t);
    // From the first swing frame, remove the dark doorway fill so the painted passage shows.
    // Phone side covers stay until the doors finish, because they hide the painted open leaves.
    if(rm || swinging) document.body.classList.add('kg-passage');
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
      var lt = clamp(t / 0.95);
      if(light){
        light.style.opacity = String(lt);
        light.style.transform = 'scale(' + (0.92 + 0.08 * lt) + ')';
      }
    }
  }

  function reveal(){
    if(!sequence) return;
    var b = document.body;
    stopTimers();
    sequence = false;
    var rm = reduced();
    setBoard(0);
    finishOpen();
    var skip = el('kgSkip'); if(skip) skip.remove();
    var end = el('end');
    b.classList.remove('kg-sequence');
    b.classList.add('kg-panel');
    // Keep the save notification hidden until the verse has completely faded.
    if(el('kgVerse')) b.classList.add('kg-verse-fade');
    if(end){
      end.inert = false;
      end.style.setProperty('--kg-panel-opacity','0');
      end.style.setProperty('--kg-panel-y', rm ? '0px' : '32px');
      end.style.opacity = '0';
    }
    var cb = revealCb; revealCb = null;
    if(cb) cb();

    if(pendingToast){
      var t = el('cktoast');
      if(t){
        t.textContent = pendingToast;
        t.classList.add('on');
      }
      pendingToast = '';
    }
    syncToast();
    if(el('cktoast') && el('cktoast').classList.contains('on')){
      clearTimeout(toastTimer);
      toastTimer = setTimeout(dismissEndToast, 2500);
    }

    var again = el('again');
    if(again) again.focus({preventScroll:true});
    var start = performance.now();
    var dur = rm ? 200 : PANEL_MS;
    var finished = false;
    function done(){
      if(finished) return;
      finished = true;
      if(panelRaf) cancelAnimationFrame(panelRaf);
      panelRaf = 0;
      if(end){
        end.style.opacity = '';
        end.style.setProperty('--kg-panel-opacity','1');
        end.style.setProperty('--kg-panel-y','0px');
      }
      var v = el('kgVerse'); if(v) v.remove();
      b.classList.remove('kg-verse-fade');
      syncToast();
      var toast = el('cktoast');
      if(toast && toast.classList.contains('on')){
        clearTimeout(toastTimer);
        toastTimer = setTimeout(dismissEndToast, 2500);
      }
    }
    function frame(now){
      var p = clamp((now - start) / dur);
      var e = 1 - Math.pow(1-p,3);
      if(end){
        end.style.opacity = String(e);
        end.style.setProperty('--kg-panel-opacity', String(e));
        end.style.setProperty('--kg-panel-y', rm ? '0px' : ((1-e)*32) + 'px');
      }
      var v = el('kgVerse'); if(v) v.style.opacity = String(1-e);
      if(p < 1) panelRaf = requestAnimationFrame(frame);
      else done();
    }
    panelRaf = requestAnimationFrame(frame);
    later(done, dur + 150);
  }

  function closeGate(){
    var b = document.body;
    if(!b) return;
    resetPresentation();
    b.classList.remove('kg-opening','kg-open','kg-reduced');
    clearInline();
    var dl = el('kgDL'), dr = el('kgDR');
    if(dl) dl.style.transform = 'scaleX(1)';
    if(dr) dr.style.transform = 'scaleX(1)';
    state = 'closed';
    syncToast();
  }

  function onEnd(perfect, cb){
    if(!perfect){ closeGate(); return; }
    var b = document.body;
    if(!b) return;
    closeGate();
    var rm = reduced();
    revealCb = typeof cb === 'function' ? cb : null;
    sequence = true;
    if(rm) b.classList.add('kg-reduced');
    b.classList.add('kg-win','kg-sequence','kg-opening');
    setBoard(1);
    state = 'fading';

    var end = el('end');
    if(end){
      if(document.activeElement && end.contains(document.activeElement)) document.activeElement.blur();
      end.inert = true;
    }
    var skip = makeOverlay('kgSkip');
    skip.setAttribute('aria-label','Skip to your result');
    skip.setAttribute('role','button');
    skip.tabIndex = 0;
    skip.addEventListener('click', function(ev){
      ev.preventDefault();
      ev.stopPropagation();
      reveal();
    });
    var verse = makeOverlay('kgVerse');
    verse.textContent = '';
    ['Lift up your heads, you gates …','that the King of glory may come in.'].forEach(function(text){
      var line = document.createElement('span');
      line.className = 'kg-verse-line';
      line.textContent = text;
      verse.appendChild(line);
    });
    var ref = document.createElement('span');
    ref.className = 'kg-verse-ref';
    ref.textContent = 'Psalm 24:7 (NIV)';
    verse.appendChild(ref);
    verse.setAttribute('aria-live','polite');
    verse.style.opacity = '0';
    observeToasts();

    var t0 = performance.now();
    var fade = rm ? 0 : FADE_BOARD_MS;
    var dur = rm ? FADE_MS : SWING_MS;
    var hold = rm ? 350 : HOLD_MS;
    var opened = false;
    function frame(now){
      if(!sequence) return;
      var elapsed = Math.max(0, now - t0);
      if(rm){
        var p = clamp(elapsed / dur);
        setBoard(1-ease(p));
        paint(p,true);
        verse.style.opacity = String(ease(p));
      } else if(elapsed < fade){
        setBoard(1-ease(elapsed/fade));
        paint(0,false);
      } else {
        setBoard(0);
        var q = clamp((elapsed-fade)/dur);
        if(!opened) paint(q,false,true);
        verse.style.opacity = String(clamp((q-.55)/.40));
      }
      if(elapsed >= fade + dur){
        if(!opened){
          finishOpen();
          opened = true;
          state = 'holding';
        }
      } else if(!rm && elapsed >= fade){
        state = 'opening';
      } else if(rm){
        state = 'opening';
      }
      if(elapsed >= fade + dur + hold){
        raf = 0;
        reveal();
      } else {
        raf = requestAnimationFrame(frame);
      }
    }
    raf = requestAnimationFrame(frame);
    later(function(){ if(sequence) reveal(); }, fade + dur + hold + 500);
  }

  function review(){
    if(!document.body.classList.contains('kg-win')) return;
    stopTimers();
    var v = el('kgVerse'); if(v) v.remove();
    document.body.classList.remove('kg-verse-fade');
    document.body.classList.add('kg-review');
    var end = el('end');
    if(end) end.style.opacity = '';
    syncToast();
  }

  function init(){
    ensure();
    observeToasts();
  }
  if(document.body) init(); else document.addEventListener('DOMContentLoaded', init);
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(observeToasts,0); });
  addEventListener('load', observeToasts);
  addEventListener('resize', function(){layout();syncToast();});
  addEventListener('orientationchange', layout);
  addEventListener('keydown', keySkip, true);
})();
