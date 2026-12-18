'use strict';
/* Sushi Train Showdown — a kaiten-zushi conveyor-belt card duel.
   60 cards · 6 dish families · 24 dishes · 8 customers · 3 plate tiers.
   Grab plates off the belt, complete the customer's 3-family order, serve for
   price + chained tips, and out-serve Rival Chef Goro. Zero network requests:
   all art is procedural SVG/CSS, all sound is synthesized WebAudio. */

// ---------------- data ----------------
const CATS = {
  nigiri:  { label: 'Nigiri',  color: '#e6392b' },
  maki:    { label: 'Maki',    color: '#4e9a3d' },
  sashimi: { label: 'Sashimi', color: '#7b4bb7' },
  soup:    { label: 'Soup',    color: '#d97b16' },
  dessert: { label: 'Dessert', color: '#e5639e' },
  tea:     { label: 'Tea',     color: '#2b7fd4' },
};
const CAT_KEYS = Object.keys(CATS);

// [id, name, category, price, unlockCustomer, toppingColour, recipe]
const DISH_ROWS = [
  ['salmon-nigiri', 'Salmon Nigiri', 'nigiri', 180, 1, '#ff8c5a', 'Fresh salmon over seasoned rice, a whisper of wasabi.'],
  ['tuna-nigiri', 'Tuna Nigiri', 'nigiri', 220, 1, '#d63a4e', 'Ruby tuna, brushed with nikiri soy.'],
  ['shrimp-nigiri', 'Shrimp Nigiri', 'nigiri', 200, 3, '#ffb59e', 'Sweet poached shrimp, butterflied by hand.'],
  ['tamago-nigiri', 'Tamago Nigiri', 'nigiri', 120, 1, '#f7c948', 'Layered sweet egg omelette, tied with nori.'],
  ['california-roll', 'California Roll', 'maki', 240, 2, '#ff8c5a', 'Crab, avocado and cucumber, tobiko outside.'],
  ['tuna-maki', 'Tuna Maki', 'maki', 190, 1, '#d63a4e', 'Classic tekka-maki with fresh tuna.'],
  ['cucumber-maki', 'Cucumber Maki', 'maki', 110, 1, '#63b84f', 'Crisp kappa-maki, sesame and shiso.'],
  ['dragon-roll', 'Dragon Roll', 'maki', 320, 5, '#3f7d34', 'Eel and avocado scales, sweet glaze.'],
  ['salmon-sashimi', 'Salmon Sashimi', 'sashimi', 380, 4, '#ff8c5a', 'Thick-cut salmon on shiso and daikon.'],
  ['tuna-sashimi', 'Tuna Sashimi', 'sashimi', 420, 6, '#d63a4e', 'Bluefin tuna, cut to order.'],
  ['yellowtail-sashimi', 'Yellowtail Sashimi', 'sashimi', 400, 5, '#f2d5c4', 'Hamachi with yuzu zest and sea salt.'],
  ['scallop-sashimi', 'Scallop Sashimi', 'sashimi', 360, 4, '#fff1dd', 'Hokkaido scallop, lemon and ikura.'],
  ['miso-soup', 'Miso Soup', 'soup', 90, 1, '#c98a4b', 'White miso, tofu and wakame.'],
  ['clam-soup', 'Clam Soup', 'soup', 150, 3, '#e8dcc4', 'Clear clam broth with mitsuba.'],
  ['seaweed-soup', 'Seaweed Soup', 'soup', 100, 2, '#3f7d34', 'Wakame and sesame in dashi.'],
  ['mushroom-soup', 'Mushroom Soup', 'soup', 130, 2, '#a9713f', 'Shiitake and enoki, ginger finish.'],
  ['matcha-pudding', 'Matcha Pudding', 'dessert', 140, 2, '#63b84f', 'Silky matcha custard, kuromitsu syrup.'],
  ['mochi', 'Mochi Trio', 'dessert', 120, 1, '#ffb7cd', 'Strawberry, matcha and mango mochi.'],
  ['castella', 'Castella Cake', 'dessert', 110, 3, '#f0b75a', 'Honey sponge, Nagasaki style.'],
  ['yuzu-sorbet', 'Yuzu Sorbet', 'dessert', 160, 4, '#ffe066', 'Bright yuzu sorbet with shiso sugar.'],
  ['green-tea', 'Green Tea', 'tea', 60, 1, '#7ed957', 'Steamed sencha, first flush.'],
  ['barley-tea', 'Barley Tea', 'tea', 50, 1, '#c98a4b', 'Toasty mugicha, served warm.'],
  ['hojicha', 'Hojicha', 'tea', 70, 2, '#a9713f', 'Roasted tea, low caffeine, deep aroma.'],
  ['genmaicha', 'Genmaicha', 'tea', 80, 3, '#d9b45b', 'Green tea with toasted brown rice.'],
];
const DISHES = DISH_ROWS.map(r => ({
  id: r[0], name: r[1], cat: r[2], price: r[3], unlock: r[4], hue: r[5], recipe: r[6],
}));
const dishById = id => DISHES.find(d => d.id === id);
const tierOf = price => (price >= 300 ? 'gold' : price >= 150 ? 'red' : 'blue');
const tierLabel = t => ({ blue: 'Blue plate', red: 'Red plate', gold: 'Gold plate' }[t]);

// 8 customers: preference family, ¥ target, order patience (turns), Goro skill, look.
const CUSTOMERS = [
  { name: 'Momo', title: 'Student', pref: 'dessert', target: 1100, patience: 7, skill: 0.30, skin: '#ffd9b8', hair: '#5b3a8e', shirt: '#ff8fab', quote: 'Something sweet, please!' },
  { name: 'Kenji', title: 'Office Worker', pref: 'maki', target: 1300, patience: 7, skill: 0.40, skin: '#f2c79b', hair: '#2b2118', shirt: '#2b7fd4', quote: 'Quick lunch, big flavour.' },
  { name: 'Grandma Yuki', title: 'Regular', pref: 'soup', target: 1500, patience: 8, skill: 0.48, skin: '#ffe3c4', hair: '#d8d8d8', shirt: '#4e9a3d', quote: 'Warm soup first, dear.' },
  { name: 'Bruno', title: 'Food Critic', pref: 'sashimi', target: 1700, patience: 7, skill: 0.56, skin: '#e8b088', hair: '#7a4a21', shirt: '#f2b705', quote: 'Impress me. I am writing this down.' },
  { name: 'Aiko', title: 'Idol Singer', pref: 'nigiri', target: 2100, patience: 6, skill: 0.64, skin: '#ffe0d1', hair: '#e5639e', shirt: '#7b4bb7', quote: 'Make it sparkle for the camera!' },
  { name: 'Captain Ryo', title: 'Fisherman', pref: 'sashimi', target: 1900, patience: 6, skill: 0.72, skin: '#d99a68', hair: '#14555a', shirt: '#14555a', quote: 'I caught half this menu myself.' },
  { name: 'Madame Fleur', title: 'Patissier', pref: 'dessert', target: 2400, patience: 6, skill: 0.80, skin: '#fff0dd', hair: '#c78f00', shirt: '#e6392b', quote: 'Dessert is the main course.' },
  { name: 'Chairman Sato', title: 'VIP', pref: 'nigiri', target: 2800, patience: 6, skill: 0.88, skin: '#f2c79b', hair: '#444444', shirt: '#2b2118', quote: 'Only gold plates at my counter.' },
];
const EVENTS = [
  { id: 'rush', label: 'LUNCH RUSH — tips ×2 this turn!', tipMul: 2 },
  { id: 'golden', label: 'GOLDEN HOUR — gold plates ride the belt!', tipMul: 1 },
  { id: 'fresh', label: 'FRESH CATCH — belt freshness restored!', tipMul: 1 },
  { id: 'calm', label: 'Quiet moment — patience +1 turn.', tipMul: 1 },
];

// ---------------- tiny helpers ----------------
const $ = id => document.getElementById(id);
const yen = n => '¥' + Math.round(n).toLocaleString('en-US');
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rng = mulberry32(20261218);
const rand = (lo, hi) => lo + rng() * (hi - lo);
const randi = (lo, hi) => Math.floor(rand(lo, hi + 1));
const pick = arr => arr[Math.floor(rng() * arr.length)];
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------- procedural art (SVG strings) ----------------
function dishArt(dish) {
  const c = dish.hue, cat = dish.cat;
  const plate = `<ellipse cx="50" cy="52" rx="42" ry="9" fill="#eaf2f8"/><ellipse cx="50" cy="50" rx="42" ry="9" fill="#ffffff" stroke="#cfdde8" stroke-width="2"/>`;
  let food = '';
  if (cat === 'nigiri') {
    food = `<g><ellipse cx="34" cy="42" rx="17" ry="11" fill="#fffdf6" stroke="#e8dcc4" stroke-width="2"/>
      <path d="M17 40 Q34 24 51 40 Q34 47 17 40Z" fill="${c}"/>
      <path d="M25 33 Q30 38 27 43 M37 31 Q42 37 39 43" stroke="rgba(255,255,255,.75)" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="68" cy="42" rx="17" ry="11" fill="#fffdf6" stroke="#e8dcc4" stroke-width="2"/>
      <path d="M51 40 Q68 24 85 40 Q68 47 51 40Z" fill="${c}"/>
      <path d="M59 33 Q64 38 61 43 M71 31 Q76 37 73 43" stroke="rgba(255,255,255,.75)" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
  } else if (cat === 'maki') {
    const roll = (cx, cy) => `<g><circle cx="${cx}" cy="${cy}" r="15" fill="#22301f"/>
      <circle cx="${cx}" cy="${cy}" r="11.5" fill="#fffdf6"/>
      <circle cx="${cx}" cy="${cy}" r="5.5" fill="${c}"/>
      <circle cx="${cx - 6}" cy="${cy - 5}" r="2.6" fill="#63b84f"/><circle cx="${cx + 6}" cy="${cy + 5}" r="2.6" fill="#f7c948"/></g>`;
    food = roll(30, 38) + roll(56, 32) + roll(74, 44);
  } else if (cat === 'sashimi') {
    const slice = (x, r) => `<g transform="rotate(${r} ${x} 40)"><rect x="${x - 11}" y="24" width="22" height="34" rx="10" fill="${c}"/>
      <path d="M${x - 6} 30 Q${x} 40 ${x - 6} 52 M${x + 3} 28 Q${x + 8} 40 ${x + 3} 54" stroke="rgba(255,255,255,.8)" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
    food = `<path d="M14 52 Q30 34 46 50 Q62 32 86 50 L86 56 L14 56Z" fill="#4e9a3d" opacity=".85"/>`
      + slice(32, -14) + slice(52, 0) + slice(72, 14)
      + `<circle cx="84" cy="30" r="6" fill="#f28c28"/><circle cx="84" cy="30" r="2.6" fill="#ffd9a8"/>`;
  } else if (cat === 'soup') {
    food = `<g><path d="M22 30 L78 30 Q76 54 50 56 Q24 54 22 30Z" fill="#b92518"/>
      <ellipse cx="50" cy="30" rx="28" ry="6" fill="${c}"/>
      <circle cx="40" cy="29" r="4" fill="#fffdf6"/><circle cx="56" cy="31" r="3.4" fill="#3f7d34"/>
      <circle cx="64" cy="28" r="2.8" fill="#fffdf6"/>
      <path d="M38 20 Q42 14 38 8 M52 20 Q56 14 52 8 M66 20 Q70 14 66 8" stroke="#b9cdd6" stroke-width="3" fill="none" stroke-linecap="round"/>
      <rect x="38" y="56" width="24" height="5" rx="2" fill="#7a1a10"/></g>`;
  } else if (cat === 'dessert') {
    food = `<g><path d="M32 52 L36 28 Q50 20 64 28 L68 52Z" fill="${c}"/>
      <ellipse cx="50" cy="28" rx="15" ry="6" fill="#ffffff" opacity=".85"/>
      <circle cx="50" cy="19" r="7" fill="#e6392b"/><path d="M50 13 Q56 6 62 8" stroke="#35702a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="42" cy="40" r="3" fill="rgba(255,255,255,.8)"/><circle cx="58" cy="44" r="3" fill="rgba(255,255,255,.8)"/></g>`;
  } else { // tea
    food = `<g><path d="M30 24 L70 24 L66 54 Q50 59 34 54Z" fill="#14555a"/>
      <ellipse cx="50" cy="24" rx="20" ry="5" fill="${c}"/>
      <path d="M38 15 Q42 9 38 4 M52 15 Q56 9 52 4" stroke="#b9cdd6" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="50" cy="40" r="8" fill="none" stroke="#f2b705" stroke-width="3"/>
      <path d="M46 40 Q50 34 54 40 Q50 46 46 40Z" fill="#f2b705"/></g>`;
  }
  return `<svg viewBox="0 0 100 64" role="img" aria-label="${esc(dish.name)}">${plate}${food}</svg>`;
}
function faceArt(person, mood) {
  const mouth = mood === 'happy' ? 'M38 62 Q50 72 62 62' : mood === 'sad' ? 'M40 68 Q50 60 60 68' : 'M42 65 Q50 68 58 65';
  return `<svg viewBox="0 0 100 100" role="img" aria-label="${esc(person.name)}">
    <circle cx="50" cy="52" r="46" fill="${person.shirt}"/>
    <circle cx="50" cy="46" r="30" fill="${person.skin}"/>
    <path d="M20 44 Q22 14 50 13 Q78 14 80 44 Q66 28 50 30 Q34 28 20 44Z" fill="${person.hair}"/>
    <circle cx="39" cy="48" r="3.4" fill="#2b2118"/><circle cx="61" cy="48" r="3.4" fill="#2b2118"/>
    <circle cx="31" cy="58" r="5" fill="#ffb7cd" opacity=".8"/><circle cx="69" cy="58" r="5" fill="#ffb7cd" opacity=".8"/>
    <path d="${mouth}" stroke="#8a4a2b" stroke-width="3.4" fill="none" stroke-linecap="round"/></svg>`;
}
function chefArt(who, mood) {
  const rival = who === 'goro';
  const skin = rival ? '#e8b088' : '#ffd9b8';
  const coat = rival ? '#3a3a44' : '#ffffff';
  const band = rival ? '#e6392b' : '#14555a';
  const mouth = mood === 'happy' ? 'M52 84 Q65 94 78 84' : mood === 'sad' ? 'M54 90 Q65 82 76 90' : 'M56 87 Q65 90 74 87';
  return `<svg viewBox="0 0 130 140" role="img" aria-label="${rival ? 'Rival Chef Goro' : 'You, the chef'}">
    <path d="M22 140 Q26 104 65 102 Q104 104 108 140Z" fill="${coat}" stroke="#e0d2b4" stroke-width="2"/>
    <path d="M65 104 L65 140" stroke="#d8c9a8" stroke-width="3"/>
    <circle cx="56" cy="116" r="3" fill="#b92518"/><circle cx="56" cy="128" r="3" fill="#b92518"/>
    <path d="M40 106 L65 122 L90 106 L84 98 L65 110 L46 98Z" fill="${band}"/>
    <circle cx="65" cy="66" r="34" fill="${skin}"/>
    <rect x="31" y="34" width="68" height="17" rx="8" fill="${band}"/>
    <circle cx="65" cy="42" r="7" fill="#fff"/><circle cx="65" cy="42" r="3.6" fill="#e6392b"/>
    <path d="M36 36 Q40 12 65 12 Q90 12 94 36Z" fill="#fffdf6" stroke="#e0d2b4" stroke-width="2"/>
    <circle cx="52" cy="68" r="3.6" fill="#2b2118"/><circle cx="78" cy="68" r="3.6" fill="#2b2118"/>
    ${rival ? '<path d="M44 58 L59 63 M86 58 L71 63" stroke="#2b2118" stroke-width="4" stroke-linecap="round"/>' : ''}
    <circle cx="42" cy="79" r="6" fill="#ffb7cd" opacity=".85"/><circle cx="88" cy="79" r="6" fill="#ffb7cd" opacity=".85"/>
    <path d="${mouth}" stroke="#8a4a2b" stroke-width="3.6" fill="none" stroke-linecap="round"/>
    <g transform="rotate(-18 104 108)"><rect x="100" y="78" width="5" height="42" rx="2.5" fill="#8a6a45"/>
    <rect x="109" y="78" width="5" height="42" rx="2.5" fill="#a37f52"/></g>
    <ellipse cx="106" cy="76" rx="13" ry="9" fill="#fffdf6" stroke="#e8dcc4" stroke-width="2"/>
    <path d="M94 74 Q106 62 118 74 Q106 80 94 74Z" fill="#ff8c5a"/></svg>`;
}

// ---------------- audio (synthesized, mutable) ----------------
const AudioBox = {
  ctx: null, on: true, timer: null, step: 0,
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  tone(freq, t, dur, type, vol) {
    if (!this.ctx) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  },
  pluck(freq) { if (this.ensure()) this.tone(freq, this.ctx.currentTime, 0.5, 'triangle', 0.10); },
  ding() { if (this.ensure()) { const t = this.ctx.currentTime; this.tone(1318, t, .5, 'sine', .14); this.tone(1760, t + .09, .6, 'sine', .12); } },
  coin() { if (this.ensure()) { const t = this.ctx.currentTime; this.tone(988, t, .16, 'square', .05); this.tone(1319, t + .08, .3, 'square', .05); } },
  thud() { if (this.ensure()) this.tone(150, this.ctx.currentTime, .22, 'sine', .16); },
  startMusic() {
    if (!this.on || this.timer) return;
    if (!this.ensure()) return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 783.99, 659.25, 587.33];
    const bass = [261.63, 196, 220, 196];
    this.timer = setInterval(() => {
      if (!this.on || !this.ctx) return;
      const t = this.ctx.currentTime;
      this.tone(scale[this.step % scale.length], t, 0.85, 'triangle', 0.045);
      if (this.step % 4 === 0) this.tone(bass[(this.step / 4) % bass.length], t, 1.6, 'sine', 0.05);
      this.step++;
    }, 620);
  },
  stopMusic() { if (this.timer) { clearInterval(this.timer); this.timer = null; } },
};

// ---------------- progress (localStorage) ----------------
const SAVE_KEY = 'sushi-train-showdown-v1';
let progress = { unlocked: 1, stars: {}, bestEndless: 0, coins: 0, sound: true };
try {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw) progress = Object.assign(progress, JSON.parse(raw));
} catch (e) { /* private mode: play without saving */ }
AudioBox.on = progress.sound !== false;
function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch (e) { /* ignore */ }
}

// ---------------- match state ----------------
const HAND_MAX = 7, BELT_SIZE = 6, DECK_SIZE = 60;
let G = null;            // current match
let shotMode = null;     // 'cover' | 'battle' | 'menu' | 'win' | 'lose' for staged screenshots
let menuReturn = 'title';
let inspectId = 'salmon-nigiri';

function poolFor(stageIdx, endless) {
  const cap = endless ? 8 : stageIdx + 1;
  return DISHES.filter(d => d.unlock <= cap);
}
function buildDeck(stageIdx, endless) {
  const pool = poolFor(stageIdx, endless);
  const deck = [];
  // 60 cards, balanced by family: every order family rides the belt often
  // enough to complete, even when only one dish of that family is unlocked.
  const perCat = {};
  pool.forEach(d => { perCat[d.cat] = (perCat[d.cat] || 0) + 1; });
  const bag = [];
  pool.forEach(d => {
    const copies = Math.max(2, Math.round(10 / perCat[d.cat]));
    for (let i = 0; i < copies; i++) bag.push(d);
  });
  while (deck.length < DECK_SIZE) deck.push({ dish: pick(bag), fresh: 100 });
  return shuffle(deck);
}
function poolCats(stageIdx, endless) {
  // Only families actually riding the belt at this stage (no sashimi until
  // customer 4 unlocks it), so every order is always completable.
  return [...new Set(poolFor(stageIdx, endless).map(d => d.cat))];
}
function makeOrder(customer, stageIdx, endless) {
  const available = poolCats(stageIdx, endless);
  const pref = available.includes(customer.pref) ? customer.pref : pick(available);
  const cats = [pref];
  const rest = shuffle(available.filter(c => c !== pref));
  cats.push(rest[0], rest[1]);
  shuffle(cats);
  const bonusPool = poolFor(stageIdx, endless).filter(d => cats.includes(d.cat));
  return {
    cats, bonus: pick(bonusPool),
    patience: customer.patience, patienceMax: customer.patience,
  };
}
function newMatch(stageIdx, endless) {
  const customer = endless
    ? { name: 'Endless Counter', title: 'Score Attack', pref: pick(CAT_KEYS), target: Infinity, patience: 6, skill: 0.7, skin: '#ffd9b8', hair: '#14555a', shirt: '#f2b705', quote: 'Serve forever!' }
    : CUSTOMERS[stageIdx];
  G = {
    stageIdx, endless, customer,
    deck: buildDeck(stageIdx, endless),
    belt: [], hand: [], rivalHand: [],
    order: makeOrder(customer, stageIdx, endless),
    rivalOrder: makeOrder(customer, stageIdx, endless),
    score: 0, rivalScore: 0, tips: 0, served: 0, rivalServed: 0,
    hearts: 5, turn: 1, maxTurns: endless ? 999 : 14,
    chain: 0, servedLastTurn: false, took: false, discarded: false,
    selected: -1, busy: false, over: false,
    specialCat: pick(poolCats(stageIdx, endless)), event: null, eventTurns: 0,
    msg: customer.quote,
  };
  for (let i = 0; i < BELT_SIZE; i++) G.belt.push(drawCard());
  // Opening hands so the first order is reachable but never already complete.
  for (let i = 0; i < 3; i++) { G.hand.push(drawCard()); G.rivalHand.push(drawCard()); }
  ensureWantedOnBelt();
  return G;
}
function drawCard() {
  if (!G.deck.length) return null;
  const c = G.deck.pop();
  c.fresh = 100;
  return c;
}
const effPrice = card => Math.round(card.dish.price * (0.55 + 0.45 * card.fresh / 100)
  * (card.dish.cat === G.specialCat ? 1.5 : 1));
function matchingCards(hand, order) {
  const used = new Set(), found = [];
  for (const cat of order.cats) {
    let best = -1;
    hand.forEach((c, i) => {
      if (c.dish.cat === cat && !used.has(i) && (best < 0 || effPrice(c) > effPrice(hand[best]))) best = i;
    });
    if (best < 0) return null;
    used.add(best); found.push(best);
  }
  return found;
}
const orderReady = (hand, order) => matchingCards(hand, order) !== null;
function neededCats(hand, order) {
  const have = hand.map(c => c.dish.cat);
  return order.cats.filter(cat => {
    const i = have.indexOf(cat);
    if (i >= 0) { have.splice(i, 1); return false; }
    return true;
  });
}
// Belt guarantee: at the start of the player's turn the belt always carries
// at least one family the current order still wants, so a dry belt can never
// stall a match. The cheapest belt plate swaps back into the deck for it.
function ensureWantedOnBelt() {
  if (!G || G.over) return;
  const need = neededCats(G.hand, G.order);
  if (!need.length || G.belt.some(c => c && need.includes(c.dish.cat))) return;
  const deckAt = G.deck.findIndex(c => need.includes(c.dish.cat));
  if (deckAt < 0) return; // deck exhausted: nothing left to guarantee with
  let slotAt = G.belt.findIndex(c => !c);
  if (slotAt < 0) {
    slotAt = G.belt.reduce((bi, c, i) =>
      (c && (bi < 0 || effPrice(c) < effPrice(G.belt[bi])) ? i : bi), -1);
  }
  if (slotAt < 0) return;
  const [wanted] = G.deck.splice(deckAt, 1);
  wanted.fresh = 100;
  if (G.belt[slotAt]) G.deck.splice(deckAt, 0, G.belt[slotAt]);
  G.belt[slotAt] = wanted;
}

// ---------------- rendering ----------------
function showScreen(name) {
  ['title', 'battle', 'menu', 'result'].forEach(s =>
    $('screen-' + s).classList.toggle('hidden', s !== name));
  window.scrollTo(0, 0);
}
function cardHTML(card, opts) {
  const d = card.dish, tier = tierOf(d.price);
  const eff = G ? effPrice(card) : d.price;
  const special = G && d.cat === G.specialCat;
  const freshCls = card.fresh < 45 ? 'fresh low' : 'fresh';
  return `<span class="band" style="background:${CATS[d.cat].color}">${CATS[d.cat].label}</span>
    ${opts.key ? `<span class="key-badge">${opts.key}</span>` : ''}
    <span class="plate-dot" title="${tierLabel(tier)}"></span>
    <span class="art">${dishArt(d)}</span>
    <span class="dname">${esc(d.name)}</span>
    <span class="price">${yen(eff)}${eff !== d.price ? ` <span class="was">${yen(d.price)}</span>` : ''}${special ? ' <span class="special-pill">★+50%</span>' : ''}</span>
    ${opts.need ? '<span class="need-flag">ORDER NEEDS THIS</span>' : ''}
    <span class="${freshCls}"><i style="width:${card.fresh}%"></i></span>
    <span class="fresh-label">${card.fresh}% fresh · ${tier}</span>`;
}
function miniCardHTML(card) {
  const d = card.dish;
  return `<div class="mini-card tier-${tierOf(d.price)}">
    <div class="band" style="background:${CATS[d.cat].color}">${CATS[d.cat].label}</div>
    <div class="art">${dishArt(d)}</div><div class="dname">${esc(d.name)}</div>
    <div class="price">${yen(G ? effPrice(card) : d.price)}</div></div>`;
}
function orderHTML(order, who, hand, showPatience) {
  const need = neededCats(hand, order);
  const slots = order.cats.map(cat => {
    const have = !need.includes(cat); // order families are always distinct
    const sample = DISHES.find(d => d.cat === cat);
    return `<div class="order-slot ${have ? 'have' : ''}" style="background:${CATS[cat].color}">
      <span class="slot-art">${dishArt(sample)}</span>${CATS[cat].label}
      <span class="tick">${have ? '✓ have' : 'wanted'}</span></div>`;
  }).join('');
  const bonusHave = hand.some(c => c.dish.id === order.bonus.id);
  const pat = showPatience ? `<div class="patience">patience ${order.patience} turn${order.patience === 1 ? '' : 's'}
      <span class="bar"><i style="width:${Math.max(0, order.patience / order.patienceMax * 100)}%"></i></span></div>` : '';
  return `<div class="order-who">${faceArt(who, 'ok')}<span>${esc(who.name)}<br>
      <small style="color:var(--soft)">${esc(who.title || '')}</small></span>
      ${who.target && isFinite(who.target) ? `<span class="target">goal ${yen(who.target)}</span>` : ''}</div>
    <div class="order-slots">${slots}</div>
    <div class="order-bonus ${bonusHave ? 'have' : ''}">★ bonus dish: ${esc(order.bonus.name)} +¥80 ${bonusHave ? '✓' : ''}</div>${pat}`;
}
function floater(text, cls, xPct, yPct) {
  if (shotMode) return;
  const el = document.createElement('div');
  el.className = 'floater ' + (cls || '');
  el.textContent = text;
  el.style.left = (xPct || 46) + '%';
  el.style.top = (yPct || 38) + '%';
  $('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1750);
}

function renderTitle() {
  $('cover-chef').innerHTML = chefArt('you', 'happy');
  // Staged cover belt: six colourful plates, gold in the middle.
  const coverIds = ['salmon-nigiri', 'california-roll', 'tuna-sashimi', 'matcha-pudding', 'dragon-roll', 'genmaicha'];
  const saved = G;
  G = { specialCat: 'sashimi' };
  $('cover-belt').innerHTML = coverIds.map((id, i) => {
    const card = { dish: dishById(id), fresh: [98, 92, 100, 88, 95, 90][i] };
    return `<div class="card tier-${tierOf(card.dish.price)}">${cardHTML(card, { key: i + 1, need: i === 5 })}</div>`;
  }).join('');
  const coverOrder = { cats: ['nigiri', 'maki', 'tea'], bonus: dishById('salmon-nigiri'), patience: 5, patienceMax: 6 };
  $('cover-order').innerHTML = orderHTML(coverOrder, CUSTOMERS[4],
    [{ dish: dishById('salmon-nigiri'), fresh: 98 }, { dish: dishById('california-roll'), fresh: 92 }], true);
  G = saved;
  $('customer-strip').innerHTML = CUSTOMERS.map((c, i) => {
    const locked = i + 1 > progress.unlocked;
    const stars = progress.stars[i] || 0;
    return `<button class="customer-card" data-customer="${i}" ${locked ? 'disabled' : ''}>
      ${faceArt(c, locked ? 'sad' : 'happy')}
      <div class="cname">${i + 1}. ${esc(c.name)}</div>
      <div class="cmeta">${esc(c.title)} · goal ${yen(c.target)}</div>
      <div class="cmeta">loves ${CATS[c.pref].label}</div>
      <div class="stars">${locked ? 'LOCKED' : '★'.repeat(stars) + '☆'.repeat(3 - stars)}</div>
    </button>`;
  }).join('');
  document.querySelectorAll('[data-customer]').forEach(b =>
    b.addEventListener('click', () => startMatch(Number(b.dataset.customer), false)));
  $('btn-sound').textContent = AudioBox.on ? '♪ Music: On' : '♪ Music: Off';
}
function renderBattle() {
  if (!G) return;
  const c = G.customer;
  $('event-strip').textContent = G.event
    ? '✦ ' + G.event.label
    : `Customer ${G.endless ? '∞' : G.stageIdx + 1}/8 · ${c.name} the ${c.title} — “${c.quote}”`;
  $('rival-chef').innerHTML = chefArt('goro', G.rivalScore > G.score ? 'happy' : 'ok')
    + '<div class="chef-name">GORO</div>';
  $('player-chef').innerHTML = chefArt('you', orderReady(G.hand, G.order) ? 'happy' : 'ok')
    + '<div class="chef-name">YOU</div>';
  $('rival-score').textContent = yen(G.rivalScore);
  $('you-score').textContent = yen(G.score);
  $('rival-served').textContent = `served ${G.rivalServed} order${G.rivalServed === 1 ? '' : 's'} · you ${G.served}`;
  $('rival-hand').innerHTML = G.rivalHand.length
    ? G.rivalHand.map(miniCardHTML).join('')
    : '<div class="empty-slot">empty hand</div>';
  $('rival-order').innerHTML = orderHTML(G.rivalOrder,
    { name: 'Goro serves', title: 'rival order', skin: '#e8b088', hair: '#2b2118', shirt: '#3a3a44' },
    G.rivalHand, false);
  $('player-order').innerHTML = orderHTML(G.order, c, G.hand, true);

  const dinner = G.turn > 8;
  const phase = $('phase-chip');
  phase.textContent = dinner ? '☾ DINNER SHIFT — gold plates!' : '☀ LUNCH SHIFT';
  phase.classList.toggle('dinner', dinner);
  $('turn-chip').textContent = G.endless ? `Turn ${G.turn} · endless` : `Turn ${Math.min(G.turn, G.maxTurns)} / ${G.maxTurns}`;
  $('special-chip').textContent = `Today's special: ${CATS[G.specialCat].label} +50%`;
  $('deck-chip').textContent = `deck ${G.deck.length} / 60`;
  $('chain-chip').textContent = `next tip ×${(1 + G.chain * 0.5).toFixed(1)}${G.chain ? ' chain!' : ''}`;
  $('hearts').innerHTML = '♥'.repeat(G.hearts) + `<span class="lost">${'♥'.repeat(5 - G.hearts)}</span>`;
  $('msg').textContent = G.msg || '';
  $('hand-count').textContent = `${G.hand.length} / ${HAND_MAX} cards`;

  const need = neededCats(G.hand, G.order);
  $('belt').innerHTML = G.belt.map((card, i) => {
    if (!card) return '<div class="empty-slot" style="height:100%">belt empty</div>';
    const canTake = !G.busy && !G.over && !G.took && G.hand.length < HAND_MAX;
    return `<button class="card tier-${tierOf(card.dish.price)} ${card.fresh < 45 ? 'stale' : ''}"
      data-belt="${i}" ${canTake ? '' : 'disabled'} aria-label="Take ${esc(card.dish.name)}">
      ${cardHTML(card, { key: i + 1, need: need.includes(card.dish.cat) })}</button>`;
  }).join('');
  document.querySelectorAll('[data-belt]').forEach(b =>
    b.addEventListener('click', () => takePlate(Number(b.dataset.belt))));

  const matchIdx = matchingCards(G.hand, G.order) || [];
  $('player-hand').innerHTML = G.hand.length ? G.hand.map((card, i) =>
    `<button class="card tier-${tierOf(card.dish.price)} ${i === G.selected ? 'selected' : ''}
       ${matchIdx.includes(i) ? 'matches' : ''}" data-hand="${i}" aria-label="Select ${esc(card.dish.name)}">
       ${cardHTML(card, {})}</button>`).join('')
    : '<div class="empty-slot">take a plate from the belt</div>';
  document.querySelectorAll('[data-hand]').forEach(b =>
    b.addEventListener('click', () => { G.selected = Number(b.dataset.hand); AudioBox.pluck(740); renderBattle(); }));

  const ready = orderReady(G.hand, G.order);
  $('btn-serve').disabled = G.busy || G.over || !ready;
  $('btn-serve').classList.toggle('pulse', ready && !G.busy && !G.over);
  $('btn-serve').textContent = ready ? `SERVE ${yen(serveValue(G.hand, G.order, true).total)} ⏎` : 'SERVE ⏎';
  $('btn-discard').disabled = G.busy || G.over || G.discarded || G.selected < 0;
  $('btn-endturn').disabled = G.busy || G.over || !G.took;
  $('belt-hint').textContent = G.over ? ''
    : ready ? 'Order complete! Press SERVE (Enter) for price + tip.'
    : G.took ? 'Plate taken. Serve, discard, or press End Turn (E) — Goro moves next.'
    : G.hand.length >= HAND_MAX ? 'Hand full — serve an order or discard a card (Space).'
    : 'Click a plate (or press 1–6) to take it. Green flags mark what your order needs.';
  updateIntent();
}
function updateIntent() {
  const el = $('rival-intent');
  if (!G || G.over) { el.textContent = ''; return; }
  const myNeed = neededCats(G.hand, G.order);
  const hisNeed = neededCats(G.rivalHand, G.rivalOrder);
  const steal = G.belt.find(c => c && myNeed.includes(c.dish.cat) && !hisNeed.includes(c.dish.cat));
  const wants = G.belt.find(c => c && hisNeed.includes(c.dish.cat));
  el.textContent = steal && G.customer.skill > 0.45
    ? `⚠ Goro eyes your ${steal.dish.name}!`
    : wants ? `Goro wants ${CATS[wants.dish.cat].label}…` : '';
}
function serveValue(hand, order, isPlayer) {
  const idx = matchingCards(hand, order);
  if (!idx) return { total: 0, tip: 0, base: 0, bonus: 0 };
  const base = idx.reduce((s, i) => s + effPrice(hand[i]), 0);
  const bonus = idx.some(i => hand[i].dish.id === order.bonus.id) ? 80 : 0;
  const chainMul = isPlayer ? 1 + G.chain * 0.5 : 1;
  const eventMul = G.event && G.event.id === 'rush' ? 2 : 1;
  const tip = Math.round((base * 0.25 + 40) * chainMul * eventMul);
  return { total: base + bonus + tip, tip, base, bonus };
}
function renderMenu() {
  $('menu-grid').innerHTML = DISHES.map(d => {
    const locked = d.unlock > progress.unlocked && !shotMode;
    const card = { dish: d, fresh: 100 };
    const saved = G; G = { specialCat: '__none__' };
    const inner = cardHTML(card, {});
    G = saved;
    return `<button class="card tier-${tierOf(d.price)} ${locked ? 'locked' : ''} ${d.id === inspectId ? 'inspecting' : ''}"
      data-dish="${d.id}">${inner}${locked ? `<span class="lock-tag">unlock: customer ${d.unlock}</span>` : ''}</button>`;
  }).join('');
  document.querySelectorAll('[data-dish]').forEach(b =>
    b.addEventListener('click', () => { inspectId = b.dataset.dish; AudioBox.pluck(880); renderMenu(); }));
  const d = dishById(inspectId);
  $('inspector').innerHTML = `
    <div class="band" style="background:${CATS[d.cat].color}">${CATS[d.cat].label} · dish check card</div>
    <div class="art">${dishArt(d)}</div><h3>${esc(d.name)}</h3>
    <p class="recipe">${esc(d.recipe)}</p>
    <div class="spec-row"><span>Plate tier</span><b>${tierLabel(tierOf(d.price))}</b></div>
    <div class="spec-row"><span>Menu price</span><b>${yen(d.price)}</b></div>
    <div class="spec-row"><span>Fresh off the belt</span><b>${yen(d.price)} (100%)</b></div>
    <div class="spec-row"><span>After 4 rounds</span><b>${yen(Math.round(d.price * (0.55 + 0.45 * 0.52)))} (52% fresh)</b></div>
    <div class="spec-row"><span>Order bonus dish</span><b>+¥80 when starred</b></div>
    <div class="spec-row"><span>Unlocked by</span><b>Customer ${d.unlock} · ${esc(CUSTOMERS[d.unlock - 1].name)}</b></div>`;
}
function renderResult(win, reason) {
  $('floaters').innerHTML = ''; // no leftover +¥ floaters over the result card
  const c = G.customer;
  const stars = win ? (G.hearts >= 5 ? 3 : G.hearts >= 3 ? 2 : 1) : 0;
  $('result-card').innerHTML = `
    <div class="big-face">${faceArt(c, win ? 'happy' : 'sad')}</div>
    <h2 class="${win ? 'win' : ''}">${win ? 'SERVICE<br>COMPLETE!' : 'CUSTOMER<br>WALKED OUT'}</h2>
    ${win ? `<div class="result-stars">${'★'.repeat(stars)}<span class="off">${'☆'.repeat(3 - stars)}</span></div>` : ''}
    <p class="result-line">You ${yen(G.score)} <span class="vs">vs</span> Goro ${yen(G.rivalScore)}</p>
    <p class="result-sub">${esc(reason)}</p>
    <p class="result-sub">Orders served: ${G.served} · tips earned: ${yen(G.tips)} ·
      hearts left: <span class="result-hearts">${'♥'.repeat(G.hearts)}</span>${G.endless ? ` · endless best: ${yen(progress.bestEndless)}` : ''}</p>
    <div class="result-belt">${['salmon-nigiri', 'dragon-roll', 'tuna-sashimi', 'matcha-pudding', 'california-roll', 'genmaicha']
      .map(id => miniCardHTML({ dish: dishById(id), fresh: 100 })).join('')}</div>
    <div class="result-btns">
      ${win && !G.endless && G.stageIdx < 7 ? `<button class="btn btn-red btn-big" id="btn-next">Next customer: ${esc(CUSTOMERS[G.stageIdx + 1].name)} ▶</button>` : ''}
      <button class="btn btn-green btn-big" id="btn-retry">${G.endless ? '↻ Endless again' : '↻ Retry this customer'}</button>
      <button class="btn btn-cream btn-big" id="btn-home">⌂ Title</button>
    </div>`;
  showScreen('result');
  const next = $('btn-next');
  if (next) next.addEventListener('click', () => startMatch(G.stageIdx + 1, false));
  $('btn-retry').addEventListener('click', () => startMatch(G.stageIdx, G.endless));
  $('btn-home').addEventListener('click', () => { renderTitle(); showScreen('title'); });
}

// ---------------- actions ----------------
function startMatch(stageIdx, endless) {
  rng = mulberry32((Date.now() % 100000000) + stageIdx * 7919);
  newMatch(stageIdx, endless);
  AudioBox.ensure(); AudioBox.startMusic();
  showScreen('battle');
  renderBattle();
}
function takePlate(i) {
  if (!G || G.busy || G.over || G.took) return;
  const card = G.belt[i];
  if (!card || G.hand.length >= HAND_MAX) { AudioBox.thud(); return; }
  G.hand.push(card);
  G.belt[i] = drawCard();
  G.took = true;
  G.selected = G.hand.length - 1;
  G.msg = `Took ${card.dish.name}.`;
  AudioBox.pluck(660 + i * 60);
  renderBattle();
  if (orderReady(G.hand, G.order)) floater('ORDER READY!', 'gold', 40, 30);
}
function serveOrder() {
  if (!G || G.busy || G.over) return;
  const idx = matchingCards(G.hand, G.order);
  if (!idx) { AudioBox.thud(); return; }
  const v = serveValue(G.hand, G.order, true);
  G.hand = G.hand.filter((_, i) => !idx.includes(i));
  G.score += v.total; G.tips += v.tip; G.served++;
  G.chain = G.servedLastTurn || G.chain > 0 ? Math.min(4, G.chain + 1) : 1;
  G.servedLastTurn = true;
  G.selected = G.hand.length ? 0 : -1;
  G.msg = `${G.customer.name} beams! +${yen(v.total)} (tip ${yen(v.tip)}${v.bonus ? ', bonus ¥80' : ''}).`;
  AudioBox.ding(); setTimeout(() => AudioBox.coin(), 160);
  floater(`+${yen(v.tip)} TIP`, '', 42, 34);
  floater(`+${yen(v.total)}`, 'gold', 52, 46);
  $('player-order').classList.remove('serve-flash');
  void $('player-order').offsetWidth;
  $('player-order').classList.add('serve-flash');
  G.order = makeOrder(G.customer, G.stageIdx, G.endless);
  ensureWantedOnBelt();
  renderBattle();
  if (checkEnd()) return;
  if (G.took) endTurn();
}
function discardSelected() {
  if (!G || G.busy || G.over || G.discarded || G.selected < 0 || !G.hand[G.selected]) return;
  const [gone] = G.hand.splice(G.selected, 1);
  G.score += 30; G.discarded = true;
  G.selected = G.hand.length ? Math.min(G.selected, G.hand.length - 1) : -1;
  G.msg = `Sold back ${gone.dish.name} for ¥30.`;
  AudioBox.coin();
  floater('+¥30', 'gold', 58, 52);
  renderBattle();
  checkEnd();
}
function endTurn() {
  if (!G || G.busy || G.over || !G.took) return;
  G.busy = true;
  renderBattle();
  setTimeout(rivalMove, shotMode ? 0 : 680);
}
function rivalServeIfReady() {
  const idx = matchingCards(G.rivalHand, G.rivalOrder);
  if (!idx) return false;
  const v = serveValue(G.rivalHand, G.rivalOrder, false);
  G.rivalHand = G.rivalHand.filter((_, i) => !idx.includes(i));
  G.rivalScore += v.total; G.rivalServed++;
  G.msg = `Goro served an order for ${yen(v.total)}!`;
  floater(`Goro +${yen(v.total)}`, 'bad', 40, 16);
  AudioBox.thud();
  G.rivalOrder = makeOrder(G.customer, G.stageIdx, G.endless);
  return true;
}
function rivalMove() {
  if (!G || G.over) return;
  rivalServeIfReady();
  // A full hand that cannot serve sheds its least useful plate, so Goro
  // can never stall for the rest of the shift.
  if (G.rivalHand.length >= HAND_MAX && !orderReady(G.rivalHand, G.rivalOrder)) {
    const need = neededCats(G.rivalHand, G.rivalOrder);
    let worst = 0;
    G.rivalHand.forEach((c, i) => {
      const junk = !need.includes(c.dish.cat);
      const worstJunk = !need.includes(G.rivalHand[worst].dish.cat);
      if ((junk && !worstJunk) || (junk === worstJunk && effPrice(c) < effPrice(G.rivalHand[worst]))) worst = i;
    });
    G.rivalHand.splice(worst, 1);
    G.rivalScore += 30;
  }
  // Choose a plate: complete own order > steal player's need > priciest, scaled by skill.
  const hisNeed = neededCats(G.rivalHand, G.rivalOrder);
  const myNeed = neededCats(G.hand, G.order);
  const options = G.belt.map((c, i) => ({ c, i })).filter(o => o.c);
  let choice = null;
  if (options.length && G.rivalHand.length < HAND_MAX) {
    const scored = options.map(o => {
      let s = effPrice(o.c) / 100;
      if (hisNeed.includes(o.c.dish.cat)) s += 6;
      if (myNeed.includes(o.c.dish.cat)) s += 4.5 * G.customer.skill;
      if (o.c.dish.id === G.rivalOrder.bonus.id) s += 2;
      return { ...o, s };
    }).sort((a, b) => b.s - a.s);
    // Goro usually grabs a family his own order needs (more so at later
    // customers); skill also governs stealing yours and chasing price.
    const focused = rng() < Math.min(1, G.customer.skill + 0.35);
    choice = ((focused && hisNeed.includes(scored[0].c.dish.cat)) || rng() < G.customer.skill)
      ? scored[0] : pick(scored.slice(0, 3));
    G.rivalHand.push(choice.c);
    G.belt[choice.i] = drawCard();
    if (myNeed.includes(choice.c.dish.cat) && !hisNeed.includes(choice.c.dish.cat)) {
      G.msg = `Goro snatched the ${choice.c.dish.name} you needed!`;
      floater('STOLEN!', 'bad', 46, 30);
    } else {
      G.msg = `Goro took ${choice.c.dish.name}.`;
    }
    AudioBox.pluck(440);
  }
  rivalServeIfReady();
  advanceRound();
}
function advanceRound() {
  // Freshness fades, patience ticks, events rotate, dinner shift enriches the belt.
  G.belt.forEach(c => { if (c) c.fresh = Math.max(25, c.fresh - 12); });
  G.hand.forEach(c => { c.fresh = Math.max(40, c.fresh - 5); });
  G.rivalHand.forEach(c => { c.fresh = Math.max(40, c.fresh - 5); });
  if (!G.servedLastTurn) G.chain = 0;
  G.servedLastTurn = false;
  G.order.patience--;
  if (G.order.patience <= 0) {
    G.hearts--;
    G.msg = `${G.customer.name} waited too long — a heart is lost. New order!`;
    floater('♥ LOST', 'bad', 44, 40);
    AudioBox.thud();
    G.order = makeOrder(G.customer, G.stageIdx, G.endless);
  }
  G.turn++;
  G.took = false; G.discarded = false; G.busy = false;
  if (G.turn > 8 && G.deck.length) {
    // Dinner: swap the cheapest belt plate for a gold one from the deck.
    const goldAt = G.deck.findIndex(c => tierOf(c.dish.price) === 'gold');
    const cheapAt = G.belt.reduce((bi, c, i) =>
      (c && (bi < 0 || effPrice(c) < effPrice(G.belt[bi])) ? i : bi), -1);
    if (goldAt >= 0 && cheapAt >= 0 && rng() < 0.75) {
      const [gold] = G.deck.splice(goldAt, 1);
      gold.fresh = 100;
      G.deck.push(G.belt[cheapAt]);
      G.belt[cheapAt] = gold;
    }
  }
  if (G.turn % 4 === 0) {
    G.event = pick(EVENTS);
    if (G.event.id === 'fresh') G.belt.forEach(c => { if (c) c.fresh = 100; });
    if (G.event.id === 'calm') G.order.patience++;
    if (G.event.id === 'golden') {
      const goldAt = G.deck.findIndex(c => tierOf(c.dish.price) === 'gold');
      if (goldAt >= 0) { const [gold] = G.deck.splice(goldAt, 1); gold.fresh = 100; G.belt[randi(0, 5)] = gold; }
    }
  } else if (G.turn % 4 === 1) {
    G.event = null;
  }
  ensureWantedOnBelt();
  renderBattle();
  checkEnd();
}
function checkEnd() {
  if (!G || G.over) return true;
  const target = G.customer.target;
  let win = null, reason = '';
  if (G.hearts <= 0) { win = false; reason = `${G.customer.name}'s patience ran out. No penalty — retry whenever you like.`; }
  else if (!G.endless && G.score >= target) { win = true; reason = `You hit ${G.customer.name}'s ${yen(target)} goal. The counter applauds!`; }
  else if (!G.endless && G.rivalScore >= target) { win = false; reason = `Goro reached ${yen(target)} first. Grab his needed plates earlier next time.`; }
  else if (!G.endless && G.turn > G.maxTurns) {
    win = G.score >= G.rivalScore;
    reason = G.score === G.rivalScore
      ? 'Dead heat at closing time — the customer sides with you. Service complete!'
      : win ? 'Shift over — you out-served Goro.' : 'Shift over — Goro edged you out.';
  } else if (G.endless && !G.deck.length && G.belt.every(c => !c)) {
    win = G.score > G.rivalScore;
    reason = 'The last plate rode off into the night.';
  }
  if (win === null) return false;
  G.over = true;
  if (G.endless) {
    progress.bestEndless = Math.max(progress.bestEndless, G.score);
  } else if (win) {
    const stars = G.hearts >= 5 ? 3 : G.hearts >= 3 ? 2 : 1;
    progress.stars[G.stageIdx] = Math.max(progress.stars[G.stageIdx] || 0, stars);
    progress.unlocked = Math.max(progress.unlocked, Math.min(8, G.stageIdx + 2));
    progress.coins += G.tips;
  }
  save();
  if (win) { AudioBox.ding(); setTimeout(() => AudioBox.coin(), 220); }
  renderBattle();
  setTimeout(() => renderResult(win, reason), shotMode ? 0 : 750);
  return true;
}

// ---------------- input + boot ----------------
function openMenu(from) {
  menuReturn = from;
  renderMenu();
  showScreen('menu');
}
function bindUI() {
  $('btn-start').addEventListener('click', () => {
    const next = Math.min(progress.unlocked, 8) - 1;
    startMatch(next, false);
  });
  $('btn-endless').addEventListener('click', () => startMatch(7, true));
  $('btn-menu').addEventListener('click', () => openMenu('title'));
  $('btn-battle-menu').addEventListener('click', () => openMenu('battle'));
  $('btn-menu-back').addEventListener('click', () => {
    if (menuReturn === 'battle' && G) { showScreen('battle'); renderBattle(); }
    else { renderTitle(); showScreen('title'); }
  });
  $('btn-help').addEventListener('click', () => $('help-modal').classList.remove('hidden'));
  $('btn-battle-help').addEventListener('click', () => $('help-modal').classList.remove('hidden'));
  $('btn-help-close').addEventListener('click', () => $('help-modal').classList.add('hidden'));
  $('help-modal').addEventListener('click', e => {
    if (e.target === $('help-modal')) $('help-modal').classList.add('hidden');
  });
  $('btn-sound').addEventListener('click', () => {
    AudioBox.on = !AudioBox.on;
    progress.sound = AudioBox.on; save();
    if (AudioBox.on) { AudioBox.ensure(); AudioBox.startMusic(); } else AudioBox.stopMusic();
    renderTitle();
  });
  $('btn-quit').addEventListener('click', () => { G = null; renderTitle(); showScreen('title'); });
  $('btn-serve').addEventListener('click', serveOrder);
  $('btn-discard').addEventListener('click', discardSelected);
  $('btn-endturn').addEventListener('click', endTurn);
  document.addEventListener('keydown', e => {
    if (!$('help-modal').classList.contains('hidden')) {
      if (e.key === 'Escape' || e.key === 'Enter') $('help-modal').classList.add('hidden');
      return;
    }
    const inBattle = !$('screen-battle').classList.contains('hidden');
    if (!inBattle || !G) {
      if (e.key.toLowerCase() === 'm' && $('screen-menu').classList.contains('hidden')) openMenu('title');
      return;
    }
    if (e.key >= '1' && e.key <= '6') takePlate(Number(e.key) - 1);
    else if (e.key === 'Enter') serveOrder();
    else if (e.key === ' ') { e.preventDefault(); discardSelected(); }
    else if (e.key.toLowerCase() === 'e') endTurn();
    else if (e.key === 'ArrowRight' && G.hand.length) { G.selected = (G.selected + 1) % G.hand.length; renderBattle(); }
    else if (e.key === 'ArrowLeft' && G.hand.length) { G.selected = (G.selected - 1 + G.hand.length) % G.hand.length; renderBattle(); }
    else if (e.key.toLowerCase() === 'm') openMenu('battle');
    else if (e.key.toLowerCase() === 'h') $('help-modal').classList.remove('hidden');
  });
  document.addEventListener('pointerdown', () => { AudioBox.ensure(); }, { once: true });
}

// ---------------- staged screenshots (?shot=cover|battle|menu|win|lose) ----------------
// Real renders of the game's own screens with a fixed, readable mid-service state.
function stageShot(name) {
  shotMode = name;
  rng = mulberry32(424242);
  if (name === 'cover') {
    // Mid-campaign state: Aiko (customer 5) is the current customer, so her
    // cover order card, the unlocked strip and Start Service all agree.
    progress.unlocked = Math.max(progress.unlocked, 5);
    progress.stars = { 0: 3, 1: 2, 2: 3, 3: 2 };
    renderTitle(); showScreen('title'); return;
  }
  if (name === 'menu') { inspectId = 'tuna-sashimi'; renderMenu(); showScreen('menu'); return; }
  newMatch(4, false); // Aiko the idol, dinner shift
  const card = (id, fresh) => ({ dish: dishById(id), fresh });
  G.specialCat = 'sashimi';
  G.belt = [card('salmon-nigiri', 96), card('dragon-roll', 88), card('tuna-sashimi', 100),
    card('matcha-pudding', 64), card('shrimp-nigiri', 78), card('genmaicha', 92)];
  G.hand = [card('tuna-nigiri', 94), card('california-roll', 90), card('hojicha', 86),
    card('mochi', 72), card('cucumber-maki', 81)];
  G.rivalHand = [card('yellowtail-sashimi', 89), card('miso-soup', 95),
    card('tamago-nigiri', 68), card('yuzu-sorbet', 83)];
  G.order = { cats: ['nigiri', 'maki', 'tea'], bonus: dishById('tuna-nigiri'), patience: 4, patienceMax: 6 };
  G.rivalOrder = { cats: ['sashimi', 'soup', 'dessert'], bonus: dishById('yellowtail-sashimi'), patience: 5, patienceMax: 6 };
  G.score = 1240; G.rivalScore = 980; G.served = 3; G.rivalServed = 2;
  G.tips = 310; G.hearts = 4; G.turn = 9; G.chain = 2; G.took = true;
  G.deck = G.deck.slice(0, 32); // 12 opening draws + 2 per round for 8 rounds
  G.event = EVENTS[1]; // Golden Hour: dinner-shift event for turn 9
  G.msg = 'Order complete — serve it before Goro steals your salmon!';
  if (name === 'battle') {
    showScreen('battle'); renderBattle();
    const el = document.createElement('div');
    el.className = 'floater';
    el.textContent = '+¥120 TIP';
    el.style.cssText = 'left:58%;top:31.5%;animation:none;opacity:1;';
    $('floaters').appendChild(el);
    return;
  }
  if (name === 'win' || name === 'lose') {
    const win = name === 'win';
    if (win) { G.score = 2160; G.rivalScore = 1320; G.served = 5; G.tips = 480; G.hearts = 5; }
    else { G.score = 940; G.rivalScore = 1740; G.served = 2; G.tips = 150; G.hearts = 2; }
    G.over = true;
    renderResult(win, win
      ? "You hit Aiko's ¥2,100 goal. The counter applauds — and she posts about it!"
      : 'Goro reached the goal first. Grab his needed plates earlier next time.');
  }
}
function boot() {
  bindUI();
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot) { stageShot(shot); return; }
  renderTitle();
  showScreen('title');
}
document.addEventListener('DOMContentLoaded', boot);
