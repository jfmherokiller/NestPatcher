# TN Character Presets (Modv3.2, checked against 0.9.169)
# Adds one line to the Appearance screen: the preset's fur markings (e.g. Fox McCloud's white
# muzzle, chest and tail tip), right after the face paragraph. The game has no field for
# two-tone fur, so TN_CharacterPresets_v3.2.js stores them in flags.TN_PRESET_MARKINGS and
# window.tnPresetMarkings(creature) builds the sentence ("" for anyone but the player).
# Without the .js the hook adds nothing.

Rep [main.js]:
+(@@o@@?"your":"[creature.hisHer]")+" visage has "+@@c@@.faceDesc(!0)+".",@@t@@}(),@@t@@+=@@pd@@(@@c@@,"nose"),
W:
+(@@o@@?"your":"[creature.hisHer]")+" visage has "+@@c@@.faceDesc(!0)+"."+("function"==typeof window.tnPresetMarkings?window.tnPresetMarkings(@@c@@,@@o@@):""),@@t@@}(),@@t@@+=@@pd@@(@@c@@,"nose"),
