# TN Character Presets (Modv3.3, checked against 0.9.169)
# Hooks for TN_CharacterPresets_v3.3.js. Every hook checks that the .js is loaded
# ("function"==typeof window.tnPreset...), so without it the game runs unchanged.
#  1. Appearance: one line after the face paragraph (fur markings, the voice, final form).
#  2. Jade's shop on Tavros: a Look-Alikes button next to Buy opens the preset catalog
#     (series -> character -> that character's vial, VR program and outfit). The Buy-list hook
#     only fills in when the catalog button isn't there.
#  3. Combat start (round 1, after the intro), victory and defeat: the voice may comment.
#  4. Sleep: start of sleepHeal() (every sleep path, crew sleep-withs too) runs the mind layer's
#     night (meter, night shifts); mainGameMenu() then shows what happened as a wake-up scene
#     and starts an end state when the meter is full.
#  5. Flying the ship: the voice may comment on arrival.
#  6. ui.addButton: at a high meter, choices against the character's leaning become disabled
#     buttons with a tooltip in the voice (never slot 14 or exits like Leave/Back/Next).

Rep [main.js]:
+(@@o@@?"your":"[creature.hisHer]")+" visage has "+@@c@@.faceDesc(!0)+".",@@t@@}(),@@t@@+=@@pd@@(@@c@@,"nose"),
W:
+(@@o@@?"your":"[creature.hisHer]")+" visage has "+@@c@@.faceDesc(!0)+"."+("function"==typeof window.tnPresetMarkings?window.tnPresetMarkings(@@c@@,@@o@@):""),@@t@@}(),@@t@@+=@@pd@@(@@c@@,"nose"),

Rep [content_tavros.js]:
pc.level>=4&&t.push(@@ff@@.B);zhengCoordinatesUnlocked()
W:
pc.level>=4&&t.push(@@ff@@.B);"function"==typeof window.tnPresetShop&&window.tnPresetShop("jade",t);zhengCoordinatesUnlocked()

Rep [content_tavros.js]:
"Buy","Buy some animal-themed transformation items."),addButton(t++,"Talk"
W:
"Buy","Buy some animal-themed transformation items."),"function"==typeof window.tnPresetJade&&window.tnPresetJade(t++,e),addButton(t++,"Talk"

Rep [main.js]:
this.combatIntro&&combatOutput(this.combatIntro)),
W:
this.combatIntro&&combatOutput(this.combatIntro),"function"==typeof window.tnPresetEvent&&window.tnPresetEvent("combatStart",combatOutput)),

Rep [main.js]:
@@a@@.showMainUI(),clearOutput(),@@a@@.victoryFunction()}))
W:
@@a@@.showMainUI(),clearOutput(),@@a@@.victoryFunction(),"function"==typeof window.tnPresetEvent&&window.tnPresetEvent("combatWin")}))

Rep [main.js]:
window.enemy=@@o@@,@@n@@.showMainUI(),clearOutput(),@@a@@()}))
W:
window.enemy=@@o@@,@@n@@.showMainUI(),clearOutput(),@@a@@(),"function"==typeof window.tnPresetEvent&&window.tnPresetEvent("combatLoss")}))

Rep [main.js]:
window.enemy=@@e@@,@@n@@.showMainUI(),clearOutput(),@@t@@()}}(@@t@@,this.lossFunction))
W:
window.enemy=@@e@@,@@n@@.showMainUI(),clearOutput(),@@t@@(),"function"==typeof window.tnPresetEvent&&window.tnPresetEvent("combatLoss")}}(@@t@@,this.lossFunction))

Rep [main.js]:
(){var e=1,t=1;if(pc.inventory.accessory.is(
W:
(){"function"==typeof window.tnPresetSleep&&window.tnPresetSleep();var e=1,t=1;if(pc.inventory.accessory.is(

Rep [main.js]:
(){var e,t,o=arguments.length>0&&void 0!==arguments[0]?arguments[0]:0;if((0,@@ml@@.TS)(),
W:
(){if("function"==typeof window.tnPresetWake&&window.tnPresetWake())return;var e,t,o=arguments.length>0&&void 0!==arguments[0]?arguments[0]:0;if((0,@@ml@@.TS)(),

Rep [main.js]:
@@h@@.s.track("movement/time flown",@@a@@),processTime(@@a@@),
W:
@@h@@.s.track("movement/time flown",@@a@@),processTime(@@a@@),"function"==typeof window.tnPresetEvent&&window.tnPresetEvent("fly"),

Rep [main.js]:
{key:"addButton",value:function(e,t,o,a,n,i,s){
W:
{key:"addButton",value:function(e,t,o,a,n,i,s){if("function"==typeof window.tnPresetLock){var tnPL=window.tnPresetLock(e,t,o);if(tnPL)return this.addDisabledButton(e,t,tnPL.title,tnPL.text)}
