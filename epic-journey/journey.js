/* ==========================================================================
   Chronicles of the Kingdom — Standalone Epic Journey (v2: Full 52-Card Playable)
   - 52 chronological slots (1-1 through 7-8), alternating left/right on mobile & desktop
   - Unrevealed OT = Hebrew (RTL), unrevealed NT = Greek
   - Card 1 v8 reveal engine (0.325x speed, 0.57 halfway waves, card above all light)
   - All mini-games wired on same origin with shared localStorage (ckDiscoveryUnlocked)
   - Layered Discovery Journal (hidden until first ⓘ popover closes) + static-on-scroll UI
   ========================================================================== */
(function () {
  'use strict';

  const DATA = window.CK_EPIC_JOURNEY_DATA;
  if (!DATA) return;

  const UNLOCK_KEY = 'ckDiscoveryUnlocked';
  const JOURNEY_KEY = 'ckEpicJourneyState';
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

  const CARD_BY_ID = new Map(DATA.CARDS.map(c => [c.id, c]));
  const POP_BY_ID = new Map(DATA.POPOVERS.map(p => [p.id, p]));
  const REVEAL_ORDER = DATA.REVEAL_ORDER || DATA.CARDS.map(c => c.id);

  // Ezra's authentic Hebrew lines for Card 1 (1-2 Creation of Heavens and Earth)
  const CARD1_HEBREW = {
    verse: 'בראשית א',
    title: 'בריאת השמים והארץ',
    opener: 'יהוה בורא עולם טוב ויוצר את האדם לחיות ולמשול עמו.',
    p0: 'הסיפור מתחיל כאשר יהוה בורא את השמים ואת הארץ — הרקיע ממעל והאדמה מתחת. הוא יוצר יצורים רוחניים למשול בשמים מטעמו, ובורא את האדם בצלמו למשול בארץ.',
    p1: 'בלב הכל נמצא עדן, על הר האלהים במקום שבו שמים וארץ נפגשים — בית פורח שבו יהוה, משפחתו השמימית והאדם מתהלכים יחד לעד.',
    closing: 'הכל טוב, שלם ושליו — כיצד ימשול האדם בממלכה שיהוה הפקיד בידו?'
  };

  const $ = (sel, root) => (root || document).querySelector(sel);
  const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  // ---------- Active reveal engine registry (prevents rAF leaks across re-renders) ----------
  const activeEngines = new Map();
  function destroyAllEngines() {
    for (const eng of activeEngines.values()) {
      try { if (eng && eng.destroy) eng.destroy(); } catch (e) {}
    }
    activeEngines.clear();
  }

  // ---------- Persistence ----------
  function loadOwnedIds() {
    const set = new Set(DATA.STARTER_IDS || ['1-2', '4-3']);
    try {
      const raw = JSON.parse(localStorage.getItem(UNLOCK_KEY) || 'null');
      if (raw && raw.v === 1 && Array.isArray(raw.ids)) {
        for (const id of raw.ids) if (CARD_BY_ID.has(id)) set.add(id);
      }
    } catch (e) {}
    return Array.from(set);
  }

  function saveOwnedIds(ids) {
    const uniq = Array.from(new Set(ids.filter(id => CARD_BY_ID.has(id))));
    try {
      localStorage.setItem(UNLOCK_KEY, JSON.stringify({ v: 1, ids: uniq }));
    } catch (e) {}
    return uniq;
  }

  function loadJourneyState() {
    const def = {
      v: 2,
      revealedIds: [],
      journalIds: [],
      journalShown: false,
      journalTutSeen: false,
      termHandDismissed: false,
      discIntroSeen: false,
      celebratedMilestones: []
    };
    try {
      const raw = JSON.parse(localStorage.getItem(JOURNEY_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        const st = Object.assign({}, def, raw);
        st.revealedIds = (st.revealedIds || []).filter(id => CARD_BY_ID.has(id));
        st.journalIds = (st.journalIds || []).filter(id => POP_BY_ID.has(id));
        st.celebratedMilestones = Array.isArray(st.celebratedMilestones) ? st.celebratedMilestones : [];
        return st;
      }
    } catch (e) {}
    return def;
  }

  function saveJourneyState(st) {
    try { localStorage.setItem(JOURNEY_KEY, JSON.stringify(st)); } catch (e) {}
  }

  let journeyState = loadJourneyState();
  let ownedIds = loadOwnedIds();
  let activePopId = null;
  let activePopAnchor = null;

  // ---------- Typography & inline [term ⓘ] formatting ----------
  function formatSmallCaps(html) {
    // Convert "the Lᴏʀᴅ" or "the LORD" into genuine CSS small-caps
    return html
      .replace(/Lᴏʀᴅ/g, 'L<span class="lord-sc">ord</span>')
      .replace(/\bLORD\b/g, 'L<span class="lord-sc">ord</span>');
  }

  function renderRichParagraph(text, card) {
    const cardPops = (card.popoverIds || []).map(id => POP_BY_ID.get(id)).filter(Boolean);
    let out = esc(text);
    // Replace [term ⓘ] markers with interactive button + unified ⓘ circle badge
    out = out.replace(/\[([^\]]+?)\s*ⓘ\]/g, (_, rawTerm) => {
      const term = rawTerm.trim();
      const pop = cardPops.find(p => p.label.toLowerCase() === term.toLowerCase());
      if (!pop) return esc(term);
      return (
        '<button type="button" class="disc-ref" data-pop="' + esc(pop.id) + '" data-term="' + esc(pop.id) + '" aria-expanded="false" aria-controls="discPopover">' +
          formatSmallCaps(esc(term)) +
        '</button>' +
        '<span class="disc-info no-split" data-pop="' + esc(pop.id) + '" data-term="' + esc(pop.id) + '" role="button" tabindex="0" aria-label="Explain ' + esc(term) + '">&#9432;</span>'
      );
    });
    // Italic *...* inside text
    out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return formatSmallCaps(out);
  }

  function translit(text, periodNum) {
    const script = periodNum <= 5 ? 'hebrew' : 'greek';
    if (window.CKRevealEngine && window.CKRevealEngine.transliterateText) {
      return window.CKRevealEngine.transliterateText(text, script);
    }
    return text;
  }

  // ---------- Mini-Games status & brass padlock SVG ----------
  function padlockSvg() {
    return '<svg class="padlock-ico" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
      '<path d="M7 11V8a5 5 0 0 1 10 0v3" stroke="#edb344" stroke-width="2.2" stroke-linecap="round"/>' +
      '<rect x="5" y="10.5" width="14" height="10.5" rx="2.5" fill="#c98e2b" stroke="#f6dfa6" stroke-width="1.4"/>' +
      '<circle cx="12" cy="15.5" r="1.4" fill="#2b1208"/>' +
      '</svg>';
  }

  function getGameStatus(game, count) {
    const unmet = [];
    if (game.cards > 0 && count < game.cards) {
      const need = game.cards - count;
      unmet.push('Unlock ' + game.cards + ' cards (' + need + ' more to go)');
    }
    if (game.gate && game.gate.type === 'fcLevel') {
      let fcMax = 1;
      try {
        if (window.ckCollection && window.ckCollection.fallingProgress) {
          fcMax = window.ckCollection.fallingProgress().maxLevel || 1;
        }
      } catch (e) {}
      if (fcMax < game.gate.level) {
        unmet.push(game.gate.label);
      }
    }
    return {
      unlocked: unmet.length === 0,
      padlocks: unmet.length,
      reasons: unmet
    };
  }

  function renderGamesDrawer() {
    const list = $('#gamesList');
    const countEl = $('#gamesCount');
    const subEl = $('#gamesSub');
    if (!list) return;

    const count = ownedIds.length;
    const playableGames = (DATA.MINI_GAMES || []).filter(g => g.id !== 'conquest');
    let unlockedN = 0;

    list.innerHTML = '';
    for (const g of DATA.MINI_GAMES || []) {
      const st = getGameStatus(g, count);
      if (g.id !== 'conquest' && st.unlocked) unlockedN++;

      const tile = document.createElement(st.unlocked ? (g.framed ? 'button' : 'a') : 'button');
      tile.className = 'game-tile ' + (st.unlocked ? 'unlocked' : 'locked');
      if (st.unlocked && !g.framed) {
        tile.href = g.url;
      } else {
        tile.type = 'button';
      }
      tile.dataset.gameId = g.id;

      let actionHtml = '';
      if (st.unlocked) {
        actionHtml = '<span class="game-play-pill">Play</span>';
      } else {
        let locks = '';
        for (let i = 0; i < st.padlocks; i++) locks += padlockSvg();
        actionHtml = '<span class="game-padlocks" aria-label="' + st.padlocks + ' unlock requirement' + (st.padlocks > 1 ? 's' : '') + '">' + locks + '</span>';
      }

      tile.innerHTML =
        '<div class="game-tile-info">' +
          '<p class="game-tile-name">' + esc(g.title) + '</p>' +
          '<p class="game-tile-desc">' + esc(g.howTo) + '</p>' +
        '</div>' +
        '<div class="game-tile-action">' + actionHtml + '</div>';

      if (st.unlocked && g.framed) {
        tile.addEventListener('click', () => {
          closeGamesDrawer();
          openDiscoveryFrame();
        });
      } else if (!st.unlocked) {
        tile.addEventListener('click', () => {
          const tip = $('#gamesLockTip');
          if (!tip) return;
          tip.innerHTML = '<strong>How to unlock ' + esc(g.title) + ':</strong><br>' +
            st.reasons.map(r => '&bull; ' + esc(r)).join('<br>');
          tip.hidden = false;
        });
      }
      list.appendChild(tile);
    }

    if (countEl) countEl.textContent = unlockedN + '/' + playableGames.length;
    if (subEl) subEl.textContent = count + ' of 52 cards collected · ' + unlockedN + ' of ' + playableGames.length + ' mini-games open';
  }

  function openGamesDrawer() {
    closeJournalDrawer();
    renderGamesDrawer();
    const dr = $('#gamesDrawer');
    const btn = $('#gamesBtn');
    const tip = $('#gamesLockTip');
    if (tip) tip.hidden = true;
    if (dr) dr.hidden = false;
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }

  function closeGamesDrawer() {
    const dr = $('#gamesDrawer');
    const btn = $('#gamesBtn');
    if (dr) dr.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  // ---------- Build Slot Entries (Locked / Waiting with v8 Reveal / Revealed) ----------
  function buildSlotEntry(card, period, slotIdx, stateKind) {
    const sideClass = (slotIdx % 2 === 0) ? 'slot-left' : 'slot-right';
    const script = period.num <= 5 ? 'hebrew' : 'greek';
    const entry = document.createElement('div');
    entry.id = 'slot-' + card.id;
    entry.dataset.cardId = card.id;
    entry.dataset.slot = String(slotIdx + 1);
    entry.dataset.script = script;
    entry.dataset.speed = '0.325';
    entry.dataset.glowFloor = '0.57';

    // --- 1. LOCKED SLOT (not yet owned) ---
    if (stateKind === 'locked') {
      entry.className = 'entry slot-locked ' + sideClass;
      const isGodsPlan = card.id === '1-1';
      const ancientTitle = translit(card.title, period.num);
      const ancientBody = translit(card.opener, period.num);
      entry.innerHTML =
        '<div class="card-slot">' +
          '<div class="locked-card-shell" aria-hidden="true">' +
            '<span class="locked-card-sigil">&#10022;</span>' +
            '<span class="locked-card-num">' + esc(card.id) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="entry-body">' +
          '<p class="locked-slot-kicker">' + (isGodsPlan ? 'Locked Event &middot; Before Creation' : ('Locked Event &middot; ' + esc(card.id))) + '</p>' +
          '<h3 class="locked-ancient-title ' + script + '" aria-hidden="true">' + esc(ancientTitle) + '</h3>' +
          '<p class="locked-ancient-body ' + script + '" aria-hidden="true">' + esc(ancientBody) + '</p>' +
          (isGodsPlan ? '<p class="locked-gods-plan-teaser">' + esc(DATA.GODS_PLAN_TEASER) + '</p>' : '') +
        '</div>';
      return entry;
    }

    // --- 2. WAITING SLOT (owned, face-down -> Card 1 v8 Reveal Engine!) ---
    if (stateKind === 'waiting') {
      entry.className = 'entry waiting ' + sideClass;
      entry.dataset.mode = 'translit';

      const isC1 = card.id === '1-2';
      let parasHtml = '';
      card.paragraphs.forEach((p, idx) => {
        const hbAttr = isC1 && idx === 0 ? ' data-hebrew="' + esc(CARD1_HEBREW.p0) + '"' :
                       isC1 && idx === 1 ? ' data-hebrew="' + esc(CARD1_HEBREW.p1) + '"' : '';
        parasHtml += '<p class="entry-para fuse-line" data-kind="body"' + hbAttr + '>' + renderRichParagraph(p, card) + '</p>';
      });

      let closingHtml = '';
      if (card.closingBeat) {
        const hbClose = isC1 ? ' data-hebrew="' + esc(CARD1_HEBREW.closing) + '"' : '';
        closingHtml =
          '<div class="closing-rule" aria-hidden="true"></div>' +
          '<p class="closing-beat fuse-line" data-kind="body"' + hbClose + '>' + formatSmallCaps(esc(card.closingBeat)) + '</p>';
      }

      entry.innerHTML =
        '<canvas class="entry-veil" aria-hidden="true"></canvas>' +
        '<canvas class="fx" aria-hidden="true"></canvas>' +
        '<div class="card-slot">' +
          '<div class="card-frame">' +
            '<div class="edge-rays" aria-hidden="true"><canvas></canvas></div>' +
            '<div class="card-lift">' +
              '<div class="card-flip-wrap" role="button" tabindex="0" aria-label="Tap to flip ' + esc(card.title) + '">' +
                '<div class="card-flipper">' +
                  '<div class="card-face face-back"><img src="' + esc(card.back) + '" alt="Face-down card" loading="lazy"></div>' +
                  '<div class="card-face face-front"><img src="' + esc(card.front) + '" alt="' + esc(card.title) + '" loading="lazy"></div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<p class="tap-cue">Tap card to reveal</p>' +
        '</div>' +
        '<div class="entry-body">' +
          '<div class="entry-head">' +
            '<p class="entry-kicker fuse-line" data-kind="verse"' + (isC1 ? ' data-hebrew="' + esc(CARD1_HEBREW.verse) + '"' : '') + '>' +
              esc(period.name) + ' &mdash; ' + esc(card.verse) +
            '</p>' +
            '<h3 class="entry-title fuse-line" data-kind="title"' + (isC1 ? ' data-hebrew="' + esc(CARD1_HEBREW.title) + '"' : '') + '>' +
              esc(card.title) +
            '</h3>' +
          '</div>' +
          '<p class="entry-opening fuse-line" data-kind="opening"' + (isC1 ? ' data-hebrew="' + esc(CARD1_HEBREW.opener) + '"' : '') + '>' +
            formatSmallCaps(esc(card.opener)) +
          '</p>' +
          parasHtml +
          closingHtml +
        '</div>';

      entry._attachReveal = () => {
        if (window.CKRevealEngine && window.CKRevealEngine.attach) {
          const eng = window.CKRevealEngine.attach(entry, {
            onFlipStart: () => {
              markCardRevealed(card.id);
            },
            onLitDone: () => {
              entry.classList.add('revealed');
              updateHeaderAndDock();
              maybeShowTermHand();
            }
          });
          activeEngines.set(card.id, eng);
        }
      };

      // Bind inline ⓘ popovers
      bindPopoverTriggers(entry);
      return entry;
    }

    // --- 3. REVEALED SLOT (already lit) ---
    entry.className = 'entry revealed lit-done ' + sideClass;
    let parasHtml = '';
    for (const p of card.paragraphs) {
      parasHtml += '<p class="entry-para">' + renderRichParagraph(p, card) + '</p>';
    }
    let closingHtml = '';
    if (card.closingBeat) {
      closingHtml =
        '<div class="closing-rule" aria-hidden="true"></div>' +
        '<p class="closing-beat">' + formatSmallCaps(esc(card.closingBeat)) + '</p>';
    }

    entry.innerHTML =
      '<div class="card-slot">' +
        '<div class="card-frame">' +
          '<div class="card-flip-wrap" role="button" tabindex="0" aria-label="Enlarge ' + esc(card.title) + '">' +
            '<div class="card-flipper front">' +
              '<div class="card-face face-front"><img src="' + esc(card.front) + '" alt="' + esc(card.title) + '" loading="lazy"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="entry-body">' +
        '<div class="entry-head">' +
          '<p class="entry-kicker">' + esc(period.name) + ' &mdash; ' + esc(card.verse) + '</p>' +
          '<h3 class="entry-title">' + esc(card.title) + '</h3>' +
        '</div>' +
        '<p class="entry-opening">' + formatSmallCaps(esc(card.opener)) + '</p>' +
        parasHtml +
        closingHtml +
      '</div>';

    const flipWrap = $('.card-flip-wrap', entry);
    if (flipWrap) {
      const zoom = () => openZoom(card.front, card.title + ' — ' + card.verse);
      flipWrap.addEventListener('click', zoom);
      flipWrap.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zoom(); }
      });
    }
    bindPopoverTriggers(entry);
    return entry;
  }

  function markCardRevealed(cardId) {
    if (!journeyState.revealedIds.includes(cardId)) {
      journeyState.revealedIds.push(cardId);
      saveJourneyState(journeyState);
    }
    updateHeaderAndDock();
  }

  // ---------- Render Full 52-Slot Chronological Scroll ----------
  function renderScroll() {
    destroyAllEngines();
    ownedIds = loadOwnedIds();
    const ownedSet = new Set(ownedIds);
    const revealedSet = new Set(journeyState.revealedIds);

    const wrap = $('#stretches');
    wrap.innerHTML = '';

    let globalSlotIdx = 0;

    // Show inline milestone unlock banner at top of scroll if any mini-games are newly unlocked
    const unlockedMilestones = (DATA.GAME_MILESTONES || []).filter(m => ownedIds.length >= m.cards);
    if (unlockedMilestones.length > 0) {
      const latest = unlockedMilestones[unlockedMilestones.length - 1];
      const banner = document.createElement('div');
      banner.className = 'milestone-callout';
      banner.innerHTML =
        '<div class="milestone-callout-text">' +
          '<p class="milestone-callout-kicker">&#10022; Mini-Game Unlocked (' + latest.cards + ' cards)</p>' +
          '<p class="milestone-callout-title"><strong>' + esc(latest.title) + '</strong> is open to play with your collection.</p>' +
        '</div>' +
        '<a class="milestone-callout-cta" href="' + esc(latest.url) + '">Play</a>';
      wrap.appendChild(banner);
    }

    for (const period of DATA.PERIODS) {
      const periodCards = DATA.CARDS.filter(c => c.period === period.num);
      const revealedInPeriod = periodCards.filter(c => revealedSet.has(c.id));
      const isLit = revealedInPeriod.length > 0;

      const sec = document.createElement('section');
      sec.className = 'stretch' + (isLit ? ' lit' : '');
      sec.dataset.period = String(period.num);

      const node = document.createElement('div');
      node.className = 'stretch-node';
      node.setAttribute('aria-hidden', 'true');
      sec.appendChild(node);

      const head = document.createElement('div');
      head.className = 'stretch-head';
      const title = document.createElement('h2');
      title.className = 'stretch-title';
      title.textContent = ROMAN[period.num] + '. ' + period.name;
      head.appendChild(title);

      const cnt = document.createElement('span');
      cnt.className = 'stretch-count';
      cnt.textContent = revealedInPeriod.length + ' of ' + periodCards.length + ' events';
      head.appendChild(cnt);
      sec.appendChild(head);

      const list = document.createElement('div');
      list.className = 'stretch-cards';

      for (const card of periodCards) {
        const stateKind = revealedSet.has(card.id)
          ? 'revealed'
          : (ownedSet.has(card.id) ? 'waiting' : 'locked');
        const slotEl = buildSlotEntry(card, period, globalSlotIdx, stateKind);
        list.appendChild(slotEl);
        globalSlotIdx++;
      }

      sec.appendChild(list);
      wrap.appendChild(sec);
    }
    wrap.querySelectorAll('.entry.waiting').forEach(el => {
      if (typeof el._attachReveal === 'function') el._attachReveal();
    });

    updateHeaderAndDock();
    updateJournalUI();
    renderGamesDrawer();
    maybeShowTermHand();
  }

  // ---------- Header, Preview Bar & Continue Dock ----------
  function nextUnownedCardId() {
    const ownedSet = new Set(ownedIds);
    return REVEAL_ORDER.find(id => !ownedSet.has(id)) || null;
  }

  function firstWaitingCardId() {
    const revealedSet = new Set(journeyState.revealedIds);
    return REVEAL_ORDER.find(id => ownedIds.includes(id) && !revealedSet.has(id)) ||
           ownedIds.find(id => !revealedSet.has(id)) || null;
  }

  function updateHeaderAndDock() {
    const revN = journeyState.revealedIds.length;
    const ownN = ownedIds.length;

    const pill = $('#collectionPill');
    if (pill) pill.textContent = ownN + ' / 52';

    const sum = $('#previewSummary');
    if (sum) sum.textContent = 'Preview · ' + ownN + ' / 52';

    const nextBtn = $('#previewNextBtn');
    const waitingId = firstWaitingCardId();
    const nextId = nextUnownedCardId();
    if (nextBtn) {
      if (waitingId) {
        const c = CARD_BY_ID.get(waitingId);
        nextBtn.textContent = 'Flip waiting (#' + (c ? c.revealNum : '') + ')';
      } else if (nextId) {
        const c = CARD_BY_ID.get(nextId);
        nextBtn.textContent = 'Unlock next (#' + (c ? c.revealNum : '') + ')';
      } else {
        nextBtn.textContent = 'All 52 unlocked';
      }
    }

    const hint = $('#dockHint');
    const btn = $('#continueBtn');
    if (hint && btn) {
      if (waitingId) {
        const c = CARD_BY_ID.get(waitingId);
        hint.textContent = 'A new card is waiting on the scroll — tap it to reveal the story.';
        btn.textContent = 'Go to ' + (c ? c.title : 'waiting card');
      } else if (nextId) {
        hint.textContent = ownN + ' of 52 cards collected. Play Discovery to unlock your next event.';
        btn.textContent = 'Play Discovery';
      } else {
        hint.textContent = 'All 52 events unlocked! Try Conquest or any mini-game.';
        btn.textContent = 'Open Mini-Games';
      }
    }
    renderGamesDrawer();
  }

  // ---------- Discovery Popovers & Layered Journal (static-on-scroll) ----------
  function bindPopoverTriggers() { /* handled via delegated listener on #stretches */ }

  function openPopover(popId, anchorEl) {
    const pop = POP_BY_ID.get(popId);
    if (!pop) return;

    // Save into Journal immediately (deduped); Journal button itself appears only AFTER first popover closes!
    if (!journeyState.journalIds.includes(popId)) {
      journeyState.journalIds.push(popId);
      saveJourneyState(journeyState);
    }
    if (!journeyState.termHandDismissed) {
      journeyState.termHandDismissed = true;
      saveJourneyState(journeyState);
      const th = $('#termTutHand');
      if (th) th.hidden = true;
    }

    activePopId = popId;
    activePopAnchor = anchorEl;

    const box = $('#discPopover');
    const threadEl = $('#discPopThread');
    const titleEl = $('#discPopTitle');
    const bodyEl = $('#discPopBody');
    if (!box) return;

    if (threadEl) {
      threadEl.textContent = pop.threadName
        ? (pop.threadName + (pop.layer && pop.totalLayers ? ' · Layer ' + pop.layer + ' of ' + pop.totalLayers : ''))
        : 'Discovery Note';
    }
    if (titleEl) titleEl.innerHTML = formatSmallCaps(esc(pop.label));

    let html = '<p class="disc-pop-text">' + formatSmallCaps(esc(pop.body)) + '</p>';
    if (pop.quotes && pop.quotes.length) {
      html += '<hr class="disc-pop-rule">';
      for (const q of pop.quotes) {
        html += '<p class="disc-pop-quote"><em>' + formatSmallCaps(esc(q.text)) + '</em> &mdash; <strong>' + esc(q.ref) + '</strong></p>';
      }
    }
    if (bodyEl) bodyEl.innerHTML = html;

    // Position static-on-scroll (position:absolute inside #scrollSheet)
    const sheet = $('#scrollSheet');
    const sr = sheet.getBoundingClientRect();
    const ar = anchorEl.getBoundingClientRect();
    box.hidden = false;
    const top = Math.max(12, ar.bottom - sr.top + 8);
    const maxLeft = Math.max(12, sr.width - box.offsetWidth - 12);
    const left = Math.min(maxLeft, Math.max(12, ar.left - sr.left - 24));
    box.style.top = top + 'px';
    box.style.left = left + 'px';
  }

  function closePopover() {
    const box = $('#discPopover');
    if (!box || box.hidden) return;
    box.hidden = true;
    activePopId = null;
    activePopAnchor = null;

    // Reveal Journal button on first popover close + show one-time static-on-scroll tutorial
    if (!journeyState.journalShown && journeyState.journalIds.length > 0) {
      journeyState.journalShown = true;
      saveJourneyState(journeyState);
      updateJournalUI();
      if (!journeyState.journalTutSeen) {
        showJournalTutorial();
      }
    } else {
      updateJournalUI();
    }
  }

  function updateJournalUI() {
    const btn = $('#journalBtn');
    const cnt = $('#journalCount');
    if (!btn) return;
    if (journeyState.journalShown && journeyState.journalIds.length > 0) {
      btn.hidden = false;
      if (cnt) cnt.textContent = '(' + journeyState.journalIds.length + ')';
    } else {
      btn.hidden = true;
    }
  }

  function renderJournalDrawer() {
    const list = $('#journalList');
    if (!list) return;
    const saved = journeyState.journalIds.map(id => POP_BY_ID.get(id)).filter(Boolean);
    if (!saved.length) {
      list.innerHTML = '<p class="journal-empty">Tap any <strong>&#9432;</strong> note on a revealed card to save it here.</p>';
      return;
    }

    // Group into layered threads + standalone
    const groups = new Map();
    for (const p of saved) {
      const key = p.threadId || '_standalone';
      if (!groups.has(key)) {
        groups.set(key, {
          name: p.threadName || 'Standalone Notes',
          total: p.totalLayers || null,
          items: []
        });
      }
      groups.get(key).items.push(p);
    }

    let html = '';
    for (const [, grp] of groups) {
      grp.items.sort((a, b) => (a.layer || a.revealNum) - (b.layer || b.revealNum));
      html += '<section class="journal-thread">';
      html += '<h3 class="journal-thread-title">' + esc(grp.name) +
        (grp.total ? ' <span class="journal-thread-meta">(' + grp.items.length + '/' + grp.total + ' layers)</span>' : '') +
        '</h3>';
      for (const p of grp.items) {
        html += '<div class="journal-entry">' +
          '<p class="journal-entry-label">' +
            (p.layer ? '<span class="journal-layer-badge">Layer ' + p.layer + '</span> ' : '') +
            formatSmallCaps(esc(p.label)) +
          '</p>' +
          '<p class="journal-entry-body">' + formatSmallCaps(esc(p.body)) + '</p>';
        if (p.quotes && p.quotes.length) {
          html += '<p class="journal-entry-quote"><em>' + formatSmallCaps(esc(p.quotes[0].text)) + '</em> &mdash; <strong>' + esc(p.quotes[0].ref) + '</strong></p>';
        }
        html += '</div>';
      }
      html += '</section>';
    }
    list.innerHTML = html;
  }

  function openJournalDrawer() {
    closeGamesDrawer();
    dismissJournalTutorial();
    renderJournalDrawer();
    const dr = $('#journalDrawer');
    const btn = $('#journalBtn');
    if (dr) dr.hidden = false;
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }

  function closeJournalDrawer() {
    const dr = $('#journalDrawer');
    const btn = $('#journalBtn');
    if (dr) dr.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function showJournalTutorial() {
    const tut = $('#journalTut');
    const btn = $('#journalBtn');
    const hand = $('#journalTutHand');
    const wrap = $('#topbarWrap');
    if (!tut || !btn || !wrap) return;
    tut.hidden = false;
    const wr = wrap.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    if (hand) {
      // Point at the centre of the Journal button (Luke t1432u)
      hand.style.left = Math.max(8, br.left - wr.left + br.width / 2 - 12) + 'px';
      hand.style.top = (br.bottom - wr.top + 4) + 'px';
    }
  }

  function dismissJournalTutorial() {
    const tut = $('#journalTut');
    if (tut) tut.hidden = true;
    if (!journeyState.journalTutSeen) {
      journeyState.journalTutSeen = true;
      saveJourneyState(journeyState);
    }
  }

  function maybeShowTermHand() {
    const hand = $('#termTutHand');
    if (!hand || journeyState.termHandDismissed) return;
    const firstBadge = $('#stretches .entry.revealed .disc-info');
    if (!firstBadge) { hand.hidden = true; return; }
    const sheet = $('#scrollSheet');
    const sr = sheet.getBoundingClientRect();
    const br = firstBadge.getBoundingClientRect();
    hand.style.left = (br.left - sr.left + br.width / 2 - 10) + 'px';
    hand.style.top = (br.top - sr.top + br.height / 2 + 4) + 'px';
    hand.hidden = false;
  }

  // ---------- Discovery Frame & Lightbox ----------
  function openDiscoveryFrame() {
    const host = $('#discHost');
    const iframe = $('#discIframe');
    if (!host || !iframe) return;
    iframe.src = '../discovery/?journey=1&t=' + Date.now();
    host.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeDiscoveryFrame() {
    const host = $('#discHost');
    const iframe = $('#discIframe');
    if (host) host.hidden = true;
    if (iframe) iframe.src = 'about:blank';
    document.body.style.overflow = '';

    const prevCount = ownedIds.length;
    ownedIds = loadOwnedIds();
    const newCount = ownedIds.length;
    renderScroll();

    // Scroll to newly unlocked waiting card if any
    const waitingId = firstWaitingCardId();
    if (waitingId) {
      const el = $('#slot-' + waitingId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Celebrate milestone game unlock if crossed
    const crossed = (DATA.GAME_MILESTONES || []).find(m => prevCount < m.cards && newCount >= m.cards && !journeyState.celebratedMilestones.includes(m.id));
    if (crossed) {
      journeyState.celebratedMilestones.push(crossed.id);
      saveJourneyState(journeyState);
      showPadlockCelebration(crossed);
    }
  }

  function showPadlockCelebration(milestone) {
    const ov = $('#padlockOv');
    const title = $('#padlockTitle');
    const copy = $('#padlockCopy');
    const emb = $('#padlockEmblem');
    if (!ov) return;
    if (title) title.textContent = milestone.title;
    if (copy) copy.textContent = milestone.title + ' is now open in Mini-Games whenever you want to play.';
    if (emb) {
      if (milestone.emblem) { emb.src = milestone.emblem; emb.hidden = false; }
      else { emb.hidden = true; }
    }
    ov.hidden = false;
  }

  function openZoom(src, caption) {
    const ov = $('#zoomOv');
    const img = $('#zoomImg');
    const cap = $('#zoomCap');
    if (!ov || !img) return;
    img.src = src;
    if (cap) cap.textContent = caption || '';
    ov.hidden = false;
  }

  function closeZoom() {
    const ov = $('#zoomOv');
    if (ov) ov.hidden = true;
  }

  // ---------- Preview Controls & Event Listeners ----------
  function bindEvents() {
    $('#gamesBtn')?.addEventListener('click', () => {
      const dr = $('#gamesDrawer');
      if (dr && !dr.hidden) closeGamesDrawer();
      else openGamesDrawer();
    });
    $('#gamesClose')?.addEventListener('click', closeGamesDrawer);

    $('#journalBtn')?.addEventListener('click', () => {
      const dr = $('#journalDrawer');
      if (dr && !dr.hidden) closeJournalDrawer();
      else openJournalDrawer();
    });
    $('#journalClose')?.addEventListener('click', closeJournalDrawer);
    $('#journalTutOk')?.addEventListener('click', dismissJournalTutorial);
    $('#discPopClose')?.addEventListener('click', closePopover);

    // Delegated listener for inline [term ⓘ] badges (survives reveal-engine splitLine DOM rebuilds)
    $('#stretches')?.addEventListener('click', e => {
      const el = e.target && e.target.closest ? e.target.closest('[data-pop]') : null;
      if (!el) return;
      e.stopPropagation();
      const popId = el.dataset.pop;
      if (popId) openPopover(popId, el);
    });
    $('#stretches')?.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const el = e.target && e.target.closest ? e.target.closest('[data-pop]') : null;
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      const popId = el.dataset.pop;
      if (popId) openPopover(popId, el);
    });

    // Close popover/drawers on outside click or Escape
    document.addEventListener('click', e => {
      const t = e.target;
      if (activePopId && !$('#discPopover')?.contains(t) && !t.closest('[data-pop]')) {
        closePopover();
      }
      if (!$('#gamesDrawer')?.hidden && !$('#gamesDrawer')?.contains(t) && !$('#gamesBtn')?.contains(t)) {
        closeGamesDrawer();
      }
      if (!$('#journalDrawer')?.hidden && !$('#journalDrawer')?.contains(t) && !$('#journalBtn')?.contains(t)) {
        closeJournalDrawer();
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        closePopover();
        closeGamesDrawer();
        closeJournalDrawer();
        closeZoom();
      }
    });

    // Continue Dock
    $('#continueBtn')?.addEventListener('click', () => {
      const waitingId = firstWaitingCardId();
      if (waitingId) {
        const el = $('#slot-' + waitingId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const nextId = nextUnownedCardId();
      if (nextId) {
        if (!journeyState.discIntroSeen) {
          journeyState.discIntroSeen = true;
          saveJourneyState(journeyState);
          const ov = $('#discIntroOv');
          if (ov) { ov.hidden = false; return; }
        }
        openDiscoveryFrame();
      } else {
        openGamesDrawer();
      }
    });

    $('#startDiscBtn')?.addEventListener('click', () => {
      const ov = $('#discIntroOv');
      if (ov) ov.hidden = true;
      openDiscoveryFrame();
    });

    $('#discBackScroll')?.addEventListener('click', closeDiscoveryFrame);
    $('#padlockContinueBtn')?.addEventListener('click', () => {
      const ov = $('#padlockOv');
      if (ov) ov.hidden = true;
    });
    $('#zoomClose')?.addEventListener('click', closeZoom);
    $('#zoomOv')?.addEventListener('click', e => {
      if (e.target === $('#zoomOv')) closeZoom();
    });

    // Listen for postMessage from Discovery journey-mode.js when a card is unlocked
    window.addEventListener('message', e => {
      if (e.data && (e.data.type === 'ck-journey-done' || e.data.type === 'ck-discovery-return')) {
        closeDiscoveryFrame();
      }
    });

    // Preview Bar
    $('#previewToggle')?.addEventListener('click', () => {
      const panel = $('#previewPanel');
      const btn = $('#previewToggle');
      if (!panel) return;
      const open = panel.hidden;
      panel.hidden = !open;
      if (btn) btn.setAttribute('aria-expanded', String(open));
    });

    $('#previewNextBtn')?.addEventListener('click', () => {
      const waitingId = firstWaitingCardId();
      if (waitingId) {
        const el = $('#slot-' + waitingId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const eng = activeEngines.get(waitingId);
        if (eng && eng.startFlip) { eng.startFlip(); return; }
        markCardRevealed(waitingId);
        renderScroll();
        return;
      }
      const nextId = nextUnownedCardId();
      if (!nextId) return;
      ownedIds = saveOwnedIds(ownedIds.concat([nextId]));
      renderScroll();
      const el = $('#slot-' + nextId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    $('#preview14Btn')?.addEventListener('click', () => {
      const ids14 = REVEAL_ORDER.slice(0, 14);
      ownedIds = saveOwnedIds(ownedIds.concat(ids14));
      journeyState.revealedIds = Array.from(new Set(journeyState.revealedIds.concat(ids14)));
      saveJourneyState(journeyState);
      renderScroll();
    });

    $('#previewAllBtn')?.addEventListener('click', () => {
      ownedIds = saveOwnedIds(REVEAL_ORDER.slice());
      journeyState.revealedIds = REVEAL_ORDER.slice();
      saveJourneyState(journeyState);
      renderScroll();
    });

    $('#previewResetBtn')?.addEventListener('click', () => {
      try {
        localStorage.removeItem(UNLOCK_KEY);
        localStorage.removeItem(JOURNEY_KEY);
      } catch (e) {}
      journeyState = loadJourneyState();
      ownedIds = loadOwnedIds();
      closePopover();
      closeJournalDrawer();
      closeGamesDrawer();
      renderScroll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Expose debug handle for verification
  window.__epicJourney = {
    get state() { return journeyState; },
    get ownedIds() { return ownedIds; },
    get activeEngines() { return activeEngines; },
    renderScroll
  };

  bindEvents();
  renderScroll();
})();
