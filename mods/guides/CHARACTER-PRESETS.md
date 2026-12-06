# Character Presets (Modv3.2)

`TN_CharacterPresets_v3.2.js` adds **look-alike vials**: each one reshapes Steele's body, a few
parts at a time, toward a character's look. You stay Steele; it's a very good costume. The first
preset is **Fox McCloud** (a fox look-alike). Use both files: `TN_CharacterPresets_v3.2.js` (the
vials, menu and voice) and `TN_CharacterPresets_v3.2.mod` (one Appearance line for fur markings).
Without the `.mod` everything works except that the markings aren't described.

This is the first working example of the preset engine. **The text is placeholder** for now.

## Getting a vial

For now the vials come from the mod menu (a shop comes later):

1. Load a save.
2. Open **TN Mod Settings** (desktop) or **Android Mods**, then **Character Presets**.
3. Press **Get Fox McCloud vial**. It goes into your inventory (if there's room).

## Using it

1. Open your **Inventory**, pick **FoxLook** and **Use** it.
2. Each vial makes up to **3 changes**, in this order: fox ears, one long bushy fox tail, fur,
   orange fur color, a fox muzzle, green fox eyes, furred arms with paw pads, digitigrade fox legs
   with paws, orange hair, and white markings on the muzzle, chest and tail tip.
3. Four vials take a plain human all the way. After that, a vial does nothing.

## Markings

The game has no place for two-tone fur, so the mod keeps the markings itself. Once you have
them, **Appearance** adds a line after your face, e.g. *"Your orange fur gives way to white on
your muzzle, your chest and the tip of your tail."* The line only shows while you have fur, and
leaves out parts you don't have (no muzzle, no tail).

## The voice (optional, placeholder)

When the look is complete, the vial offers the character's **voice**: a calm presence in the
back of Steele's head. Pick **Let It Stay** or **Let It Fade**. It's offered once per preset.

- With the voice on, it comments as an *italic aside* when you drink another vial, and Appearance
  mentions it. More moments (combat, places, people) come later.
- It never takes over: it's only commentary. You stay Steele.
- **Send the Voice Away** in the mod menu removes it; **Invite ... Voice** brings it back if you
  turned it down.

## Rules it follows

- **The game's own TF locks still apply.** If something about your body blocks a change (the
  game's tail, skin, fur color, eye or leg locks), that change is skipped and the vial moves on to
  the next one. If nothing can change, the vial says so.
- It leaves **parasite tails** and **tail genitals** alone.
- If the mod is turned off in the menu, using a vial does nothing and the vial stays in your bag,
  and the markings line and voice go quiet.

## Turning it back

The first vial saves your body as it was. **Revert Body** in the mod menu puts back every part
the vials can change (ears, tail, skin, fur, face, eyes, arms, legs, hair, markings). It doesn't
remove the voice (that has its own button). Using a vial
afterwards saves your body again first.

## Not in this version yet

- His **outfit** (flight jacket, scarf...) as wearable items.
- A shop that sells the vials.
- Real writing for all the messages and the voice, and more moments for the voice to speak.

## For modders

- Presets are data (`PRESETS` in the `.js`): a list of part targets using the game's own
  constants (`TYPE_VULPINE`, `FLAG_FURRED`...). A new character is a new entry; each preset gets
  its own item class, `TnPreset_<id>`.
- Markings are a part like any other: `{part: "markings", color, areas: ["muzzle", "chest",
  "tail tip", ...]}`. The `.mod` calls `window.tnPresetMarkings(creature)` after the face paragraph.
- Voice: `voice: {name, style, leaning, lines: {offer, accept, decline, dose, appearance,
  removed}}`, one line picked at random per trigger. Later hooks call
  `window.tnPresetVoice("<trigger>")`, which returns the aside HTML or "".
- Flags: `TN_PRESET` (last preset used), `TN_PRESET_DOSES`, `TN_PRESET_SNAPSHOT` (the saved body,
  as JSON), `TN_PRESET_MARKINGS`, `TN_PRESET_VOICE`, `TN_PRESET_VOICE_OFFERED`.
- Console: `tnPresets._give("fox_mccloud")`, `tnPresets._drink("fox_mccloud")`,
  `tnPresets._revert()`.
