// Emberfall Duels — the card pool and the three rival lantern-keepers.
// Suits are the four flame courts: Ember, Tide, Gale and Root.

export const SUITS = {
  ember: { glyph: '◆', label: 'Ember Court', hue: '#ff8c3b', deep: '#8c3a10' },
  tide:  { glyph: '●', label: 'Tide Court',  hue: '#4db8e8', deep: '#14506e' },
  gale:  { glyph: '▲', label: 'Gale Court',  hue: '#b79ae0', deep: '#4a2b78' },
  root:  { glyph: '■', label: 'Root Court',  hue: '#7fd79a', deep: '#1f5c33' },
};

// kind: 'spirit' (creature) or 'spell'. fx runs in engine.js by name.
export const CARDS = [
  { id: 'cinder-sprite', name: 'Cinder Sprite', cost: 1, atk: 2, hp: 1, suit: 'ember',
    rarity: 'common', kind: 'spirit', art: 'sprite',
    text: 'A giggling spark with somewhere to be.' },
  { id: 'moth-lantern', name: 'Moth Lantern', cost: 1, atk: 1, hp: 2, suit: 'gale',
    rarity: 'common', kind: 'spirit', art: 'moth',
    text: '<b>Swift</b> — may attack the turn it arrives.' },
  { id: 'pond-wisp', name: 'Pond Wisp', cost: 2, atk: 2, hp: 3, suit: 'tide',
    rarity: 'common', kind: 'spirit', art: 'wisp',
    text: 'It hums lullabies to sleeping koi.' },
  { id: 'ash-fox', name: 'Ash Fox', cost: 2, atk: 3, hp: 2, suit: 'ember',
    rarity: 'common', kind: 'spirit', art: 'fox',
    text: '<b>Swift</b> — may attack the turn it arrives.' },
  { id: 'moss-golem', name: 'Moss Golem', cost: 3, atk: 2, hp: 6, suit: 'root',
    rarity: 'common', kind: 'spirit', art: 'golem',
    text: '<b>Guard</b> — rivals must attack it first.' },
  { id: 'storm-heron', name: 'Storm Heron', cost: 3, atk: 4, hp: 3, suit: 'gale',
    rarity: 'common', kind: 'spirit', art: 'heron',
    text: 'It fishes for lightning and rarely misses.' },
  { id: 'ember-knight', name: 'Ember Knight', cost: 4, atk: 4, hp: 5, suit: 'ember',
    rarity: 'rare', kind: 'spirit', art: 'knight',
    text: '<b>Guard</b> — rivals must attack it first.' },
  { id: 'tide-serpent', name: 'Tide Serpent', cost: 4, atk: 5, hp: 4, suit: 'tide',
    rarity: 'rare', kind: 'spirit', art: 'serpent',
    text: 'The river remembers every duel.' },
  { id: 'gale-dancer', name: 'Gale Dancer', cost: 5, atk: 5, hp: 5, suit: 'gale',
    rarity: 'rare', kind: 'spirit', art: 'dancer',
    text: '<b>Swift</b> — may attack the turn it arrives.' },
  { id: 'root-elder', name: 'Root Elder', cost: 6, atk: 5, hp: 9, suit: 'root',
    rarity: 'epic', kind: 'spirit', art: 'elder',
    text: '<b>Guard</b>. Older than the festival itself.' },
  { id: 'phoenix-warden', name: 'Phoenix Warden', cost: 7, atk: 7, hp: 7, suit: 'ember',
    rarity: 'epic', kind: 'spirit', art: 'phoenix',
    text: '<b>Swift</b>. Keeper of the first flame.' },
  { id: 'mother-of-embers', name: 'Mother of Embers', cost: 9, atk: 10, hp: 10, suit: 'ember',
    rarity: 'legendary', kind: 'spirit', art: 'mother',
    text: '<b>Guard</b>. Every lantern bows as she passes.' },
  { id: 'spark-bolt', name: 'Spark Bolt', cost: 1, suit: 'ember', rarity: 'common',
    kind: 'spell', art: 'bolt', fx: 'bolt',
    text: 'Deal <b>2 damage</b> to the rival keeper.' },
  { id: 'kindling', name: 'Kindling', cost: 2, suit: 'root', rarity: 'common',
    kind: 'spell', art: 'kindle', fx: 'kindle',
    text: 'Give your spirits <b>+1/+1</b>.' },
  { id: 'lantern-oil', name: 'Lantern Oil', cost: 2, suit: 'tide', rarity: 'common',
    kind: 'spell', art: 'oil', fx: 'oil',
    text: 'Restore <b>6 life</b> to your lantern.' },
  { id: 'festival-drum', name: 'Festival Drum', cost: 3, suit: 'gale', rarity: 'rare',
    kind: 'spell', art: 'drum', fx: 'drum',
    text: 'Draw <b>2 cards</b>.' },
  { id: 'ember-rain', name: 'Ember Rain', cost: 4, suit: 'ember', rarity: 'rare',
    kind: 'spell', art: 'rain', fx: 'rain',
    text: 'Deal <b>2 damage</b> to every rival spirit.' },
  { id: 'grand-illumination', name: 'Grand Illumination', cost: 6, suit: 'gale',
    rarity: 'epic', kind: 'spell', art: 'grand', fx: 'grand',
    text: 'Your spirits gain <b>+2/+2</b>. Draw a card.' },
];

export const cardById = (id) => CARDS.find((c) => c.id === id);
export const hasSwift = (c) => c.text.includes('<b>Swift</b>');
export const hasGuard = (c) => c.text.includes('<b>Guard</b>');

// A 26-card deck: two copies of the commons, one of the rest, tuned by flavour.
export function buildDeck(flavour = 'balanced') {
  const ids = [];
  for (const c of CARDS) {
    const copies = c.rarity === 'common' ? 2 : 1;
    for (let i = 0; i < copies; i++) ids.push(c.id);
  }
  if (flavour === 'gentle') {
    // Pippa leaves her biggest spirits at home.
    return ids.filter((id) => cardById(id).cost <= 6);
  }
  if (flavour === 'fierce') {
    ids.push('ember-knight', 'gale-dancer', 'spark-bolt');
  }
  return ids;
}

export const OPPONENTS = [
  { id: 'pippa', name: 'Pippa Wick', title: 'Apprentice of the Paper Lanterns',
    glyph: '✿', colour: '#e88bb0', life: 26, deck: 'gentle', brains: 0.35,
    taunt: 'Careful — my moths bite! Well. Nibble.',
    winLine: 'You snuffed Pippa’s lantern. She applauds anyway.',
    loseLine: 'Pippa’s paper lanterns outshone yours this time.' },
  { id: 'brine', name: 'Captain Brine', title: 'Keeper of the Harbour Lights',
    glyph: '⚓', colour: '#4db8e8', life: 30, deck: 'balanced', brains: 0.65,
    taunt: 'Thirty years I’ve kept these lights. Come and try.',
    winLine: 'Captain Brine salutes as his harbour lights dim.',
    loseLine: 'The harbour lights burn on. Yours does not.' },
  { id: 'cinder', name: 'Mother Cinder', title: 'First Keeper of Emberfall',
    glyph: '♛', colour: '#ff8c3b', life: 34, deck: 'fierce', brains: 0.92,
    taunt: 'Child, I lit the first lantern. Show me your flame.',
    winLine: 'Mother Cinder bows. Emberfall has a new champion!',
    loseLine: 'Mother Cinder tends your embers with a gentle hand.' },
];
