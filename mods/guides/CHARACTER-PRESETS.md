# Character Presets (Modv3.3)

`TN_CharacterPresets_v3.3.js` adds **look-alike vials**: each one reshapes Steele's body, a few
parts at a time, toward a character's look. You stay Steele; it's a very good costume. There are
**34 characters** (list below).

**Install:** Character Presets now runs on five library mods (see [MOD-LIBRARIES.md](MOD-LIBRARIES.md)).
Put all of these in the mods folder and list them in `enabled.txt` in this order, the libraries
before Character Presets:

```
TN_Events_v3.3.mod
TN_Events_v3.3.js
TN_MenuKit_v3.3.js
TN_Items_v3.3.js
TN_BodyTF_v3.3.js
TN_Mind_v3.3.js
TN_CharacterPresets_v3.3.js
```

`TN_CharacterPresets_v3.3.mod` is gone: its game hooks moved to `TN_Events_v3.3.mod`. Delete the
old file and its `enabled.txt` line when you update. If a library is missing, the mod's menu entry
names the missing file and nothing else in the mod runs. Without `TN_Events_v3.3.mod` (the hooks),
the vials, outfit and menu still work, but Jade doesn't sell them, Appearance shows no markings,
the voice only speaks on vials, and the mind layer does nothing. Saves keep working across the
update: the item classes and `TN_PRESET_*` flags are unchanged.

Every layer past the body is optional and can be turned off or undone.

## Getting the vial and the outfit

- **Jade's shop** (Tavros, the furry-splice shop) has a **Look-Alikes** button next to Buy. It opens
  her catalog: pick a series, then a character, and a small shop opens with that character's
  **vial**, **VR program** and two **outfit pieces**. Characters unlock by your level (4 to 8,
  bigger and stranger forms later; see the list). Her normal Buy list stays as it was.
- For testing: **TN Mod Settings** (desktop) or **Android Mods** > **Character Presets** > pick the
  character under **Testing**, then **Get vial** / **Get VR program** / **Get outfit**.

## The characters

| Series | Characters (Jade level) |
|---|---|
| Star Fox | Fox McCloud (4), Krystal (4), Falco (4), Peppy (4), Slippy (4), Wolf O'Donnell (6), Leon (6), Andross (7) |
| Game Icons | Bowser (7), King Dedede (5), King K. Rool (6), Wario (5), Tails (5), Ganon, beast form (8) |
| Zootopia | Clawhauser (5), Nick Wilde (5), Chief Bogo (6), Mayor Lionheart (7) |
| Brawlers | Rocksteady (6), Bebop (6), Tiny Tiger (6), Tai Lung (7) |
| Digimon | Guilmon (4), Growlmon (7), Renamon (5), WereGarurumon (7), WarGreymon (8), Leomon (6), Gaomon (4) |
| Pokémon | Dragonite (7), Charizard (7), Goodra (5) |
| Monsters and Spirits | Godzilla (8), Kurama (7) |

Every character has its own vial text for each body part, its own outfit, its own voice (with
lines for fights, sleep and flights), mind-layer milestones, a final form with its own perk and a
takeover ending. Fox McCloud is used as the example below; the others work the same way.

## The body

Use the vial from your inventory. Each one makes up to **3 changes**, in the character's own order.
Fox McCloud's (**FoxLook**):

1. fox ears, one long bushy fox tail, fur
2. orange fur, a fox muzzle, green fox eyes
3. furred arms with paw pads, digitigrade fox legs, orange hair
4. white markings on the muzzle, chest and tail tip
5. build: height toward 5'6"-5'11", lean and toned (a third of the way per dose, so very tall or
   very heavy characters take a few doses)
6. each cock becomes a fox cock (sheath, tapered red shaft, knot), one per change
7. each pussy becomes a fox pussy, one per change

A plain human takes about five vials (five to ten for the others, more for very different or very
big bodies). Once everything matches, the vial does nothing more. Depending on the character, vials
can also change **scales** and scale color, **skin tone**, **hair length**, **wings**, **horns**,
**antennae**, a **beard** and the **tongue**; Revert Body restores those too.

- **The game's own TF locks still apply.** Anything the game blocks (tail, skin, fur color,
  eyes, legs, height, tone, thickness, synthetic or goo genitals) is skipped.
- It leaves **parasite tails** and **tail genitals** alone.
- **Foxfire / Frostfire** still running on your character keep changing your tails and hair
  color on their own, and can undo some of the preset.
- **Revert Body** (mod menu) restores everything the vials changed, genitals and build included,
  to how it was before the first vial.

**Markings:** the game has no two-tone fur or scales, so the mod keeps them. **Appearance** adds a
line after your face, e.g. *"Your orange fur gives way to white on your muzzle, your chest and the
tip of your tail."* (while you have fur or scales).

## The outfit

Each character has an armor piece and an accessory. Fox McCloud's:

- **Pilot's flight jacket** (armor): defense 5, evasion 4, sexiness 2, crit 1, resolve 1.
- **Pilot's scarf and headset** (accessory): evasion 2, crit 2, sexiness 1, +10% freezing
  resistance.

Plain wearables: put them on and take them off like any other gear (unless the mind layer locks
them, below).

## The voice (optional)

When the look is complete, the vial offers the character's **voice** at the back of Steele's head
(Fox McCloud: a calm pilot; every character talks in its own way). Pick **Let It Stay** or **Let It Fade**.

With the voice on it comments, as an *italic aside*, when you drink a vial, start a fight, win or
lose one, sleep and fly somewhere. **Voice chatter** (mod menu: Off / Rare / Some / Often) sets
how often. On its own the voice never changes anything; it's only commentary.

- **The VR program** is the other way in: use it from your inventory (anywhere, no vial needed),
  pick **Run It**, and three hours later the voice is with you. The headset is reusable. It won't
  run while another character's voice is in your head or after a final form.
- **Send the Voice Away** removes it (and resets the mind layer).
- **Invite ... Voice** brings it back if you turned it down.

## Body follows the mind (on by default)

A rule for every imprint, however it got in (vial voice, VR program, final form): the character's
mind treats its own form as the true one and reshapes your body toward it while you sleep, like an
automatic vial. **One change each night**, **two** once the mind layer's meter is at 50 or more,
in the vial's order and through the same game locks, until the look is complete. After a final
form it also puts back anything that changes you away from the look (e.g. Foxfire's hair color).
The first change saves your body, so **Revert Body** still works.

Turn it off with **Body follows the mind: Off** in the mod menu. With it on, night shifts (below)
only handle the outfit; the rule does the body.

## The mind layer (optional, off by default)

Turn **Mind layer** on in the mod menu. It needs the voice. A hidden **meter** (shown in the mod
menu, and as a vague hint in Appearance) then grows:

- every night you sleep (+4, +6 while you wear the whole outfit), every vial you drink (+3), and
  every fight you win (+1);
- it goes down when you **Push Back** (mod menu, once a day; a willpower check: -10, or -3 if it
  fails) and when you resist a night shift.

What the meter does:

| Meter | Effect |
|---|---|
| 25+ | **Night shifts**: some nights the pilot takes over while you sleep and finishes your look (2 changes; only when "Body follows the mind" is off, otherwise the rule does the body). You may resist (willpower). |
| 50+ | **Locks**: cruel choices (the ones that would make you Hard) show up disabled, with a line from the voice. Never Leave/Back/Next, never the last slot, never a choice that can also go another way. |
| 60+ | The **outfit** can't be taken off while you wear it. |
| 75+ | Night shifts also **put the outfit on** you if it's in your bag. |
| 100 | The **end state** (below), once your look is complete. |

What happened overnight is shown as a short wake-up scene the next time you're back at the
normal game screen (this also works when someone shares your bed).

**End state** (mod menu):

- **Voice only** (default): nothing more happens at 100.
- **Final form**: you *become* the character and play goes on. You gain the **Imprinted** perk
  with two stat bonuses that fit the character (Fox McCloud: +2 Reflexes, +2 Aim), your
  personality moves toward the character's leaning (Fox: Nice), the voice merges into you, and
  cruel choices and the outfit stay locked. From here on the text treats you as the character.
  **Undo the Imprint** in the mod menu reverses it exactly.
- **Takeover bad end**: the character takes over for good, told from their side; GAME OVER.

**Warn me first** (on by default) shows one last scene before either ending: **Hold On** (back to
85, no warning next time), **Purge** (the voice and meter are gone) or **Let Go**.

Night shifts and locks each have their own off switch.

## When the mod is turned off

Vials do nothing and stay in your bag; the markings line, voice, locks and night events go quiet.
Outfit pieces stay ordinary gear.

## For modders

- A preset is data (`PRESETS` in the `.js`): `parts` (game constants like `TYPE_VULPINE`,
  `FLAG_FURRED`; extra parts `markings`, `build` with `[min,max]` ranges for `tallness`/`tone`/
  `thickness`, `scales {color}`, `skin {type, tone}`, `hair {color, length}`, `wings {type, count}`,
  `horns {count, length, type}`, `antennae {type}`, `beard {length, style}`, `tongue {type}`,
  `cock`, `vagina`), `text` (one function per part, optional), `item`, `outfit` (pieces with slot
  and stats), `shop` (`{jade: {level}}`), `voice` (lines per trigger, plain or `{low, high,
  final}`; `locks`), `milestones`, night texts, `final` and `takeover`. A new character is a new
  entry; classes are `TnPreset_<id>`, `TnImprint_<id>` (VR, from the preset's `vr` data) and
  `TnOutfit_<id>_<key>`. The rule for all imprints lives in `assertBody()` (texts: `assertText`,
  voice lines `vr` and `assert`). Series for Jade's catalog come from `CATALOG`; new presets land
  under "Other".
- What lives where ([MOD-LIBRARIES.md](MOD-LIBRARIES.md) has each API):
  - **TN_BodyTF** runs the parts: `tnBodyTF.step(pc, preset, max, "presets")` with the preset's
    `text` functions as the prose, snapshot/revert and markings under owner `presets`
    (`TN_PRESET_SNAPSHOT`, `TN_PRESET_MARKINGS`), and the markings line in Appearance.
  - **TN_Mind** holds the meter (`TN_PRESET_DOM`, milestones in `TN_PRESET_MILESTONE`, Push Back
    in `TN_PRESET_PUSH_DAY`), the voice staging and chatter, the choice locks and the end-state
    screens (warning, final form with `TN_IMPRINT_STATS`, takeover). Presets registers its one
    active imprint as mind `presets`.
  - **TN_Items** defines the vial, VR and outfit classes (same names as before) and renders Jade's
    Look-Alikes catalog from the entries Presets adds.
  - **TN_Events** delivers the game hooks: Presets listens to `appearance` (voice/final-form line,
    after the markings), `combatStart`/`combatWin`/`combatLoss`/`fly` (voice), `sleep` (the
    night: meter, body follows the mind, night shifts; text goes to `tnEvents.queueWake`) and
    `wake` (starts a pending end state from `TN_PRESET_END`). Locks come through `button`, the
    catalog through `vendorMenu`/`shopList`.
  - **TN_MenuKit** builds the settings page.
  - Presets itself keeps the data, drinking a vial, the VR program, offering the voice, the
    night logic and the menu.
- Flags: `TN_PRESET`, `TN_PRESET_DOSES`, `TN_PRESET_SNAPSHOT`, `TN_PRESET_MARKINGS`,
  `TN_PRESET_VOICE`, `TN_PRESET_VOICE_OFFERED`, `TN_PRESET_RATE`, `TN_PRESET_MIND`,
  `TN_PRESET_NIGHT`, `TN_PRESET_LOCKS`, `TN_PRESET_CAP`, `TN_PRESET_WARN`, `TN_PRESET_DOM`,
  `TN_PRESET_MILESTONE`, `TN_PRESET_WARNED`, `TN_PRESET_PUSH_DAY`, `TN_PRESET_END`,
  `TN_PRESET_ASSERT` (0 = body doesn't follow the mind), `TN_IMPRINT_FINAL`, `TN_IMPRINT_STATS`.
  The night dedupe and wake-up text moved to TN_Events (`TN_EVENTS_LAST_SLEEP`,
  `TN_EVENTS_WAKE`); a `TN_PRESET_WAKE` left in an older save is still shown once.
- Console: `tnPresets._give(id)`, `_giveVR(id)`, `_giveOutfit(id)`, `_drink(id)`, `_revert()`, `_dom(n)`,
  `_final(id)`, `_undoFinal()`, `_takeover(id)`; `tnPresets.ready` / `tnPresets.missing` show
  whether the libraries were found.
- Offline test: `node tests/test_mod_libraries.js` (loads the libraries and this mod into a
  stubbed game, checks all 34 presets and parity with the pre-split engine).
