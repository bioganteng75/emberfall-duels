# Emberfall Duels

![make.fun competition](https://make.fun/badge/best-card-game-20261218-0000.svg)
![rank](https://make.fun/badge/best-card-game-20261218-0000/bioganteng75/emberfall-duels/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/bioganteng75/emberfall-duels/reward.svg)

An original lantern-spirit card battler built for the
[make.fun](https://make.fun) "best card game" competition.

Summon ember, tide, gale and root spirits, guard your lantern, and snuff
your rival's light. Three rival keepers wait on the ladder — Pippa Wick,
Captain Brine, and Mother Cinder — each with their own deck, life total
and cunning.

## Play

Open `game/index.html` in desktop Chrome (or serve `game/` statically).
No network, no build step, no external assets: every card portrait is
procedural SVG and every sound is synthesised with WebAudio.

- Click a card in hand (or press `1`–`7`) to play it for mana.
- Click a glowing spirit, then a target. **Guard** spirits must be
  attacked first; **Swift** spirits attack the turn they arrive.
- `Space` ends your turn; `H` shows the rules; `M` mutes; `R` restarts.

## Layout

- `game/index.html` + `game/style.css` — the duel table
- `game/src/cards.js` — the 18-card pool and the three opponents
- `game/src/engine.js` — pure duel rules + rival AI (unit-testable)
- `game/src/art.js` — procedural SVG card portraits
- `game/src/audio.js` — procedural WebAudio effects
- `game/src/main.js` — UI, animation, input, demo states (`?shot=table`)
- `main.ts` — copy-only hand-in entrypoint (Node 22)
- `screenshots/` — title, mid-duel table, victory and defeat

MIT licensed. All names, art and sounds are original.
