# Fracas

A platform fighting game for NeoDex. Ten hand-drawn, hand-animated fighters battle on floating arenas: the higher a fighter's percentage, the further they fly when hit, and you win by knocking them off the screen.

*Version française : [README.md](README.md)*

## Modes

- **Two players**: two players on the same PC, controller against controller, controller against keyboard, or two players on one keyboard.
- **Vs computer**: an opponent from level 1 (easy-going) to level 9 (merciless). It shields, dodges, recovers, grabs ledges and picks its moves by distance.
- **Online**: a friend creates a game and gives you its code. The two PCs then connect **directly**, without going through the server. Each PC sends its inputs every frame; if the other's arrive late, the game keeps going and **rolls back** to fix things as soon as they arrive. No waiting, no stutter, and the game stays identical on both screens.
- **Achievements and records**: 28 achievements (3 hidden), your wins, KOs, best combo, and wins per fighter.

## Fighters

| | Fighter | Style |
|---|---|---|
| 1 | **Kael**, Knight of Dawn | Long sword, balanced. Light wave, thrust, rising slash, counter. |
| 2 | **Lyse**, Wind Ninja | Very fast. Three kunai, wind dash, tornado, substitution (a counter that appears behind you). |
| 3 | **Gorrok**, Summit Golem | Very heavy. Charged punch that doesn't flinch, boulder, stone pillar, earthquake. |
| 4 | **Astra**, Star Mage | Floaty. Homing star, meteor, teleport, gravity well. |
| 5 | **Volt**, Lightning Automaton | Chargeable plasma, boomerang disc, jets, discharge. |
| 6 | **Brasa**, Ember Monk | Martial arts. Fireball, dragon kick, phoenix uppercut, dive kick. |
| 7 | **Morgane**, Captain of the Deep | Anchor on a chain (long reach), cannon, waterspout, whirlpool. |
| 8 | **Nyx**, Shadow Witch | Four jumps. Shadow orb, ranged claw, fade, mirror that reflects shots. |
| 9 | **Pip**, Cloud Courier | Small and light, three jumps and a glide. Feathers, bomb, triple flap, dive. |
| 10 | **Sable**, Dune Reaper | Boomerang scythe, pulling chain, sand tornado, quicksand. |

Each fighter has **26 moves**: a three-hit jab, three tilts, a dash attack, three chargeable smashes, five aerials, four specials, a grab with pummel and four throws, plus getup and ledge attacks. Each has two outfits: the second is used automatically when both players pick the same fighter.

## Fighting rules

- Hits have a **percentage**, an **angle** and a **force**; launches follow the genre's classic formula (percentage, damage, fighter weight). Heavy fighters fly less far.
- **Hitlag**: both fighters freeze for an instant on each hit, longer on big hits.
- **Directional influence**: while launched, tilting the stick bends your path a little.
- **Shield** (shrinks and can break), **rolls**, **spot dodge**, **air dodge**.
- **Grabs**: grab, pummel, then throw forward, back, up or down.
- **Ledges**: grabbed automatically while recovering, with some invincibility. Get up, roll, jump or attack from them. One fighter per ledge.
- **Tech**: shield right before hitting the ground after a hit, in place or rolling.
- **Platforms** you can jump through from below and drop through by holding down. **Fast fall** in the air.
- **Input buffer**, like in Smash: a move pressed slightly too early (during landing, hitlag or the end of another move) comes out as soon as the fighter can act.
- **Short hop**: Jump and Attack together, the aerial comes out right away. On keyboard, up does not jump: it is for up attacks.
- **Perfect shield**: raise your shield less than 5 frames before the hit; no shield wear, no pushback, and you act at once while the attacker stays frozen.
- **Like in Smash**: repeated moves get stale (less damage, a fresh move does a bit more), rage (the more damage you have, the harder you launch), SDI (flick the stick during hitlag to shift), crouching reduces knockback, two ground attacks that meet clank, and a big launch can be cut short after 40 frames.
- **Footstool**: jump right above an opponent to bounce off them without using your double jump; they crumple (grounded) or get pushed down (airborne).
- **Run turnaround**: jumping during the turnaround leaves facing backward (for a back aerial); quick back-and-forth at the start of a dash.
- **Shield tilt**: the bubble follows the stick and shrinks as it wears; a hit outside the bubble hits the body.
- **Ledge**: less invincibility each time you regrab without landing; grabbing an occupied ledge knocks the other fighter off.
- **Frame data** based on Smash Ultimate for each kind of fighter (sword, brawler, light, heavy).
- **Parry**: drop your shield just before a hit; no damage, and the attacker stays frozen longer. You can also act out of shield with a jump, a grab, the up special or the up smash.
- **No passing through**: on the ground, fighters push each other apart (rolls go behind).
- **Each fighter has its own tempo** (a heavy hits later and harder), its own grab (Morgane grabs from afar with her chain, Astra and Nyx with magic, Volt with its claw), its own pummel and throws, and a few signature moves: rapid jab for Lyse and Volt, Kael's stronger sword tip, Gorrok taking hits during his smash wind-up, Brasa's double kick.
- **Smashes**: flick a direction and attack, or use the right stick; hold to charge.

## Arenas

- **Sky Sanctuary**: a floating temple at sunset, three platforms.
- **Volcano Forge**: big and flat, two platforms, above the lava.
- **Moon Reef**: small, one platform, in the middle of the sea under the moon.
- **Neo Rooftops**: very wide, no platforms, on city rooftops at night.

Each arena has its own animated, layered backdrop and music.

## Controls

| | Controller | Keyboard 1 | Keyboard 2 |
|---|---|---|---|
| Move | Left stick / D-pad | W A S D (Z Q S D on AZERTY) | Arrows |
| Attack | A | F | K |
| Special | B | G | L |
| Jump | X, Y or stick up | Space | O |
| Smash | Right stick | H + direction | J + direction |
| Shield | LT / RT | Left Shift | P |
| Grab | LB / RB | E | U |
| Walk | half-tilt the stick | C | ; |
| Pause | Start | Esc | Backspace |

Menus also work with the mouse.

## What is kept

Your achievements, records and settings stay on this PC (nothing is synced). Achievements and records also show up on NeoDex's Trophies page.
