// Emberfall Duels — UI, input, animation and the demo states for screenshots.
import { CARDS, OPPONENTS, SUITS, cardById } from './cards.js';
import { artBackground, cardArt } from './art.js';
import { sfx, toggleMute } from './audio.js';
import {
  aiTakeTurn, attack, canPlay, legalTargets, newDuel, playCard, say, startTurn,
} from './engine.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage');

let opponentIndex = 0;
let beaten = new Set();
let state = null;
let selectedUid = null;
let busy = false;
let justPlayedUid = null;

// ---------- stage scaling ----------
function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${s})`;
  stage.style.marginLeft = `${Math.max(0, (innerWidth - 1280 * s) / 2)}px`;
}
addEventListener('resize', fitStage);
fitStage();

// ---------- drifting embers ----------
for (let i = 0; i < 34; i++) {
  const e = document.createElement('div');
  e.className = 'ember';
  const size = 3 + Math.random() * 6;
  e.style.cssText = `left:${Math.random() * 100}%;bottom:-12px;width:${size}px;height:${size}px;
    animation-duration:${7 + Math.random() * 9}s;animation-delay:${-Math.random() * 12}s`;
  $('embers').appendChild(e);
}

// ---------- card rendering ----------
function cardEl(card, opts = {}) {
  const el = document.createElement('div');
  el.className = `card rarity-${card.rarity}${card.kind === 'spell' ? ' spell' : ''}` +
    (opts.small ? ' small' : '') + (opts.cls ? ` ${opts.cls}` : '');
  const suit = SUITS[card.suit];
  el.innerHTML = `
    <div class="cost" title="Mana cost">${card.cost}</div>
    <div class="cname">${card.name}</div>
    <div class="art" style="background:${artBackground(card)}">
      <span class="suit" style="color:${suit.hue}">${suit.glyph}</span>${cardArt(card)}
    </div>
    <div class="ctext">${card.text}</div>
    ${card.kind === 'spirit' ? `<div class="stats">
      <div class="atk" title="Attack">${opts.atk ?? card.atk}</div>
      <div class="hp${opts.hurt ? ' hurt' : ''}" title="Health">${opts.hp ?? card.hp}</div>
    </div>` : ''}`;
  el.addEventListener('mouseenter', (ev) => showTip(card, ev));
  el.addEventListener('mouseleave', hideTip);
  return el;
}

function showTip(card, ev) {
  const tip = $('tooltip');
  const suit = SUITS[card.suit];
  tip.innerHTML = `<b>${card.name}</b> · ${suit.glyph} ${suit.label}<br>` +
    `${card.rarity} ${card.kind} · cost ${card.cost}` +
    (card.kind === 'spirit' ? ` · ${card.atk} attack / ${card.hp} health` : '') +
    `<br>${card.text}`;
  tip.classList.remove('hidden');
  const r = stage.getBoundingClientRect();
  const scale = r.width / 1280;
  tip.style.left = `${Math.min(1010, (ev.clientX - r.left) / scale + 16)}px`;
  tip.style.top = `${Math.max(8, (ev.clientY - r.top) / scale - 40)}px`;
}
function hideTip() { $('tooltip').classList.add('hidden'); }

function heroBar(el, side, who) {
  const isFoe = who === 'foe';
  const glyph = isFoe ? state.opponent.glyph : '✦';
  const colour = isFoe ? state.opponent.colour : '#ffb84d';
  const title = isFoe ? state.opponent.title : 'Keeper of the Drifting Flames';
  const crystals = Array.from({ length: 10 }, (_, i) =>
    `<div class="crystal${i < side.mana ? ' on' : ''}"></div>`).join('');
  el.innerHTML = `
    <div class="portrait" style="background:radial-gradient(circle at 38% 32%, ${colour}, #2c1c3d 82%)">${glyph}</div>
    <div><div class="hero-name">${side.name}</div><div class="hero-title">${title}</div></div>
    <div class="life-orb"><span class="life-label">LIFE</span>
      <div class="life-num">${Math.max(0, side.life)}</div></div>
    <div class="mana-wrap">
      <div class="mana-text">◆ Mana ${side.mana} / ${side.manaMax}</div>
      <div class="mana-crystals">${crystals}</div>
    </div>
    <div class="deck-pile"><div class="pile"></div>${side.deck.length} in deck</div>`;
  el.classList.toggle('targetable-hero',
    !isFoe ? false : Boolean(selectedUid && legalTargets(state, 'me').face && !busy));
  if (isFoe) el.onclick = () => { if (selectedUid) doAttack(null); };
}

function boardRow(el, side, who) {
  el.innerHTML = '';
  const legal = selectedUid ? legalTargets(state, 'me') : null;
  for (const c of side.board) {
    const card = cardById(c.id);
    const cls = [];
    if (who === 'me' && c.ready && !busy && state.active === 'me') cls.push('ready');
    if (who === 'me' && !c.ready) cls.push('sleeping');
    if (c.uid === selectedUid) cls.push('selected');
    if (who === 'foe' && legal && legal.creatures.includes(c.uid)) cls.push('targetable');
    if (c.uid === justPlayedUid) cls.push('just-played');
    const elCard = cardEl(card, {
      small: true, cls: cls.join(' '), atk: c.atk, hp: c.hp, hurt: c.hp < c.maxHp,
    });
    elCard.dataset.uid = c.uid;
    if (who === 'me' && !c.ready && state.active === 'me') {
      const z = document.createElement('span');
      z.className = 'zzz'; z.textContent = 'z z';
      elCard.appendChild(z);
    }
    elCard.onclick = () => onBoardClick(who, c);
    el.appendChild(elCard);
  }
}

function render() {
  if (!state) return;
  heroBar($('foe-bar'), state.foe, 'foe');
  heroBar($('my-bar'), state.me, 'me');

  const foeHand = $('foe-hand');
  foeHand.innerHTML = '';
  for (const _ of state.foe.hand) {
    const back = document.createElement('div');
    back.className = 'card back';
    back.innerHTML = '<span class="flame-mark">◆</span>';
    back.title = `${state.opponent.name} holds ${state.foe.hand.length} cards`;
    foeHand.appendChild(back);
  }

  boardRow($('foe-board'), state.foe, 'foe');
  boardRow($('my-board'), state.me, 'me');

  const myHand = $('my-hand');
  myHand.innerHTML = '';
  state.me.hand.forEach((id, i) => {
    const card = cardById(id);
    const playable = state.active === 'me' && !busy && canPlay(state, 'me', i);
    const el = cardEl(card, {
      cls: playable ? 'playable' : (card.cost > state.me.mana ? 'unaffordable' : ''),
    });
    el.title = `Press ${i + 1} or click to play`;
    el.onclick = () => doPlay(i);
    myHand.appendChild(el);
  });

  const banner = $('turn-banner');
  banner.textContent = state.over
    ? (state.over === 'win' ? 'Victory!' : 'Defeat')
    : state.active === 'me' ? `Your turn · Round ${state.turn}` : `${state.opponent.name} is thinking…`;
  banner.classList.toggle('foe', state.active !== 'me');
  $('end-turn').disabled = busy || state.active !== 'me' || Boolean(state.over);

  $('ladder').innerHTML = OPPONENTS.map((o, i) => `
    <div class="rung${i === opponentIndex ? ' current' : ''}${beaten.has(o.id) ? ' beaten' : ''}">
      <span class="dot">${beaten.has(o.id) ? '✓' : i + 1}</span>
      <span>${o.name}<br><small>${o.title}</small></span>
    </div>`).join('');

  const log = $('log');
  log.innerHTML = state.log.slice(-40)
    .map((l) => `<div class="${l.who}">${l.text}</div>`).join('');
  log.scrollTop = log.scrollHeight;
  justPlayedUid = null;
}

// ---------- floaters & event animation ----------
function floaterAt(el, text, cls = '') {
  if (!el) return;
  const r = el.getBoundingClientRect();
  const sr = stage.getBoundingClientRect();
  const scale = sr.width / 1280;
  const f = document.createElement('div');
  f.className = `floater ${cls}`;
  f.textContent = text;
  f.style.left = `${(r.left + r.width / 2 - sr.left) / scale}px`;
  f.style.top = `${(r.top + r.height / 2 - sr.top) / scale}px`;
  $('floaters').appendChild(f);
  setTimeout(() => f.remove(), 1100);
}
const boardEl = (uid) => document.querySelector(`.card[data-uid="${uid}"]`);

function animateEvents(events) {
  for (const ev of events || []) {
    if (ev.type === 'face') {
      const bar = ev.who === 'foe' ? $('foe-bar') : $('my-bar');
      bar.classList.remove('shake'); void bar.offsetWidth; bar.classList.add('shake');
      floaterAt(bar.querySelector('.life-num'), `-${ev.amount}`);
      sfx.hurt();
    } else if (ev.type === 'clash') {
      floaterAt(boardEl(ev.uid), `-${ev.amount}`);
      sfx.attack();
    } else if (ev.type === 'attack') {
      const el = boardEl(ev.uid);
      if (el) {
        el.style.setProperty('--lunge', ev.who === 'me' ? '-38px' : '38px');
        el.classList.add('lunging');
      }
    } else if (ev.type === 'heal') {
      floaterAt((ev.who === 'me' ? $('my-bar') : $('foe-bar')).querySelector('.life-num'),
        `+${ev.amount}`, 'heal');
      sfx.heal();
    } else if (ev.type === 'buff') {
      floaterAt(ev.who === 'me' ? $('my-board') : $('foe-board'), 'Kindled!', 'info');
      sfx.spell();
    } else if (ev.type === 'rain') {
      floaterAt(ev.who === 'me' ? $('my-board') : $('foe-board'), 'Ember Rain!', 'info');
      sfx.spell();
    } else if (ev.type === 'death') {
      sfx.death();
    } else if (ev.type === 'play') sfx.play();
    else if (ev.type === 'spell') sfx.spell();
    else if (ev.type === 'draw') sfx.draw();
  }
}

// ---------- player actions ----------
function afterAction(events) {
  render();
  animateEvents(events);
  if (state.over) setTimeout(showEnd, 750);
}

function doPlay(i) {
  if (busy || !state || state.active !== 'me' || state.over) return;
  if (!canPlay(state, 'me', i)) { sfx.error(); return; }
  selectedUid = null;
  const before = new Set(state.me.board.map((c) => c.uid));
  const events = playCard(state, 'me', i);
  const fresh = state.me.board.find((c) => !before.has(c.uid));
  if (fresh) justPlayedUid = fresh.uid;
  afterAction(events);
}

function onBoardClick(who, creature) {
  if (busy || !state || state.active !== 'me' || state.over) return;
  if (who === 'me') {
    if (!creature.ready) { sfx.error(); return; }
    selectedUid = selectedUid === creature.uid ? null : creature.uid;
    sfx.draw();
    render();
  } else if (selectedUid) {
    doAttack(creature.uid);
  }
}

function doAttack(targetUid) {
  if (!selectedUid || busy) return;
  const events = attack(state, 'me', selectedUid, targetUid);
  if (!events) { sfx.error(); return; }
  selectedUid = null;
  afterAction(events);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function endTurn() {
  if (busy || !state || state.active !== 'me' || state.over) return;
  busy = true;
  selectedUid = null;
  sfx.turn();
  render();
  await sleep(620);
  const events = aiTakeTurn(state);
  render();
  animateEvents(events);
  if (state.over) { busy = false; setTimeout(showEnd, 800); return; }
  await sleep(950);
  startTurn(state, 'me');
  say(state, 'sys', `— Round ${state.turn}: your move. —`);
  busy = false;
  sfx.turn();
  render();
  if (state.over) setTimeout(showEnd, 600);
}
$('end-turn').onclick = endTurn;

// ---------- screens ----------
function startDuel(index) {
  opponentIndex = index;
  state = newDuel(OPPONENTS[index]);
  selectedUid = null;
  busy = false;
  startTurn(state, 'me');
  say(state, 'foe', `“${OPPONENTS[index].taunt}”`);
  say(state, 'sys', `Duel vs ${OPPONENTS[index].name} — first to snuff the other's lantern.`);
  $('title-screen').classList.add('hidden');
  $('end-screen').classList.add('hidden');
  $('table').classList.remove('hidden');
  render();
}

function showEnd() {
  const won = state.over === 'win';
  if (won) { beaten.add(state.opponent.id); sfx.win(); } else sfx.lose();
  const screen = $('end-screen');
  screen.classList.toggle('loss', !won);
  $('end-title').textContent = won ? 'Victory!' : 'Defeat';
  $('end-kicker').textContent = won ? 'THE RIVAL LANTERN GUTTERS OUT' : 'YOUR LANTERN GUTTERS OUT';
  $('end-text').textContent = won ? state.opponent.winLine : state.opponent.loseLine;
  const showcase = won
    ? ['phoenix-warden', 'mother-of-embers', 'grand-illumination']
    : ['moth-lantern', 'pond-wisp', 'lantern-oil'];
  $('end-art').innerHTML = '';
  for (const id of showcase) $('end-art').appendChild(cardEl(cardById(id), { small: true }));
  $('end-stats').innerHTML = `
    <div><b>${state.stats.turns}</b>rounds</div>
    <div><b>${state.stats.played}</b>cards played</div>
    <div><b>${state.stats.damage}</b>damage dealt</div>
    <div><b>${Math.max(0, state.me.life)}</b>life remaining</div>`;
  const hasNext = won && opponentIndex < OPPONENTS.length - 1;
  $('next-btn').style.display = hasNext ? '' : 'none';
  if (won && !hasNext) $('end-text').textContent += ' You are the Emberfall Champion!';
  screen.classList.remove('hidden');
  render();
}

$('next-btn').onclick = () => startDuel(opponentIndex + 1);
$('rematch-btn').onclick = () => startDuel(opponentIndex);
$('menu-btn').onclick = () => {
  $('end-screen').classList.add('hidden');
  $('table').classList.add('hidden');
  $('title-screen').classList.remove('hidden');
  renderTitle();
};
$('start-btn').onclick = () => { sfx.play(); startDuel(opponentIndex); };
$('help-close').onclick = () => $('help').classList.add('hidden');

function renderTitle() {
  const wrap = $('title-cards');
  wrap.innerHTML = '';
  for (const id of ['ash-fox', 'mother-of-embers', 'ember-rain']) {
    wrap.appendChild(cardEl(cardById(id)));
  }
  $('opponent-pick').innerHTML = '';
  OPPONENTS.forEach((o, i) => {
    const b = document.createElement('button');
    b.className = `opp-btn${i === opponentIndex ? ' picked' : ''}`;
    b.innerHTML = `${o.glyph} ${o.name} ${beaten.has(o.id) ? '✓' : ''}
      <small>${o.title} · ${o.life} life</small>`;
    b.onclick = () => { opponentIndex = i; sfx.draw(); renderTitle(); };
    $('opponent-pick').appendChild(b);
  });
}
renderTitle();

// ---------- keyboard ----------
addEventListener('keydown', (ev) => {
  if (ev.key === 'h' || ev.key === 'H') { $('help').classList.toggle('hidden'); return; }
  if (ev.key === 'm' || ev.key === 'M') {
    floaterAt($('brand'), toggleMute() ? 'Muted' : 'Sound on', 'info');
    return;
  }
  if (!$('title-screen').classList.contains('hidden')) {
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); startDuel(opponentIndex); }
    return;
  }
  if (!state) return;
  if (ev.key === ' ') { ev.preventDefault(); endTurn(); }
  else if (ev.key >= '1' && ev.key <= '7') doPlay(Number(ev.key) - 1);
  else if (ev.key === 'r' || ev.key === 'R') startDuel(opponentIndex);
  else if (ev.key === 'Escape') { selectedUid = null; render(); }
});

// ---------- deterministic demo states (also used for screenshots) ----------
function demoState(kind) {
  if (kind === 'title') { renderTitle(); return; }
  startDuel(kind === 'loss' ? 2 : 1);
  // A rich mid-duel: both boards populated, hands full, mana mid-game.
  const put = (side, id, atk, hp, ready = true) => {
    const card = cardById(id);
    state[side].board.push({
      uid: 9000 + state[side].board.length + (side === 'foe' ? 100 : 0),
      id, atk: atk ?? card.atk, hp: hp ?? card.hp, maxHp: card.hp,
      ready, guard: card.text.includes('<b>Guard</b>'), fresh: false,
    });
  };
  state.turn = 7; state.stats = { played: 11, damage: 16, turns: 7 };
  state.me.life = kind === 'loss' ? 0 : 21;
  state.foe.life = kind === 'win' ? 0 : 17;
  state.me.manaMax = state.me.mana = 6;
  state.foe.manaMax = 6; state.foe.mana = 2;
  state.me.hand = ['gale-dancer', 'ember-rain', 'moss-golem', 'spark-bolt', 'phoenix-warden'];
  state.foe.hand = ['tide-serpent', 'kindling', 'storm-heron', 'lantern-oil'];
  put('foe', 'ember-knight'); put('foe', 'tide-serpent', 5, 3); put('foe', 'moth-lantern');
  put('me', 'ash-fox'); put('me', 'moss-golem', 2, 4); put('me', 'storm-heron');
  state.log = [
    { who: 'foe', text: `“${state.opponent.taunt}”` },
    { who: 'me', text: 'You, Lantern-Keeper plays Ash Fox.' },
    { who: 'foe', text: `${state.opponent.name} plays Ember Knight.` },
    { who: 'me', text: 'Storm Heron clashes with Tide Serpent.' },
    { who: 'sys', text: '— Round 7: your move. —' },
  ];
  selectedUid = state.me.board[0].uid;
  render();
  if (kind === 'win' || kind === 'loss') {
    state.over = kind;
    beaten = kind === 'win' ? new Set(['pippa', 'brine']) : new Set(['pippa']);
    showEnd();
  }
}

const shot = new URLSearchParams(location.search).get('shot')
  || (location.hash.startsWith('#shot=') ? location.hash.slice(6) : null);
if (shot) demoState(shot);
