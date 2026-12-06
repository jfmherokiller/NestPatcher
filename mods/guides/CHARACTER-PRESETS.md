# Character Presets (Modv3.2)

`TN_CharacterPresets_v3.2.js` adds **look-alike vials**: each one reshapes Steele's body, a few
parts at a time, toward a character's look. You stay Steele; it's a very good costume. The first
preset is **Fox McCloud** (a fox look-alike). Only the `.js` is needed (no `.mod`), and it works
on desktop and Android.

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
   with paws, orange hair.
3. Three vials take a plain human all the way. After that, a vial does nothing.

## Rules it follows

- **The game's own TF locks still apply.** If something about your body blocks a change (the
  game's tail, skin, fur color, eye or leg locks), that change is skipped and the vial moves on to
  the next one. If nothing can change, the vial says so.
- It leaves **parasite tails** and **tail genitals** alone.
- If the mod is turned off in the menu, using a vial does nothing and the vial stays in your bag.

## Turning it back

The first vial saves your body as it was. **Revert Body** in the mod menu puts back every part
the vials can change (ears, tail, skin, fur, face, eyes, arms, legs, hair). Using a vial
afterwards saves your body again first.

## Not in this version yet

- Fox's **white muzzle, chest and tail tip** (the game has no place for fur markings yet; needs an
  Appearance hook).
- His **outfit** (flight jacket, scarf...) as wearable items.
- A shop that sells the vials, and the optional personality voice.
- Real writing for all the messages.

## For modders

- Presets are data (`PRESETS` in the `.js`): a list of part targets using the game's own
  constants (`TYPE_VULPINE`, `FLAG_FURRED`...). A new character is a new entry; each preset gets
  its own item class, `TnPreset_<id>`.
- Flags: `TN_PRESET` (last preset used), `TN_PRESET_DOSES`, `TN_PRESET_SNAPSHOT` (the saved body,
  as JSON).
- Console: `tnPresets._give("fox_mccloud")`, `tnPresets._drink("fox_mccloud")`,
  `tnPresets._revert()`.
