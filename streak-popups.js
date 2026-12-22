/* Chronicles of the Kingdom: escalating streak pop-ups (Luke t1073u / t1074u, 21 Dec 2026).
   Every 5 cards into a streak a short cheer pops up, getting bigger and brighter each time; the last 7 cards of a
   perfect 52-card run (46-52) each get an over-the-top celebration. Purely visual: pointer-events none, nothing waits for it.
   Games call: window.cotkStreakPopup && window.cotkStreakPopup(streak) right after streak++ on a correct card.
   Respects the shared Sounds mute (ckEnduranceMute) and the shared "Streak pop-ups" setting (ckConquestStreakPops). */
(function(){
if(window.cotkStreakPopup)return;
var WORDS={5:'Nice start!',10:'Warming up!',15:'On fire!',20:'Unstoppable!',25:'Brilliant!',30:'Masterful!',35:'Sensational!',40:'Phenomenal!',45:'Legendary!',
 46:'Pure gold!',47:'Unreal!',48:'Untouchable!',49:'Incredible!',50:'Monumental!',51:'One left!',52:'FLAWLESS!'};
var HYPE=['Unbelievable!','Legendary!','Incredible!','Phenomenal!'];
function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
function wordFor(n){
 if(WORDS[n])return WORDS[n];
 if(n>52&&n%5===0)return HYPE[((n/5)%HYPE.length+HYPE.length)%HYPE.length];
 return null}
function tierFor(n){ /* 1 small pill, 2 gold display, 3 dramatic burst, 4 over the top, 5 flawless */
 if(n===52)return 5;
 if(n>=46&&n<=51)return 4;
 if(n>52)return 4;
 if(n>=35)return 3;
 if(n>=20)return 2;
 return 1}
var CSS=[
'#cotkSP{position:fixed;inset:0;z-index:2147482999;pointer-events:none;overflow:hidden}',
'#cotkSP *{pointer-events:none;box-sizing:border-box}',
'#cotkSP .w{position:absolute;left:50%;top:31%;transform:translate(-50%,-50%);white-space:nowrap;font-family:\'Fredoka\',\'Arial Rounded MT Bold\',Arial,sans-serif;font-weight:700;line-height:1.02;letter-spacing:.5px;text-align:center;color:#fff;-webkit-text-stroke:max(5px,.09em) #28140E;paint-order:stroke fill;text-shadow:0 .06em .06em rgba(40,20,14,.55);will-change:transform,opacity}',
'#cotkSP .t1{font-size:clamp(26px,7.4vw,40px);animation:cotkSP1 1.1s ease-out both}',
'#cotkSP .t2{font-size:clamp(34px,10vw,58px);animation:cotkSP2 1.3s ease-out both}',
'#cotkSP .t3{font-size:clamp(44px,13vw,80px);filter:drop-shadow(0 0 10px rgba(255,255,255,.45));animation:cotkSP3 1.5s cubic-bezier(.2,1.4,.4,1) both}',
'#cotkSP .t4,#cotkSP .t5{font-size:clamp(52px,16vw,104px);filter:drop-shadow(0 0 14px rgba(255,236,180,.75));animation:cotkSP4 1.7s cubic-bezier(.2,1.5,.4,1) both}',
'#cotkSP .t5{font-size:clamp(46px,17.5vw,124px);letter-spacing:.04em;color:#FFFDF6;filter:drop-shadow(0 0 18px rgba(255,226,140,.95));animation:cotkSP5 2.4s cubic-bezier(.2,1.5,.4,1) both}',
'#cotkSP .ring{position:absolute;left:50%;top:31%;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:4px solid rgba(255,210,90,.9);animation:cotkSPring .9s ease-out both}',
'#cotkSP .ring.r2{animation-delay:.18s;border-color:rgba(255,140,40,.8)}',
'#cotkSP .rays{position:absolute;left:50%;top:31%;width:140vmax;height:140vmax;margin:-70vmax 0 0 -70vmax;background:repeating-conic-gradient(from 0deg,rgba(255,215,100,.28) 0deg 7deg,transparent 7deg 18deg);-webkit-mask-image:radial-gradient(circle,rgba(0,0,0,1) 0,#000 .0,transparent 42%);mask-image:radial-gradient(circle,#000 0,transparent 42%);animation:cotkSPrays 1.8s ease-out both}',
'#cotkSP .halo{position:absolute;left:50%;top:31%;width:70vmin;height:70vmin;margin:-35vmin 0 0 -35vmin;border-radius:50%;background:radial-gradient(circle,rgba(255,215,90,.55) 0,rgba(255,170,40,.22) 40%,transparent 70%);animation:cotkSPhalo 1.2s ease-in-out infinite alternate}',
'#cotkSP .edge{position:absolute;inset:0;box-shadow:inset 0 0 60px 14px rgba(255,190,60,.75);animation:cotkSPedge 1.6s ease-out both}',
'#cotkSP i{position:absolute;display:block;left:50%;top:31%;border-radius:2px;will-change:transform,opacity}',
'#cotkSP i.sp{width:10px;height:10px;background:#FFE89A;clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);animation:cotkSPfly var(--d) ease-out var(--dl) both}',
'#cotkSP i.cf{width:8px;height:13px;animation:cotkSPconf var(--d) cubic-bezier(.15,.7,.4,1) var(--dl) both}',
'#cotkSP i.fall{top:-20px;width:9px;height:14px;animation:cotkSPfall var(--d) linear var(--dl) both}',
'@keyframes cotkSP1{0%{opacity:0;transform:translate(-50%,-50%) scale(.5)}18%{opacity:1;transform:translate(-50%,-62%) scale(1.12)}32%{transform:translate(-50%,-56%) scale(1)}70%{opacity:1;transform:translate(-50%,-70%) scale(1)}100%{opacity:0;transform:translate(-50%,-110%) scale(.96)}}',
'@keyframes cotkSP2{0%{opacity:0;transform:translate(-50%,-50%) scale(.4) rotate(-4deg)}20%{opacity:1;transform:translate(-50%,-55%) scale(1.18) rotate(2deg)}34%{transform:translate(-50%,-52%) scale(1) rotate(0)}72%{opacity:1;transform:translate(-50%,-60%) scale(1.02)}100%{opacity:0;transform:translate(-50%,-95%) scale(1)}}',
'@keyframes cotkSP3{0%{opacity:0;transform:translate(-50%,-50%) scale(.2)}22%{opacity:1;transform:translate(-50%,-50%) scale(1.25)}36%{transform:translate(-50%,-50%) scale(.96)}48%{transform:translate(-50%,-50%) scale(1.04)}75%{opacity:1;transform:translate(-50%,-54%) scale(1)}100%{opacity:0;transform:translate(-50%,-80%) scale(1.05)}}',
'@keyframes cotkSP4{0%{opacity:0;transform:translate(-50%,-50%) scale(.15) rotate(-6deg)}20%{opacity:1;transform:translate(-50%,-50%) scale(1.3) rotate(3deg)}32%{transform:translate(-50%,-50%) scale(.94) rotate(-1deg)}44%{transform:translate(-50%,-50%) scale(1.06)}80%{opacity:1;transform:translate(-50%,-52%) scale(1)}100%{opacity:0;transform:translate(-50%,-70%) scale(1.1)}}',
'@keyframes cotkSP5{0%{opacity:0;transform:translate(-50%,-50%) scale(.1) rotate(-10deg)}16%{opacity:1;transform:translate(-50%,-50%) scale(1.12) rotate(4deg)}26%{transform:translate(-50%,-50%) scale(.92)}36%{transform:translate(-50%,-50%) scale(1.08)}85%{opacity:1;transform:translate(-50%,-50%) scale(1.02)}100%{opacity:0;transform:translate(-50%,-55%) scale(1.15)}}',
'@keyframes cotkSPshim{to{background-position:-220% 0}}',
'@keyframes cotkSPring{0%{opacity:.95;transform:scale(.3)}100%{opacity:0;transform:scale(9)}}',
'@keyframes cotkSPrays{0%{opacity:0;transform:rotate(0) scale(.4)}20%{opacity:1}100%{opacity:0;transform:rotate(40deg) scale(1.1)}}',
'@keyframes cotkSPhalo{from{opacity:.55;transform:scale(.9)}to{opacity:1;transform:scale(1.12)}}',
'@keyframes cotkSPedge{0%{opacity:0}15%{opacity:1}45%{opacity:.35}65%{opacity:.9}100%{opacity:0}}',
'@keyframes cotkSPfly{0%{opacity:1;transform:translate(-50%,-50%) scale(.4)}100%{opacity:0;transform:translate(calc(-50% + var(--tx)),calc(-50% + var(--ty))) scale(1.1) rotate(180deg)}}',
'@keyframes cotkSPconf{0%{opacity:1;transform:translate(-50%,-50%) rotate(0)}100%{opacity:0;transform:translate(calc(-50% + var(--tx)),calc(-50% + var(--ty))) rotate(var(--rot))}}',
'@keyframes cotkSPfall{0%{opacity:1;transform:translateY(0) rotate(0)}100%{opacity:.2;transform:translateY(110vh) translateX(var(--tx)) rotate(var(--rot))}}',
'html.cotkSPshake body{animation:cotkSPshake .45s ease-in-out}',
'@keyframes cotkSPshake{0%,100%{transform:translate(0,0)}20%{transform:translate(-3px,2px)}40%{transform:translate(3px,-2px)}60%{transform:translate(-2px,-1px)}80%{transform:translate(2px,1px)}}',
'@media (prefers-reduced-motion:reduce){#cotkSP .w,#cotkSP .rays,#cotkSP .ring,#cotkSP i{animation-duration:.01s!important;animation-iteration-count:1!important}html.cotkSPshake body{animation:none}}'
].join('\n');
var layer=null,timer=null,actx=null;
function ensure(){
 if(layer&&layer.isConnected)return layer;
 if(!document.getElementById('cotkSPcss')){var s=document.createElement('style');s.id='cotkSPcss';s.textContent=CSS;document.head.appendChild(s)}
 layer=document.createElement('div');layer.id='cotkSP';layer.setAttribute('aria-hidden','true');document.body.appendChild(layer);return layer}
var COLS=['#FFD24A','#FFF1B8','#E8900F','#C8412A','#FFFFFF','#F2B62C'];
function sparks(L,n,kind,spread){
 for(var i=0;i<n;i++){var p=document.createElement('i');p.className=kind;var a=Math.random()*Math.PI*2,d=spread*(.45+Math.random()*.55);
  p.style.background=kind==='sp'?'#FFE89A':COLS[i%COLS.length];
  p.style.setProperty('--tx',Math.round(Math.cos(a)*d)+'px');p.style.setProperty('--ty',Math.round(Math.sin(a)*d*.8+(kind==='cf'?d*.35:0))+'px');
  p.style.setProperty('--rot',Math.round((Math.random()-.5)*720)+'deg');p.style.setProperty('--d',(.7+Math.random()*.6).toFixed(2)+'s');p.style.setProperty('--dl',(Math.random()*.12).toFixed(2)+'s');
  L.appendChild(p)}}
function shower(L,n){
 for(var i=0;i<n;i++){var p=document.createElement('i');p.className='fall';p.style.left=(Math.random()*100)+'%';p.style.background=COLS[i%COLS.length];
  p.style.setProperty('--tx',Math.round((Math.random()-.5)*120)+'px');p.style.setProperty('--rot',Math.round((Math.random()-.5)*900)+'deg');
  p.style.setProperty('--d',(1.6+Math.random()*1.2).toFixed(2)+'s');p.style.setProperty('--dl',(Math.random()*.9).toFixed(2)+'s');L.appendChild(p)}}
function add(L,cls){var e=document.createElement('div');e.className=cls;L.appendChild(e);return e}
function shake(){var h=document.documentElement;h.classList.remove('cotkSPshake');void h.offsetWidth;h.classList.add('cotkSPshake');setTimeout(function(){h.classList.remove('cotkSPshake')},500)}
/* streak sounds (Luke t1075u "Don't forget sound effects for them", t1076u "No fanfare"): clean, snappy arcade/puzzle chimes and sparkles,
   escalating by tier. Silent when the game's Sounds are muted (ckEnduranceMute / ckConquestMuteAll) or the sound volume is 0. */
function vol(){var v=ls('ckConquestVolume');if(v==null||v==='')return 1;v=+v;return isFinite(v)?Math.max(0,Math.min(100,v))/100:1}
function quiet(){return ls('ckEnduranceMute')==='1'||ls('ckConquestMuteAll')==='1'||vol()<=0}
function ctx(){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;actx=actx||new C();if(actx.state!=='running'){try{actx.resume()}catch(e){}}return actx}
/* mobile: make sure a context exists and is running after the player's first tap */
['pointerdown','touchend','keydown'].forEach(function(ev){window.addEventListener(ev,function(){try{if(!quiet())ctx()}catch(e){}},{passive:true,capture:true})});
function note(c,f,t,dur,type,v,to){var o=c.createOscillator(),g=c.createGain(),V=v*vol();o.type=type||'sine';o.frequency.setValueAtTime(f,t);
 if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur*.6);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(0.0002,V),t+.008);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.03)}
function bell(c,f,t,dur,v){note(c,f,t,dur,'sine',v);note(c,f*2.01,t,dur*.45,'sine',v*.28)}   /* clean bell-like chime: sine + soft octave */
function sparkle(c,t,base,count,step,v){for(var i=0;i<count;i++)note(c,base*Math.pow(2,i*step/12),t+i*.035,.16,'sine',v)}
function playSound(tier,n){
 var played=false;
 if(!quiet()){try{var c=ctx();if(c){var t=c.currentTime+.01;played=true;
  if(tier===1){ /* crisp bright double-chime / pop */
   note(c,700,t,.06,'triangle',.10,1400);bell(c,1568,t+.01,.18,.13);bell(c,2093,t+.09,.26,.14);
  }else if(tier===2){ /* punchy ascending 3-note chime + subtle sparkle ping */
   bell(c,1319,t,.18,.14);bell(c,1661,t+.08,.2,.14);bell(c,2093,t+.16,.34,.15);note(c,4186,t+.26,.18,'sine',.05);
  }else if(tier===3){ /* energetic higher 4-note rising arpeggio + crisp shimmer */
   bell(c,1568,t,.16,.14);bell(c,1976,t+.07,.16,.14);bell(c,2349,t+.14,.16,.14);bell(c,3136,t+.21,.4,.15);sparkle(c,t+.3,3136,4,2,.04);
  }else if(tier===4){ /* electric rising pitch-stepped chime bursts, higher each card 46..51 */
   var mul=1; /* 22 Dec 2026 (Luke t1144u): steady pitch, no rising pitch on streaks */
   for(var b=0;b<3;b++){var tb=t+b*.11;bell(c,1047*mul*Math.pow(2,b*3/12),tb,.16,.13);bell(c,1319*mul*Math.pow(2,b*3/12),tb+.045,.18,.11)}
   sparkle(c,t+.34,2637*mul,3+k,2,.035+k*.004);
  }else{ /* 52: bright euphoric rapid ascending sparkle cascade + warm resonant high chime */
   sparkle(c,t,1047,16,2,.07);
   bell(c,2093,t+.58,.9,.13);bell(c,2637,t+.58,1.0,.10);bell(c,3136,t+.62,.9,.08);note(c,1047,t+.58,.9,'sine',.06);
   sparkle(c,t+.7,4186,6,2,.03);
  }
 }}catch(e){played=false}}
 window.__cotkSPSound=window.__cotkSPSound||[];window.__cotkSPSound.push({streak:n,tier:tier,played:played,muted:quiet()});
 return played}
var HOLD={1:1100,2:1300,3:1500,4:1700,5:2500};
function show(n,force){
 n=+n||0;var word=wordFor(n);if(!word)return false;
 if(!force&&ls('ckConquestStreakPops')==='0')return false;
 if(!document.body)return false;
 var L=ensure(),tier=tierFor(n);
 clearTimeout(timer);L.innerHTML='';L.dataset.streak=n;L.dataset.tier=tier;
 if(tier>=4){add(L,'rays');add(L,'halo');add(L,'edge')}
 if(tier>=3){add(L,'ring');if(tier>=4)add(L,'ring r2')}
 if(tier===2)sparks(L,8,'sp',90);
 if(tier===3){sparks(L,10,'sp',130);sparks(L,14,'cf',150)}
 if(tier===4){sparks(L,14,'sp',170);sparks(L,30+(n-46)*4,'cf',210)}
 if(tier===5){sparks(L,22,'sp',230);sparks(L,60,'cf',280);shower(L,70);shower(L,50)}
 var w=document.createElement('div');w.className='w t'+tier;w.textContent=word;L.appendChild(w);
 if(tier>=4)shake();
 playSound(tier,n);
 window.__cotkSP=window.__cotkSP||[];window.__cotkSP.push({streak:n,word:word,tier:tier});
 timer=setTimeout(function(){if(layer)layer.innerHTML=''},HOLD[tier]+300);
 return true}
window.cotkStreakPopup=function(n){try{return show(n)}catch(e){return false}};
window.cotkStreakPopupWord=wordFor;
})();
