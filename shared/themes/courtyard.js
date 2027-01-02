/* The Archivist's Courtyard: shared family theme data for Timeline Sort and Timeline Rush.
   Palette, fonts, frame and sound cues. Audio files are Timeline Sort's existing Courtyard loops. */
(function(){
  'use strict';
  window.CourtyardTheme = {
    land: "The Archivist's Courtyard",
    palette: { leather1:'#260D0C', leather2:'#3E1514', gold:'#EDB344', gold2:'#F6D58A', ivory:'#F7EEDC', brass:'#C9A463', panel:'#1E0A09' },
    fonts: { display:"'Cinzel',serif", body:"'EB Garamond',Georgia,serif" },
    frame: { panel:'panel-frame.webp', button:'btn-gold.webp', seal:'seal-brass.webp', size:[720,1040] },
    sound: {
      sortDir: 'audio/',
      /* Rush preview lives in /timeline-rush-next/ and plays the same Courtyard loops from Sort's folder */
      rushDir: '../tap-in-order/audio/',
      free: 'courtyard-free', timed: 'courtyard-timed',
      /* Sort's own levels, kept here for reference; Sort's code is unchanged apart from the folder above */
      sortLevel: { free:0.28, timed:0.34 },
      /* Rush: same land, bigger music. Timed and Time Trial play a fuller variant of the timed loop
         (the loop plus a quiet low octave of itself, made in the browser). Free Play stays on the calm loop. */
      rushLevel: { free:0.28, timed:0.40, trial:0.40 },
      rushFuller: { lowOctaveGain: 0.42, lowpassHz: 900 }
    }
  };
})();
