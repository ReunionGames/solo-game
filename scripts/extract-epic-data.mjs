#!/usr/bin/env node
/**
 * Epic Journey — Canonical Data Extractor (Build Plan v5, Slice 1)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const MACRO_DIR = '/workspace/team-projects/web-games/epic-journey-macro';

const ORDER_52 = [
  '1-2', '4-3', '2-1', '4-4', '1-3', '6-1', '5-2', '6-7', '3-4', '7-4',
  '1-7', '5-5', '2-3', '7-7', '2-2', '1-4', '4-5', '1-5',
  '6-8', '4-7', '1-6', '7-1', '2-4', '1-8', '5-1', '2-5', '1-9', '4-1', '2-6', '1-10',
  '6-2', '3-1', '6-3', '3-2', '5-3', '3-3', '5-4', '3-5', '7-2', '4-2', '7-3', '4-6',
  '6-4', '5-6', '6-5', '5-7', '7-5', '5-8', '7-6', '6-6', '1-1', '7-8'
];

const PERIOD_SEALS = [
  { period: 2, cardId: '2-6', revealNum: 29, name: 'The Exodus', line: 'Your first period is complete — The Exodus is lit from slavery in Egypt all the way across the Jordan.' },
  { period: 3, cardId: '3-5', revealNum: 38, name: 'The Judges', line: "The Judges is complete — from the chaos of fallen heroes to a faithful prophet listening for Yahweh's voice." },
  { period: 4, cardId: '4-6', revealNum: 42, name: 'The Kings', line: "The Kings is complete — closing not in a royal palace, but with Yahweh's mercy reaching Nineveh." },
  { period: 5, cardId: '5-8', revealNum: 48, name: 'The Exile', line: 'The Exile is complete — broken walls rebuilt, waiting for a city whose walls will never fall.' },
  { period: 6, cardId: '6-6', revealNum: 50, name: 'The Messiah', line: 'The Messiah is complete — centred around the table where the Lamb of God gives himself for the world.' },
  { period: 1, cardId: '1-1', revealNum: 51, name: 'The Beginning', line: 'The Beginning is complete — reaching all the way back to the holy family Yahweh dreamed of before time began.' },
  { period: 7, cardId: '7-8', revealNum: 52, name: 'The Church', line: 'The Church is complete — heaven and earth reunited forever, and every card on the timeline lit.' }
];

const CONSTELLATIONS = [
  { id: 'gods-name', label: "God's Name", captionLabel: "God's Name", journalThreadId: 'gods-name', pulseCards: ['1-2', '2-1', '2-3', '6-1'], sessionRef: null },
  { id: 'gods-dwelling', label: "God's Dwelling", captionLabel: "God's Dwelling", journalThreadId: 'gods-dwelling', pulseCards: ['2-4', '4-4', '5-2', '7-8'], sessionRef: null },
  { id: 'substitute-lamb', label: 'Substitute & Lamb', captionLabel: 'Substitute & Lamb', journalThreadId: 'substitute-lamb', pulseCards: ['1-8', '2-1', '6-6', '6-7'], sessionRef: null },
  { id: 'blessing-all-nations', label: 'Blessing to All Nations', captionLabel: 'Blessing to All Nations', journalThreadId: 'blessing-all-nations', pulseCards: ['1-7', '3-4', '7-4', '7-5'], sessionRef: null },
  { id: 'spiritual-rebellion', label: 'Spiritual Rebellion & Giants', captionLabel: 'Spiritual Rebellion & Giants', journalThreadId: 'spiritual-rebellion', pulseCards: ['1-3', '1-4', '2-6', '4-2'], sessionRef: null },
  { id: 'promised-king', label: 'Promised King', captionLabel: 'Promised King', journalThreadId: 'son-of-god', pulseCards: ['4-3', '6-1', '6-5'], sessionRef: null },
  { id: 'through-the-waters', label: 'Through the Waters', captionLabel: 'Through the Waters', journalThreadId: 'son-of-god', pulseCards: ['1-5', '2-2', '2-6', '6-2'], sessionRef: null },
  { id: 'faithful-in-exile', label: 'Faithful in Exile', captionLabel: 'Faithful in Exile', journalThreadId: 'covenant-exile', pulseCards: ['5-1', '5-3', '5-4', '5-7'], sessionRef: null },
  { id: 'babel-pentecost', label: 'Babel & Pentecost', captionLabel: 'Babel & Pentecost', journalThreadId: 'blessing-all-nations', pulseCards: ['1-6', '7-1'], sessionRef: null },
  { id: 'eternal-bookends', label: 'Eternal Bookends', captionLabel: 'Eternal Bookends', journalThreadId: 'gods-dwelling', pulseCards: ['1-1', '7-8'], sessionRef: null }
];

const PRIMARY_CONSTELLATION_BY_CARD = {
  '2-1': 'gods-name',
  '6-1': 'gods-name',
  '2-6': 'through-the-waters',
  '7-8': 'eternal-bookends'
};

const THREAD_NAMES = {
  'gods-name': "God's Name",
  'gods-dwelling': "God's Dwelling",
  'substitute-lamb': 'Substitute & Lamb',
  'blessing-all-nations': 'Blessing to All Nations',
  'spiritual-rebellion': 'Spiritual Rebellion & Giants',
  'son-of-god': 'Son of God & Promised King',
  'covenant-exile': 'Covenant & Exile'
};

const MILESTONES = [
  {
    id: 'beforeAfter', cards: 6, cardId: '6-1', kind: 'game', mandatory: true,
    slug: 'before-or-after', title: 'Before or After', settingName: 'The Scribal Chamber',
    bg: '../before-or-after/assets/bg-desktop.webp', emblem: '../assets/emblems/before-or-after.png', icon: 'boa',
    url: '../before-or-after/',
    howTo: 'Decide whether each event happened before or after the event on the timeline.',
    bridgeCopy: 'Test which of your unlocked events happened before or after each other in Before or After, then place Jesus Born in Bethlehem on the timeline.'
  },
  {
    id: 'periodCatch', cards: 10, cardId: '7-4', kind: 'game', mandatory: true,
    slug: 'falling-cards', title: 'Period Catch', settingName: 'Period Catch',
    bg: './assets/scroll-bg.webp', emblem: '', icon: 'catch',
    url: '../falling-cards/',
    howTo: 'Tap the matching period colour before each falling card reaches the bottom.',
    bridgeCopy: "You've reached all seven periods — sort your unlocked events into their periods in Period Catch, then place Cornelius the First Gentile Convert on the timeline."
  },
  {
    id: 'timelineSort', cards: 18, cardId: '1-5', kind: 'game', mandatory: true,
    slug: 'tap-in-order', title: 'Timeline Sort', settingName: "The Archivist's Courtyard",
    bg: '../tap-in-order/assets/bg-desktop.webp', emblem: '../assets/emblems/timeline-sort.png', icon: 'sort',
    url: '../tap-in-order/',
    howTo: 'Tap the events in order from earliest to latest.',
    bridgeCopy: "Arrange three events from your collection in chronological order in Timeline Sort, then place The Flood and Noah's Ark on the timeline."
  },
  {
    id: 'timelineSort4', cards: 22, cardId: '7-1', kind: 'tier', mandatory: false,
    slug: 'tap-in-order', title: '4-card hands', settingName: "The Archivist's Courtyard",
    url: '../tap-in-order/', howTo: '4-card hand unlocked in Timeline Sort.', bridgeCopy: null
  },
  {
    id: 'timelineSort6', cards: 26, cardId: '2-5', kind: 'tier', mandatory: false,
    slug: 'tap-in-order', title: '6-card hands', settingName: "The Archivist's Courtyard",
    url: '../tap-in-order/', howTo: '6-card hand unlocked in Timeline Sort.', bridgeCopy: null
  },
  {
    id: 'timelineRush', cards: 30, cardId: '1-10', kind: 'game', mandatory: true,
    slug: 'timeline-rush', title: 'Timeline Rush', settingName: 'Timeline Rush',
    bg: './assets/scroll-bg.webp', emblem: '', icon: 'rush',
    url: '../timeline-rush/',
    howTo: 'Place each event in the right spot on the timeline.',
    bridgeCopy: 'Build a growing timeline from your collection in Timeline Rush, then place Joseph Rules Egypt on the timeline.'
  },
  {
    id: 'timelineSort8', cards: 36, cardId: '3-3', kind: 'tier', mandatory: false,
    slug: 'tap-in-order', title: '8-card hands', settingName: "The Archivist's Courtyard",
    url: '../tap-in-order/', howTo: '8-card hand unlocked in Timeline Sort.', bridgeCopy: null
  },
  {
    id: 'timelineRush26', cards: 40, cardId: '4-2', kind: 'tier', mandatory: false,
    slug: 'timeline-rush', title: '26-card Rush', settingName: 'Timeline Rush',
    url: '../timeline-rush/', howTo: '26-card Timeline Rush unlocked.', bridgeCopy: null
  },
  {
    id: 'conquest', cards: 52, cardId: '7-8', kind: 'game', mandatory: false,
    slug: 'conquest', title: 'Conquest', settingName: 'Conquest',
    bg: './assets/scroll-bg.webp', emblem: '', icon: 'conquest',
    url: '../conquest/',
    howTo: 'Place all 52 events across the full Bible timeline.',
    bridgeCopy: "Every event from God's plan before creation to the New Jerusalem is now in place — step into Conquest to play the full story, or glide back to the beginning to read it straight through."
  }
];

const UI_COPY = {
  firstCardWhisper: 'Drag to place',
  stockedHandPlural: '{N} cards from Discovery — drag one onto the timeline',
  stockedHandSingular: '1 card from Discovery — drag it onto the timeline',
  threadCaptionPrefix: 'Thread · ',
  discoveryReturnCta: 'Back to the Journey',
  unlockNextCardCta: 'Unlock next card',
  godsPlanTeaser: 'What could possibly have come before Yahweh created everything?',
  completion52: {
    title: 'The Epic Journey Is Complete',
    subtitle: "Every event from God's plan before creation to the New Jerusalem is now lit on your timeline — and every mini-game in your collection is unlocked.",
    primaryCta: 'Play Conquest',
    secondaryPill: '52-card Timeline Rush',
    readFromBeginning: 'Read from the beginning',
    replayJourney: 'Replay Journey'
  }
};

function cleanSmallCaps(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(/L[\u1D00-\u1D7F\u0280]+/g, '<span class="lord-sc">Lord</span>')
    .replace(/[\u1D00-\u1D7F]/g, '');
}

function cleanBookRef(ref) {
  if (!ref) return '';
  let r = ref.trim().replace(/^\*\*|\*\*$/g, '').trim();
  const abbr = [
    [/\bGen\.?\s+/g, 'Genesis '],
    [/\bExod?\.?\s+/g, 'Exodus '],
    [/\bLev\.?\s+/g, 'Leviticus '],
    [/\bNum\.?\s+/g, 'Numbers '],
    [/\bDeut\.?\s+/g, 'Deuteronomy '],
    [/\bJosh\.?\s+/g, 'Joshua '],
    [/\bJudg\.?\s+/g, 'Judges '],
    [/\b1\s*Sam\.?\s+/g, '1 Samuel '],
    [/\b2\s*Sam\.?\s+/g, '2 Samuel '],
    [/\b1\s*Kgs\.?\s+/g, '1 Kings '],
    [/\b2\s*Kgs\.?\s+/g, '2 Kings '],
    [/\b1\s*Chr\.?\s+/g, '1 Chronicles '],
    [/\b2\s*Chr\.?\s+/g, '2 Chronicles '],
    [/\bNeh\.?\s+/g, 'Nehemiah '],
    [/\bEsth?\.?\s+/g, 'Esther '],
    [/\bPs\.?\s+/g, 'Psalm '],
    [/\bProv\.?\s+/g, 'Proverbs '],
    [/\bIsa\.?\s+/g, 'Isaiah '],
    [/\bJer\.?\s+/g, 'Jeremiah '],
    [/\bEzek\.?\s+/g, 'Ezekiel '],
    [/\bDan\.?\s+/g, 'Daniel '],
    [/\bMatt?\.?\s+/g, 'Matthew '],
    [/\bMt\.?\s+/g, 'Matthew '],
    [/\bMk\.?\s+/g, 'Mark '],
    [/\bLk\.?\s+/g, 'Luke '],
    [/\bJn\.?\s+/g, 'John '],
    [/\bRom\.?\s+/g, 'Romans '],
    [/\b1\s*Cor\.?\s+/g, '1 Corinthians '],
    [/\b2\s*Cor\.?\s+/g, '2 Corinthians '],
    [/\bGal\.?\s+/g, 'Galatians '],
    [/\bEph\.?\s+/g, 'Ephesians '],
    [/\bPhil\.?\s+/g, 'Philippians '],
    [/\bCol\.?\s+/g, 'Colossians '],
    [/\bHeb\.?\s+/g, 'Hebrews '],
    [/\bRev\.?\s+/g, 'Revelation ']
  ];
  for (const [re, rep] of abbr) r = r.replace(re, rep);
  return r;
}

function slugify(str) {
  return String(str).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function parseMarkdownCards(mdText) {
  const cardsById = {};
  const sections = mdText.split(/^###\s+Reveal\s+#\d+\s+—\s+/m).slice(1);
  for (const sec of sections) {
    const idMatch = sec.match(/\*\*Card ID:\*\*\s*\x60([^\x60]+)\x60/);
    if (!idMatch) continue;
    const cardId = idMatch[1].trim();
    const lines = sec.split('\n');

    let opener = '';
    const paragraphs = [];
    let closingBeat = null;
    const popovers = [];

    let i = 1;
    while (i < lines.length && (lines[i].trim() === '' || lines[i].includes('**Card ID:**'))) i++;

    if (i < lines.length && /^\*\*[^*].*\*\*$/.test(lines[i].trim())) {
      opener = lines[i].trim().replace(/^\*\*|\*\*$/g, '').trim();
      i++;
    }

    while (i < lines.length) {
      const raw = lines[i].trim();
      if (raw === '---' || raw.startsWith('## ')) break;
      if (!raw) { i++; continue; }

      if (raw.startsWith('>')) {
        const bqLines = [];
        while (i < lines.length && lines[i].trim().startsWith('>')) {
          bqLines.push(lines[i].trim().replace(/^>\s?/, '').trim());
          i++;
        }

        const cbLine = bqLines.find(l => /Closing beat/i.test(l));
        if (cbLine) {
          const m = cbLine.match(/Closing beat[^*]*\*?:?\*?\s*\*(.+)\*\s*$/i);
          if (m) {
            closingBeat = m[1].trim();
          } else {
            const m2 = cbLine.match(/Closing beat[^:]*:\s*(.+)$/i);
            if (m2) closingBeat = m2[1].replace(/^\*|\*$/g, '').trim();
          }
          continue;
        }

        const popHeader = bqLines[0] || '';
        const popMatch = popHeader.match(/Discovery Popover\s+—\s+\x60([^ⓘ\x60]+?)(?:\s*ⓘ)?\x60/);
        if (popMatch) {
          const term = popMatch[1].trim();
          let threadName = null;
          let threadId = null;
          const tm = popHeader.match(/Thread:\s*([^·\)]+)/i);
          if (tm) {
            threadName = tm[1].trim();
            if (/God's Name/i.test(threadName)) threadId = 'gods-name';
            else if (/Dwelling|Temple/i.test(threadName)) threadId = 'gods-dwelling';
            else if (/Son of God|King/i.test(threadName)) threadId = 'son-of-god';
            else if (/Substitute|Lamb/i.test(threadName)) threadId = 'substitute-lamb';
            else if (/Blessing|Nations/i.test(threadName)) threadId = 'blessing-all-nations';
            else if (/Covenant|Exile/i.test(threadName)) threadId = 'covenant-exile';
            else if (/Rebellion|Giants/i.test(threadName)) threadId = 'spiritual-rebellion';
          }
          const bodyParts = [];
          const quotes = [];
          for (let k = 1; k < bqLines.length; k++) {
            const bl = bqLines[k].replace(/\s+$/, '');
            if (!bl) continue;
            const qm = bl.match(/^\*"([^"]+)"\*\s+—\s+(.+)$/) || bl.match(/^\*“([^”]+)”\*\s+—\s+(.+)$/);
            if (qm) {
              quotes.push({ text: qm[1].trim(), ref: cleanBookRef(qm[2]) });
            } else {
              bodyParts.push(bl);
            }
          }
          const body = cleanSmallCaps(bodyParts.join(' ').replace(/\s+/g, ' ').trim());
          popovers.push({
            term,
            label: term,
            threadId,
            threadName,
            body,
            quote: quotes[0] ? quotes[0].text : '',
            quoteRef: quotes[0] ? quotes[0].ref : '',
            quotes
          });
          continue;
        }
        continue;
      }

      paragraphs.push(cleanSmallCaps(raw));
      i++;
    }

    cardsById[cardId] = { opener: cleanSmallCaps(opener), paragraphs, closingBeat, popovers };
  }
  return cardsById;
}

function splitClosingBeatFromP2(paragraphs) {
  if (!paragraphs || paragraphs.length < 2) return { paragraphs, closingBeat: null };
  const p2 = paragraphs[paragraphs.length - 1];
  const m = p2.match(/^([\s\S]+?[.!?])\s+([^.!?]+[.!?])$/);
  if (!m) return { paragraphs, closingBeat: null };
  const nextP = paragraphs.slice(0, -1).concat([m[1].trim()]);
  return { paragraphs: nextP, closingBeat: m[2].trim() };
}

const existingRaw = fs.readFileSync(path.join(REPO_ROOT, 'epic-journey/data.js'), 'utf8');
const existingJson = JSON.parse(
  existingRaw.replace(/^[\s\S]*?window\.CK_EPIC_JOURNEY_DATA\s*=\s*/, '').replace(/;\s*$/, '')
);
const metaById = {};
for (const c of existingJson.CARDS) {
  metaById[c.id] = {
    id: c.id,
    slotNum: c.slotNum,
    period: c.period,
    number: c.number,
    title: c.title,
    verse: c.verse,
    front: c.front,
    back: c.back,
    reveal: c.reveal
  };
}

const demo14Cards = parseMarkdownCards(fs.readFileSync(path.join(MACRO_DIR, 'demo-14-locked-v1.md'), 'utf8'));
const full52Cards = parseMarkdownCards(fs.readFileSync(path.join(MACRO_DIR, 'full-52-entries-draft-v2.md'), 'utf8'));
const supplement = JSON.parse(fs.readFileSync(path.join(MACRO_DIR, 'epic-journey-copy-supplement-v1.json'), 'utf8'));
const wlcExcerpts = JSON.parse(fs.readFileSync(path.join(MACRO_DIR, 'wlc-sblgnt-excerpts-v1.json'), 'utf8'));

const revealIndexById = {};
ORDER_52.forEach((id, idx) => { revealIndexById[id] = idx + 1; });

const ALL_POPOVERS = [];
const CARDS = [];
const canonicalIds = Object.values(metaById).sort((a, b) => a.slotNum - b.slotNum).map(c => c.id);

for (const cardId of canonicalIds) {
  const meta = metaById[cardId];
  const inDemo14 = Boolean(demo14Cards[cardId]);
  const base = inDemo14 ? structuredClone(demo14Cards[cardId]) : structuredClone(full52Cards[cardId]);
  if (!base) throw new Error('Missing canonical entry for cardId: ' + cardId);

  let opener = base.opener;
  let paragraphs = base.paragraphs.slice();
  let closingBeat = base.closingBeat;
  const popovers = base.popovers.map(p => ({ ...p, quotes: (p.quotes || []).map(q => ({ ...q })) }));

  const ov = supplement.overridesByCardId && supplement.overridesByCardId[cardId];
  if (ov) {
    if (typeof ov.hook === 'string') opener = cleanSmallCaps(ov.hook);
    if (Array.isArray(ov.paragraphs)) paragraphs = ov.paragraphs.map(cleanSmallCaps);
    if (Object.prototype.hasOwnProperty.call(ov, 'closingBeat')) {
      closingBeat = ov.closingBeat === null ? null : cleanSmallCaps(ov.closingBeat);
    }
    if (Array.isArray(ov.popovers)) {
      for (const pov of ov.popovers) {
        const existingIdx = popovers.findIndex(p => p.term === pov.term);
        if (existingIdx >= 0) {
          const target = popovers[existingIdx];
          if (pov.body !== undefined) target.body = cleanSmallCaps(pov.body);
          if (pov.quote !== undefined) target.quote = cleanSmallCaps(pov.quote);
          if (pov.quoteRef !== undefined) target.quoteRef = cleanBookRef(pov.quoteRef);
          if (pov.threadId !== undefined) target.threadId = pov.threadId;
          if (pov.threadName !== undefined) target.threadName = pov.threadName;
          if (target.quotes && target.quotes.length > 0) {
            if (pov.quote !== undefined) target.quotes[0].text = target.quote;
            if (pov.quoteRef !== undefined) target.quotes[0].ref = target.quoteRef;
          } else if (target.quote || target.quoteRef) {
            target.quotes = [{ text: target.quote || '', ref: target.quoteRef || '' }];
          }
        } else {
          const qText = pov.quote ? cleanSmallCaps(pov.quote) : '';
          const qRef = pov.quoteRef ? cleanBookRef(pov.quoteRef) : '';
          popovers.push({
            term: pov.term,
            label: pov.term,
            threadId: pov.threadId || null,
            threadName: pov.threadName || null,
            body: cleanSmallCaps(pov.body || ''),
            quote: qText,
            quoteRef: qRef,
            quotes: qText || qRef ? [{ text: qText, ref: qRef }] : []
          });
        }
      }
    }
  }

  // Round 1 Theology Lock (Qohelet): Card 1 (1-2) Yahweh Step 1 introduces Yahweh only (small-caps 'the Lord' waits for 2-1)
  if (cardId === '1-2') {
    const yahPop = popovers.find(p => p.term === 'Yahweh');
    if (yahPop) {
      yahPop.body = 'Yahweh (<bdi lang="he" dir="rtl" aria-hidden="true">יהוה</bdi>) is God\'s own personal name in the Bible, not just a job title. He gives this name to his people so they can know him personally from generation to generation.';
    }
  }

  if (cardId === '6-7') {
    closingBeat = null;
  } else if (closingBeat === null) {
    const split = splitClosingBeatFromP2(paragraphs);
    paragraphs = split.paragraphs;
    closingBeat = split.closingBeat;
  }
  if (closingBeat === '') closingBeat = null;

  const sanitize = s => typeof s === 'string'
    ? cleanSmallCaps(s)
        .replace(/\s*·?\s*Layer\s+\d+\s+of\s+\d+/gi, '')
        .replace(/\bEmmanuel\b/g, 'Immanuel')
    : s;

  opener = sanitize(opener);
  paragraphs = paragraphs.map(sanitize);
  closingBeat = closingBeat ? sanitize(closingBeat) : null;

  const popoverIds = [];
  const cardPopovers = popovers.map(p => {
    const pid = cardId + '-' + slugify(p.term);
    popoverIds.push(pid);
    const cleaned = {
      id: pid,
      cardId,
      revealNum: revealIndexById[cardId],
      term: p.term,
      label: p.term,
      threadId: p.threadId || null,
      threadName: p.threadName || (p.threadId ? THREAD_NAMES[p.threadId] || null : null),
      body: sanitize(p.body),
      quote: sanitize(p.quote || (p.quotes && p.quotes[0] ? p.quotes[0].text : '')),
      quoteRef: cleanBookRef(p.quoteRef || (p.quotes && p.quotes[0] ? p.quotes[0].ref : '')),
      quotes: (p.quotes && p.quotes.length ? p.quotes : (p.quote ? [{ text: p.quote, ref: p.quoteRef || '' }] : []))
        .map(q => ({ text: sanitize(q.text), ref: cleanBookRef(q.ref) }))
    };
    ALL_POPOVERS.push(cleaned);
    return cleaned;
  });

  const ex = wlcExcerpts[cardId];
  if (!ex) throw new Error('Missing WLC/SBLGNT excerpt for ' + cardId);
  const script = {
    lang: ex.lang,
    dir: ex.dir,
    locked: ex.locked,
    ref: ex.ref,
    source: ex.source
  };

  CARDS.push({
    ...meta,
    revealNum: revealIndexById[cardId],
    locked14: inDemo14,
    opener,
    paragraphs,
    closingBeat,
    copy: { opener, paragraphs, closingBeat },
    script,
    popoverIds,
    popovers: cardPopovers
  });
}

const slotById = {};
CARDS.forEach(c => { slotById[c.id] = c.slotNum; });

const JOURNAL_THREADS = Object.entries(supplement.journalThreads).map(([threadId, t]) => {
  const allThreadCards = Object.keys(t.connectingLinesByCardId || {})
    .sort((a, b) => (slotById[a] || 999) - (slotById[b] || 999));
  return {
    id: threadId,
    name: THREAD_NAMES[threadId] || threadId,
    allThreadCards,
    connectingLinesByCardId: t.connectingLinesByCardId,
    fullThreadReflection: cleanSmallCaps(t.fullThreadReflection)
  };
});

const threadMap = Object.fromEntries(JOURNAL_THREADS.map(t => [t.id, t]));
const CONSTELLATIONS_OUT = CONSTELLATIONS.map(c => ({
  ...c,
  allThreadCards: (threadMap[c.journalThreadId] && threadMap[c.journalThreadId].allThreadCards) || c.pulseCards
}));

const GAME_MILESTONES = MILESTONES.filter(m => m.kind === 'game');
const MINI_GAMES = [
  {
    id: 'discovery', cards: 0, slug: 'discovery', title: 'Discovery', settingName: 'Card Discovery',
    howTo: 'Place events on the timeline to unlock your next card in the Epic Journey.',
    url: '../discovery/?journey=1', framed: true, gate: null
  },
  ...GAME_MILESTONES.slice(0, 4).map(m => ({
    id: m.id, cards: m.cards, slug: m.slug, title: m.title, settingName: m.settingName,
    bg: m.bg, emblem: m.emblem, icon: m.icon, howTo: m.howTo, url: m.url, gate: null
  })),
  {
    id: 'periodBlitz', cards: 10, slug: 'period-blitz', title: 'Period Blitz', settingName: 'Period Blitz',
    bg: './assets/scroll-bg.webp', emblem: '', icon: 'catch',
    howTo: 'Three-column falling card blitz across every Bible period.',
    url: '../period-blitz/',
    gate: { type: 'fcLevel', level: 4, label: 'Hit a streak of 15 on Fast in Period Catch to unlock Period Blitz' }
  },
  {
    id: 'conquest', cards: 52, slug: 'conquest', title: 'Conquest', settingName: 'Conquest',
    bg: './assets/scroll-bg.webp', emblem: '', icon: 'conquest',
    howTo: 'Place all 52 events across the full Bible timeline.',
    url: '../conquest/', gate: null
  }
];

const OUTPUT = {
  STARTER_IDS: ['1-2', '4-3'],
  ORDER_52,
  REVEAL_ORDER: ORDER_52,
  GODS_PLAN_TEASER: UI_COPY.godsPlanTeaser,
  UI_COPY,
  PERIOD_SEALS,
  CONSTELLATIONS: CONSTELLATIONS_OUT,
  PRIMARY_CONSTELLATION_BY_CARD,
  MILESTONES,
  GAME_MILESTONES,
  MINI_GAMES,
  JOURNAL_THREADS,
  PERIODS: existingJson.PERIODS.map(p => {
    const spoilerFree = ({"1":"Creation, rebellion, and the beginnings of God's rescue — from Eden to Egypt.","2":"Slavery in Egypt, rescue by God's mighty hand, and the journey towards a promised home.","3":"Life in the promised land — cycles of drift, unexpected rescuers, and quiet faithfulness.","4":"Crowns, covenants, and a divided kingdom — searching for a king after God's own heart.","5":"Far from home under foreign empires, yet never beyond God's care or his promises.","6":"The promised King steps into the world to confront darkness and rescue humanity.","7":"The good news spreads to the nations as heaven and earth move towards their reunion."})[p.num];
    return spoilerFree ? { ...p, introLead: spoilerFree, intro: spoilerFree } : p;
  }),
  CARDS,
  POPOVERS: ALL_POPOVERS
};

const banner = '/* Chronicles of the Kingdom — Standalone Epic Journey Data (Generated by scripts/extract-epic-data.mjs · Build Plan v5)\n   Canonical sources: demo-14-locked-v1.md, full-52-entries-draft-v2.md, epic-journey-copy-supplement-v1.json, wlc-sblgnt-excerpts-v1.json */\nwindow.CK_EPIC_JOURNEY_DATA = ';

fs.writeFileSync(
  path.join(REPO_ROOT, 'epic-journey/data.js'),
  banner + JSON.stringify(OUTPUT, null, 2) + ';\n',
  'utf8'
);

console.log('Generated epic-journey/data.js: ' + CARDS.length + ' cards, ' + ALL_POPOVERS.length + ' popovers, ' + JOURNAL_THREADS.length + ' journal threads, ' + CONSTELLATIONS_OUT.length + ' constellations.');
