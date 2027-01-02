/* The Temple Repairs: shared theme helper for Discovery (preview /discovery-next/).
   Adds the land and lighting layers if the page did not include them, and records the land name.
   No game logic, scoring, saved progress, sign-in or leaderboard code is touched here. */
(function(){
  'use strict';
  window.TempleRepairsTheme = {
    land: 'The Temple Repairs',
    game: 'discovery',
    fonts: { display: "'Cinzel',serif", body: "'EB Garamond',Georgia,serif" },
    art: {
      phone: '../discovery-next/art/temple-repairs-phone.png?v=2',
      desktop: '../discovery-next/art/temple-repairs-desktop.png',
      lightingPhone: '../discovery-next/art/lighting-phone.png',
      lightingDesktop: '../discovery-next/art/lighting-desktop.png'
    }
  };
  function ensure(){
    var b = document.body;
    if(!b || !b.classList.contains('temple-repairs')) return;
    ['trRoom','trLight'].forEach(function(id){
      if(document.getElementById(id)) return;
      var d = document.createElement('div');
      d.id = id; d.setAttribute('aria-hidden','true');
      b.insertBefore(d, b.firstChild);
    });
  }
  if(document.body) ensure(); else document.addEventListener('DOMContentLoaded', ensure);
})();
