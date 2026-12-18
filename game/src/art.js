// Procedural SVG portraits for every card — shapes only, no image files.
import { SUITS } from './cards.js';

const flame = (x, y, s, fill) =>
  `<path d="M${x} ${y - 16 * s} Q${x + 11 * s} ${y - 2 * s} ${x + 6 * s} ${y + 9 * s}
     Q${x} ${y + 16 * s} ${x - 6 * s} ${y + 9 * s} Q${x - 11 * s} ${y - 2 * s} ${x} ${y - 16 * s}Z"
     fill="${fill}"/>`;
const eye = (x, y) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#2a1a10"/>`;
const wing = (x, y, flip, fill) =>
  `<path d="M${x} ${y} Q${x + 26 * flip} ${y - 20} ${x + 30 * flip} ${y + 4}
     Q${x + 14 * flip} ${y + 2} ${x} ${y + 10}Z" fill="${fill}" opacity=".85"/>`;

const DRAW = {
  sprite: (s) => flame(30, 32, 1.5, s.hue) + flame(30, 36, 0.9, '#fff3c4') + eye(25, 34) + eye(35, 34),
  moth: (s) => wing(28, 30, -1, s.hue) + wing(32, 30, 1, s.hue) +
    `<ellipse cx="30" cy="34" rx="6" ry="13" fill="${s.deep}"/>` + flame(30, 16, 0.7, '#ffd98a') + eye(27, 26) + eye(33, 26),
  wisp: (s) => `<circle cx="30" cy="30" r="17" fill="${s.hue}" opacity=".8"/>` +
    `<circle cx="30" cy="30" r="10" fill="#eaf6ff"/>` + eye(26, 29) + eye(34, 29) +
    `<path d="M12 52 Q21 46 30 52 Q39 58 48 52" stroke="${s.hue}" stroke-width="3.5" fill="none"/>`,
  fox: (s) => `<path d="M14 14 L26 26 L34 26 L46 14 L44 38 Q30 52 16 38Z" fill="${s.hue}"/>` +
    `<path d="M21 38 Q30 50 39 38 Q30 44 21 38Z" fill="#fff3d6"/>` + eye(23, 32) + eye(37, 32) +
    `<circle cx="30" cy="41" r="2.6" fill="#2a1a10"/>`,
  golem: (s) => `<rect x="14" y="18" width="32" height="30" rx="9" fill="${s.deep}"/>` +
    `<rect x="8" y="26" width="10" height="20" rx="5" fill="${s.hue}"/>` +
    `<rect x="42" y="26" width="10" height="20" rx="5" fill="${s.hue}"/>` +
    `<circle cx="23" cy="32" r="3" fill="#d8ffd8"/><circle cx="37" cy="32" r="3" fill="#d8ffd8"/>` +
    `<path d="M20 18 Q24 6 32 12 Q40 4 42 16" stroke="${s.hue}" stroke-width="4" fill="none"/>`,
  heron: (s) => `<path d="M18 50 Q26 30 40 20 L50 14 L42 26 Q34 40 34 50Z" fill="${s.hue}"/>` +
    wing(28, 38, -1, s.deep) + eye(41, 21) +
    `<path d="M26 52 L24 58 M34 52 L36 58" stroke="${s.deep}" stroke-width="3"/>`,
  knight: (s) => `<path d="M30 6 L44 16 L42 40 Q30 52 18 40 L16 16Z" fill="${s.hue}"/>` +
    `<rect x="21" y="24" width="18" height="5" rx="2.5" fill="#2a1a10"/>` +
    flame(30, 42, 0.65, '#fff3c4') + `<path d="M30 6 Q38 -2 46 4" stroke="#ffd98a" stroke-width="4" fill="none"/>`,
  serpent: (s) => `<path d="M10 48 Q22 30 34 42 Q46 54 50 34" stroke="${s.hue}" stroke-width="10" fill="none" stroke-linecap="round"/>` +
    `<circle cx="50" cy="28" r="9" fill="${s.hue}"/>` + eye(52, 26) +
    `<path d="M58 30 L64 33 L58 36" stroke="#ff6b57" stroke-width="2.5" fill="none"/>`,
  dancer: (s) => wing(28, 26, -1, s.hue) + wing(32, 26, 1, s.hue) +
    `<circle cx="30" cy="20" r="7" fill="#ffe9bb"/>` +
    `<path d="M30 27 Q20 42 14 54 Q30 48 46 54 Q40 42 30 27Z" fill="${s.deep}"/>` + eye(27, 20) + eye(33, 20),
  elder: (s) => `<path d="M24 58 L27 30 L33 30 L36 58Z" fill="${s.deep}"/>` +
    `<circle cx="30" cy="20" r="15" fill="${s.hue}"/>` +
    `<circle cx="17" cy="28" r="9" fill="${s.hue}" opacity=".8"/><circle cx="43" cy="28" r="9" fill="${s.hue}" opacity=".8"/>` +
    eye(25, 21) + eye(35, 21) + `<path d="M24 30 Q30 38 36 30" stroke="#fff3d6" stroke-width="3.5" fill="none"/>`,
  phoenix: (s) => wing(27, 34, -1, s.hue) + wing(33, 34, 1, s.hue) +
    flame(30, 34, 1.25, '#ffb84d') + flame(30, 38, 0.75, '#fff3c4') + eye(26, 32) + eye(34, 32) +
    `<path d="M22 52 Q30 44 38 52" stroke="${s.deep}" stroke-width="4" fill="none"/>`,
  mother: (s) => `<circle cx="30" cy="30" r="21" fill="${s.hue}" opacity=".35"/>` +
    flame(30, 30, 1.7, s.hue) + flame(30, 35, 1.05, '#ffd98a') + flame(30, 38, 0.6, '#fff8e0') +
    `<path d="M16 14 L22 6 L28 13 L32 5 L38 13 L44 6 L45 16 L15 16Z" fill="#e8a81c"/>` + eye(25, 34) + eye(35, 34),
  bolt: (s) => `<path d="M34 4 L16 34 L28 34 L22 56 L46 24 L33 24Z" fill="#ffd93b" stroke="${s.deep}" stroke-width="2"/>`,
  kindle: (s) => `<path d="M14 50 L46 38 M14 38 L46 50" stroke="${s.deep}" stroke-width="7" stroke-linecap="round"/>` +
    flame(30, 28, 1.15, s.hue) + flame(30, 32, 0.65, '#fff3c4'),
  oil: (s) => `<path d="M24 14 L36 14 L40 26 L40 50 Q30 56 20 50 L20 26Z" fill="${s.hue}" opacity=".9"/>` +
    `<rect x="26" y="6" width="8" height="9" rx="2" fill="${s.deep}"/>` + flame(30, 38, 0.8, '#fff3c4'),
  drum: (s) => `<ellipse cx="30" cy="20" rx="19" ry="7" fill="#fff3d6"/>` +
    `<path d="M11 20 L14 48 Q30 55 46 48 L49 20 Q30 27 11 20Z" fill="${s.hue}"/>` +
    `<path d="M16 8 L27 17 M44 8 L33 17" stroke="${s.deep}" stroke-width="3.5" stroke-linecap="round"/>`,
  rain: (s) => flame(16, 22, 0.8, s.hue) + flame(32, 14, 0.95, s.hue) + flame(46, 24, 0.8, s.hue) +
    flame(23, 40, 0.7, '#ffb84d') + flame(40, 42, 0.7, '#ffb84d') +
    `<path d="M8 54 Q30 47 52 54" stroke="${s.deep}" stroke-width="3.5" fill="none"/>`,
  grand: (s) => `<circle cx="30" cy="30" r="13" fill="#fff3c4"/>` +
    [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
      const r = (a * Math.PI) / 180;
      return `<line x1="${30 + 17 * Math.cos(r)}" y1="${30 + 17 * Math.sin(r)}"
        x2="${30 + 25 * Math.cos(r)}" y2="${30 + 25 * Math.sin(r)}"
        stroke="${s.hue}" stroke-width="4" stroke-linecap="round"/>`;
    }).join(''),
};

export function cardArt(card) {
  const suit = SUITS[card.suit];
  const draw = DRAW[card.art] || DRAW.sprite;
  return `<svg viewBox="0 0 60 60" role="img" aria-label="${card.name}">${draw(suit)}</svg>`;
}

export function artBackground(card) {
  const suit = SUITS[card.suit];
  return `radial-gradient(circle at 50% 38%, ${suit.hue}55, ${suit.deep} 78%)`;
}
