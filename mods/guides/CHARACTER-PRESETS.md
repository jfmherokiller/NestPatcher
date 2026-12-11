# Character Presets (Modv3.3)

`TN_CharacterPresets_v3.3.js` adds **look-alike vials**: each one reshapes Steele's body, a few
parts at a time, toward a character's look. You stay Steele; it's a very good costume. The first
preset is **Fox McCloud**. Use both files: `TN_CharacterPresets_v3.3.js` (vials, outfit, voice,
menu) and `TN_CharacterPresets_v3.3.mod` (the game hooks). Without the `.mod`, the vials, outfit
and menu still work, but Jade doesn't sell them, Appearance shows no markings, the voice only
speaks on vials, and the mind layer does nothing.

Every layer past the body is optional and can be turned off or undone.

## Getting the vial and the outfit

- **Jade's shop** (Tavros, the furry-splice shop) sells the Fox McCloud vial, the **pilot's
  flight jacket** and the **pilot's scarf and headset** once you're level 4 (the same level she
  starts selling Foxfire).
- For testing: **TN Mod Settings** (desktop) or **Android Mods** > **Character Presets** >
  **Get Fox McCloud vial** / **Get Fox McCloud outfit**.

## The body

Use the vial (**FoxLook**) from your inventory. Each one makes up to **3 changes**, in this order:

1. fox ears, one long bushy fox tail, fur
2. orange fur, a fox muzzle, green fox eyes
3. furred arms with paw pads, digitigrade fox legs, orange hair
4. white markings on the muzzle, chest and tail tip
5. build: height toward 5'6"-5'11", lean and toned (a third of the way per dose, so very tall or
   very heavy characters take a few doses)
6. each cock becomes a fox cock (sheath, tapered red shaft, knot), one per change
7. each pussy becomes a fox pussy, one per change

A plain human takes about five vials. Once everything matches, the vial does nothing more.

- **The game's own TF locks still apply.** Anything the game blocks (tail, skin, fur color,
  eyes, legs, height, tone, thickness, synthetic or goo genitals) is skipped.
- It leaves **parasite tails** and **tail genitals** alone.
- **Foxfire / Frostfire** still running on your character keep changing your tails and hair
  color on their own, and can undo some of the preset.
- **Revert Body** (mod menu) restores everything the vials changed, genitals and build included,
  to how it was before the first vial.

**Markings:** the game has no two-tone fur, so the mod keeps them. **Appearance** adds a line
after your face, e.g. *"Your orange fur gives way to white on your muzzle, your chest and the tip
of your tail."* (only while you have fur).

## The outfit

- **Pilot's flight jacket** (armor): defense 5, evasion 4, sexiness 2, crit 1, resolve 1.
- **Pilot's scarf and headset** (accessory): evasion 2, crit 2, sexiness 1, +10% freezing
  resistance.

Plain wearables: put them on and take them off like any other gear (unless the mind layer locks
them, below).

## The voice (optional)

When the look is complete, the vial offers the character's **voice**: a calm pilot at the back of
Steele's head. Pick **Let It Stay** or **Let It Fade**.

With the voice on it comments, as an *italic aside*, when you drink a vial, start a fight, win or
lose one, sleep and fly somewhere. **Voice chatter** (mod menu: Off / Rare / Some / Often) sets
how often. On its own the voice never changes anything; it's only commentary.

- **Send the Voice Away** removes it (and resets the mind layer).
- **Invite ... Voice** brings it back if you turned it down.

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
| 25+ | **Night shifts**: some nights the pilot takes over while you sleep and finishes your look (2 changes). You may resist (willpower). |
| 50+ | **Locks**: cruel choices (the ones that would make you Hard) show up disabled, with a line from the voice. Never Leave/Back/Next, never the last slot, never a choice that can also go another way. |
| 60+ | The **outfit** can't be taken off while you wear it. |
| 75+ | Night shifts also **put the outfit on** you if it's in your bag. |
| 100 | The **end state** (below), once your look is complete. |

What happened overnight is shown as a short wake-up scene the next time you're back at the
normal game screen (this also works when someone shares your bed).

**End state** (mod menu):

- **Voice only** (default): nothing more happens at 100.
- **Final form**: you *become* Fox McCloud and play goes on. You gain the **Imprinted** perk,
  +2 Reflexes and +2 Aim, your personality moves toward Nice, the voice merges into you, and
  cruel choices and the outfit stay locked. From here on the text treats you as the character.
  **Undo the Imprint** in the mod menu reverses it exactly.
- **Takeover bad end**: the pilot takes over for good, told from his side; GAME OVER.

**Warn me first** (on by default) shows one last scene before either ending: **Hold On** (back to
85, no warning next time), **Purge** (the voice and meter are gone) or **Let Go**.

Night shifts and locks each have their own off switch.

## When the mod is turned off

Vials do nothing and stay in your bag; the markings line, voice, locks and night events go quiet.
Outfit pieces stay ordinary gear.

## For modders

- A preset is data (`PRESETS` in the `.js`): `parts` (game constants like `TYPE_VULPINE`,
  `FLAG_FURRED`; extra parts `markings`, `build` with ranges, `cock`, `vagina`), `text` (one
  function per part, optional), `item`, `outfit` (pieces with slot and stats), `shop`
  (`{jade: {level}}`), `voice` (lines per trigger, plain or `{low, high, final}`; `locks`),
  `milestones`, night texts, `final` and `takeover`. A new character is a new entry; classes are
  `TnPreset_<id>` and `TnOutfit_<id>_<key>`.
- `.mod` hooks call `window.tnPresetMarkings(creature)`, `tnPresetShop(shopId, list)`,
  `tnPresetEvent(trigger, outFn)` (combatStart/combatWin/combatLoss/fly), `tnPresetSleep()`
  (start of `sleepHeal()`), `tnPresetWake()` (start of `mainGameMenu()`) and
  `tnPresetLock(slot, caption, fn)` (start of `ui.addButton`).
- Flags: `TN_PRESET`, `TN_PRESET_DOSES`, `TN_PRESET_SNAPSHOT`, `TN_PRESET_MARKINGS`,
  `TN_PRESET_VOICE`, `TN_PRESET_VOICE_OFFERED`, `TN_PRESET_RATE`, `TN_PRESET_MIND`,
  `TN_PRESET_NIGHT`, `TN_PRESET_LOCKS`, `TN_PRESET_CAP`, `TN_PRESET_WARN`, `TN_PRESET_DOM`,
  `TN_PRESET_MILESTONE`, `TN_PRESET_WARNED`, `TN_PRESET_PUSH_DAY`, `TN_PRESET_LAST_SLEEP`,
  `TN_PRESET_WAKE`, `TN_PRESET_END`, `TN_IMPRINT_FINAL`, `TN_IMPRINT_STATS`.
- Console: `tnPresets._give(id)`, `_giveOutfit(id)`, `_drink(id)`, `_revert()`, `_dom(n)`,
  `_final(id)`, `_undoFinal()`, `_takeover(id)`.
