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

  function makeJarTints(periods){
    if(document.getElementById('shJarFilters')) return;
    var ns='http://www.w3.org/2000/svg';
    var epic=document.body.classList.contains('scroll-house-epic');
    var svg=document.createElementNS(ns,'svg');
    svg.id='shJarFilters';
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    var base=epic?0.42:0.36;
    var slope=0.45;
    var gain=epic?1.58:1.56;
    function node(parent,tag,attrs){
      var el=document.createElementNS(ns,tag);
      Object.keys(attrs).forEach(function(k){el.setAttribute(k,attrs[k]);});
      parent.appendChild(el);
      return el;
    }
    var defs=node(svg,'defs',{});
    periods.forEach(function(p){
      var f=node(defs,'filter',{id:'sh-tint-'+p.id,'color-interpolation-filters':'sRGB'});
      node(f,'feColorMatrix',{'in':'SourceGraphic',type:'matrix',values:'.3 .55 .15 0 0 .3 .55 .15 0 0 .3 .55 .15 0 0 0 0 0 0 1'});
      var t=node(f,'feComponentTransfer',{result:'shade'});
      ['feFuncR','feFuncG','feFuncB'].forEach(function(tag){
        node(t,tag,{type:'linear',slope:String(slope),intercept:String(base)});
      });
      node(f,'feFlood',{'flood-color':p.hex,'flood-opacity':'1',result:'period'});
      node(f,'feComposite',{'in':'period',in2:'shade',operator:'arithmetic',k1:String(gain),k2:'0',k3:'0',k4:'0',result:'coloured'});
      node(f,'feComposite',{'in':'coloured',in2:'SourceGraphic',operator:'in'});
    });
    document.body.appendChild(svg);
    placeJars();
    document.querySelectorAll('#pads .pad').forEach(function(b){
      var tint=b.querySelector('.jar-tint .jar-art');
      if(tint) tint.style.filter='url("#sh-tint-'+b.dataset.p+'")';
    });
  }

  /* Inclusive body bounds from jar-buttons.json. The .pad is aligned to this body. */
  function jarBodyRect(b){
    var epic=document.body.classList.contains('scroll-house-epic');
    var art=b.querySelector(':scope > .jar-art');
    var r=art.getBoundingClientRect();
    var box=epic?[276,59,614,1025]:[96,59,434,1025];
    var sw=epic?811:531, sh=epic?1289:1109;
    return {
      left:r.left+box[0]/sw*r.width,
      right:r.left+(box[2]+1)/sw*r.width,
      top:r.top+box[1]/sh*r.height,
      bottom:r.top+(box[3]+1)/sh*r.height
    };
  }
  function jarAtPoint(x,y,dragging){
    var pads=document.querySelectorAll('#pads .pad');
    for(var i=0;i<pads.length;i++){
      var r=jarBodyRect(pads[i]);
      if(x>=r.left && x<=r.right && (dragging || (y>=r.top && y<=r.bottom))){
        return +pads[i].dataset.p;
      }
    }
    return null;
  }

  /* Stand each jar body on the room's ledge; the full sprite shadow remains below it. */
  function placeJars(){
    var dock=document.getElementById('dock');
    if(!dock) return;
    var epic=document.body.classList.contains('scroll-house-epic');
    var phone=(window.innerWidth||390)<700;
    var spec=phone?WINDOW_RECTS.phone:WINDOW_RECTS.desktop;
    var room=document.getElementById('shRoom');
    var rr=room.getBoundingClientRect();
    var scale=Math.max(rr.width/spec.rw,rr.height/spec.rh);
    var base=phone?(epic?1594:1592):(epic?1488:1486);
    var ledge=rr.bottom-(spec.rh-base)*scale;
    var dr=dock.getBoundingClientRect();
    var pad=dock.querySelector('.pad');
    var minShadow=pad?(pad.offsetWidth*(epic?(phone?263:190):83)/339+2):0;
    var padding=Math.max(dr.bottom-ledge,minShadow);
    var value=padding.toFixed(2)+'px';
    if(dock.style.paddingBottom!==value) dock.style.paddingBottom=value;
  }

  window.ScrollHouseTheme = {
    jarAtPoint: jarAtPoint,
    placeJars: placeJars,
    makeJarTints: makeJarTints,
    land: 'The Scroll House',
    flashJar: flashJar,
    placeRain: placeRain
  };

  function fitJarNames(){
    document.querySelectorAll('#pads .pad').forEach(function(b){
      var width=b.offsetWidth;
      if(!width) return;
      var available=width-(window.innerWidth<700?5:8);
      b.querySelectorAll('.jar-name > span').forEach(function(el){
        el.style.transform='';
        var range=document.createRange();
        range.selectNodeContents(el);
        var w=range.getBoundingClientRect().width;
        if(w>available) el.style.transform='scaleX('+(available/w).toFixed(3)+')';
      });
    });
  }

  function init(){
    placeJars();
    fitJarNames();
    placeRain();
    preloadJarStates();
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('resize', function(){placeRain();placeJars();fitJarNames();},true);
  if(document.fonts){
    document.fonts.ready.then(fitJarNames);
    document.fonts.addEventListener('loadingdone',fitJarNames);
  }
})();
