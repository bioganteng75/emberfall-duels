// Emberfall Duels — pure duel rules. No DOM here: the UI renders state,
// and these functions are unit-testable in Node.
import { buildDeck, cardById, hasGuard, hasSwift } from './cards.js';

export const MAX_BOARD = 5;
export const MAX_HAND = 8;
export const MAX_MANA = 10;

let uidCounter = 1;

export function shuffled(ids, rng = Math.random) {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeSide(name, life, flavour, rng) {
  return {
    name, life, maxLife: life,
    deck: shuffled(buildDeck(flavour), rng),
    hand: [], board: [],
    mana: 0, manaMax: 0, fatigue: 0,
  };
}

export function newDuel(opponent, rng = Math.random) {
  const state = {
    opponent,
    me: makeSide('You, Lantern-Keeper', 30, 'balanced', rng),
    foe: makeSide(opponent.name, opponent.life, opponent.deck, rng),
    turn: 0, active: 'me', over: null,
    stats: { played: 0, damage: 0, turns: 0 },
    log: [],
  };
  for (let i = 0; i < 4; i++) drawCard(state, 'me');
  for (let i = 0; i < 4; i++) drawCard(state, 'foe');
  return state;
}

export function say(state, who, text) {
  state.log.push({ who, text });
  if (state.log.length > 80) state.log.shift();
}

export function drawCard(state, who) {
  const side = state[who];
  if (side.deck.length === 0) {
    side.fatigue += 1;
    side.life -= side.fatigue;
    say(state, 'sys', `${side.name} has no cards — fatigue burns for ${side.fatigue}!`);
    checkOver(state);
    return null;
  }
  const id = side.deck.pop();
  if (side.hand.length >= MAX_HAND) {
    say(state, 'sys', `${cardById(id).name} burns away — hand is full.`);
    return null;
  }
  side.hand.push(id);
  return id;
}

export function startTurn(state, who) {
  const side = state[who];
  state.active = who;
  if (who === 'me') { state.turn += 1; state.stats.turns = state.turn; }
  side.manaMax = Math.min(MAX_MANA, side.manaMax + 1);
  side.mana = side.manaMax;
  for (const c of side.board) c.ready = true;
  drawCard(state, who);
}

export function canPlay(state, who, handIndex) {
  const side = state[who];
  const card = cardById(side.hand[handIndex]);
  if (!card || state.over) return false;
  if (card.cost > side.mana) return false;
  if (card.kind === 'spirit' && side.board.length >= MAX_BOARD) return false;
  return true;
}

// Returns an event list the UI animates: [{type, ...}]
export function playCard(state, who, handIndex) {
  const side = state[who];
  const other = state[who === 'me' ? 'foe' : 'me'];
  if (!canPlay(state, who, handIndex)) return null;
  const [id] = side.hand.splice(handIndex, 1);
  const card = cardById(id);
  side.mana -= card.cost;
  if (who === 'me') state.stats.played += 1;
  const events = [{ type: card.kind === 'spell' ? 'spell' : 'play', who, card }];
  say(state, who, `${side.name} plays ${card.name}.`);

  if (card.kind === 'spirit') {
    side.board.push({
      uid: uidCounter++, id, atk: card.atk, hp: card.hp, maxHp: card.hp,
      ready: hasSwift(card), guard: hasGuard(card), fresh: true,
    });
    return events;
  }

  switch (card.fx) {
    case 'bolt':
      other.life -= 2;
      if (who === 'me') state.stats.damage += 2;
      events.push({ type: 'face', who: who === 'me' ? 'foe' : 'me', amount: 2 });
      break;
    case 'kindle':
      for (const c of side.board) { c.atk += 1; c.hp += 1; c.maxHp += 1; }
      events.push({ type: 'buff', who });
      break;
    case 'oil':
      side.life = Math.min(side.maxLife, side.life + 6);
      events.push({ type: 'heal', who, amount: 6 });
      break;
    case 'drum':
      drawCard(state, who); drawCard(state, who);
      events.push({ type: 'draw', who });
      break;
    case 'rain':
      for (const c of other.board) c.hp -= 2;
      events.push({ type: 'rain', who: who === 'me' ? 'foe' : 'me' });
      sweepDead(state, events);
      break;
    case 'grand':
      for (const c of side.board) { c.atk += 2; c.hp += 2; c.maxHp += 2; }
      drawCard(state, who);
      events.push({ type: 'buff', who });
      break;
  }
  checkOver(state);
  return events;
}

export function legalTargets(state, who) {
  const other = state[who === 'me' ? 'foe' : 'me'];
  const guards = other.board.filter((c) => c.guard);
  return {
    creatures: (guards.length ? guards : other.board).map((c) => c.uid),
    face: guards.length === 0,
  };
}

// targetUid null = attack the keeper directly.
export function attack(state, who, attackerUid, targetUid) {
  const side = state[who];
  const otherKey = who === 'me' ? 'foe' : 'me';
  const other = state[otherKey];
  const attacker = side.board.find((c) => c.uid === attackerUid);
  if (!attacker || !attacker.ready || state.over) return null;
  const legal = legalTargets(state, who);
  const events = [{ type: 'attack', who, uid: attackerUid, targetUid }];
  attacker.ready = false;

  if (targetUid === null) {
    if (!legal.face) return null;
    other.life -= attacker.atk;
    if (who === 'me') state.stats.damage += attacker.atk;
    say(state, who, `${cardById(attacker.id).name} strikes ${other.name} for ${attacker.atk}!`);
    events.push({ type: 'face', who: otherKey, amount: attacker.atk });
  } else {
    if (!legal.creatures.includes(targetUid)) return null;
    const defender = other.board.find((c) => c.uid === targetUid);
    defender.hp -= attacker.atk;
    attacker.hp -= defender.atk;
    say(state, who,
      `${cardById(attacker.id).name} clashes with ${cardById(defender.id).name}.`);
    events.push({ type: 'clash', uid: targetUid, amount: attacker.atk });
    sweepDead(state, events);
  }
  checkOver(state);
  return events;
}

function sweepDead(state, events) {
  for (const key of ['me', 'foe']) {
    const dead = state[key].board.filter((c) => c.hp <= 0);
    for (const c of dead) {
      say(state, 'sys', `${cardById(c.id).name} gutters out.`);
      events.push({ type: 'death', who: key, uid: c.uid });
    }
    state[key].board = state[key].board.filter((c) => c.hp > 0);
  }
}

export function checkOver(state) {
  if (state.over) return state.over;
  if (state.foe.life <= 0) state.over = 'win';
  else if (state.me.life <= 0) state.over = 'loss';
  return state.over;
}

// ---- the rival's brain: greedy, with a little personality per keeper ----
export function aiTakeTurn(state, rng = Math.random) {
  const events = [];
  const brains = state.opponent.brains;
  startTurn(state, 'foe');
  if (state.over) return events;

  // Play cards: biggest affordable first, spells when they make sense.
  let guard = 12;
  while (guard-- > 0 && !state.over) {
    const options = state.foe.hand
      .map((id, i) => ({ card: cardById(id), i }))
      .filter(({ i }) => canPlay(state, 'foe', i))
      .filter(({ card }) => spellWorthIt(state, card))
      .sort((a, b) => b.card.cost - a.card.cost);
    if (!options.length) break;
    const pick = rng() < brains ? options[0] : options[Math.floor(rng() * options.length)];
    const ev = playCard(state, 'foe', pick.i);
    if (!ev) break;
    events.push(...ev);
  }

  // Attack: trade up when smart, go face when the coast is clear.
  for (const c of [...state.foe.board]) {
    if (state.over || !c.ready) continue;
    const legal = legalTargets(state, 'foe');
    let target = null;
    if (legal.creatures.length) {
      const targets = legal.creatures
        .map((uid) => state.me.board.find((x) => x.uid === uid));
      const killable = targets.filter((t) => t.hp <= c.atk);
      const threat = [...targets].sort((a, b) => b.atk - a.atk)[0];
      if (!legal.face) target = (killable[0] || threat).uid;
      else if (rng() < brains && killable.length && c.hp > killable[0].atk) {
        target = killable.sort((a, b) => b.atk - a.atk)[0].uid;
      } else if (state.me.life <= c.atk) target = null; // lethal: face
      else if (rng() < brains * 0.45 && threat.atk >= 4) target = threat.uid;
    }
    const ev = attack(state, 'foe', c.uid, target);
    if (ev) events.push(...ev);
  }
  return events;
}

function spellWorthIt(state, card) {
  if (card.kind !== 'spell') return true;
  switch (card.fx) {
    case 'kindle': case 'grand': return state.foe.board.length >= 2;
    case 'rain': return state.me.board.length >= 2;
    case 'oil': return state.foe.life <= state.foe.maxLife - 5;
    default: return true;
  }
}
