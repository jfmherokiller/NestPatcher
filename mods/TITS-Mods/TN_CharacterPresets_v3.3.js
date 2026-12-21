/* TN Character Presets for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   One data-driven engine for "look-alike" transformatives. A preset is data: body-part targets,
   item text, outfit pieces, shop entries, a voice card and end-state text. Every preset gets its
   own vial (TnPreset_<id>) and outfit items (TnOutfit_<id>_<key>). First preset: Fox McCloud.

   Layers, each opt-in and removable:
   1. Body. A vial makes up to PER_DOSE changes in the preset's order, each through the game's own
      "...Unlocked()" checks: ears, tail, fur, colors, face, eyes, arms, legs, hair, markings,
      build (height/tone/thickness) and genitals. The first dose snapshots the body
      (flags.TN_PRESET_SNAPSHOT); "Revert Body" restores it. Costume rule: the body looks like the
      character but Steele stays Steele; the name is only on the vial and outfit.
   2. Outfit. Separate wearables (armor + accessory), sold with the vial.
   3. Voice. Offered once the look is complete, or imprinted directly with the preset's VR program
      (TnImprint_<id>, reusable, sold by Jade); comments on doses, combat, sleep and flights at the
      chatter rate set in the menu. Rule for every imprint (vial voice, VR, final form): unless
      "Body follows the mind" is off (flags.TN_PRESET_ASSERT = 0), the mind reshapes the body
      toward the preset like an automatic vial: one change per night's sleep, two at mind 50+.
   4. Mind (off by default, needs the voice): a dominance meter (flags.TN_PRESET_DOM, 0-100) that
      rises with sleep, doses and wearing the outfit, and falls when Steele resists. Night shifts
      (finish the body, put the outfit on), choice locks (the card's forbidden leaning; never the
      only way out of a scene), outfit locks, and an end state picked in the menu: voice only,
      final form (play goes on as the character: flags.TN_IMPRINT_FINAL, perk "Imprinted") or a
      takeover bad end. "Warn me first" gives one last chance before either.
   Hooks (TN_CharacterPresets_v3.3.mod): Appearance line, Jade's shop on Tavros, combat
   start/win/loss, sleep, flying, and the button lock. Without the .mod only the vial, outfit and
   menu work. All prose is original. */
(function () {
    "use strict";
    if (window.tnPresets) return;

    var MOD_ID = "TN_CharacterPresets";
    var NAME = "Character Presets";
    var PER_DOSE = 3;
    var NIGHT_STEPS = 2;

    function b(s) { return "<b>" + s + "</b>"; }

    // ---------------------------------------------------------------------------
    // Preset data. Constants are GLOBAL names, looked up when used.
    // ---------------------------------------------------------------------------
    var PRESETS = {
        fox_mccloud: {
            name: "Fox McCloud",
            item: {
                shortName: "FoxLook",
                longName: "a vial labeled Fox McCloud Look-Alike",
                description: "a vial of Fox McCloud Look-Alike",
                tooltip: "A slim vial of orange serum, capped in white, with a pair of pilot's wings stamped on the label. The fine print promises the look of a famous fox pilot, a few changes per dose: fox ears and a bushy tail, orange fur with a white muzzle, chest and tail tip, green eyes, a lean flyer's build and everything else to match. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
                price: 4000
            },
            // VR imprint program: puts the voice in without the vial. Reusable.
            vr: {
                shortName: "FoxVR",
                longName: "a VR imprint program: Fox McCloud",
                description: "a VR imprint program of Fox McCloud",
                tooltip: "A compact VR headset with a single program loaded: a full-immersion \"day in the life\" of a famous fox squadron leader. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
                price: 6000
            },
            shop: { jade: { level: 4 } },
            // Applied in this order, PER_DOSE changes at most per dose.
            parts: [
                { part: "ears", type: "TYPE_VULPINE", flags: ["FLAG_TAPERED", "FLAG_FURRED"] },
                { part: "tail", type: "TYPE_VULPINE", count: 1, flags: ["FLAG_LONG", "FLAG_FURRED", "FLAG_FLUFFY"] },
                { part: "skin", type: "SKIN_TYPE_FUR", flags: [] },
                { part: "fur", color: "orange" },
                { part: "face", type: "TYPE_VULPINE", flags: ["FLAG_MUZZLED"] },
                { part: "eyes", type: "TYPE_VULPINE", color: "green" },
                { part: "arms", type: "TYPE_VULPINE", flags: ["FLAG_FURRED", "FLAG_PAWS"] },
                { part: "legs", type: "TYPE_VULPINE", flags: ["FLAG_DIGITIGRADE", "FLAG_PAWS", "FLAG_FURRED"] },
                { part: "hair", color: "orange" },
                // two-tone fur: areas are "muzzle", "chest", "belly", "tail tip", "hands", "feet"
                { part: "markings", color: "white", areas: ["muzzle", "chest", "tail tip"] },
                // ranges; a dose moves each stat one step toward its range
                { part: "build", tallness: [66, 71], tone: [55, 75], thickness: [30, 50] },
                { part: "cock", type: "TYPE_VULPINE" },
                { part: "vagina", type: "TYPE_VULPINE" }
            ],
            text: {
                ears: function () {
                    return "A sharp itch runs up the sides of your head. Your ears draw upward and narrow, a short pelt racing over them as they stretch into two tall, pointed fox ears. They swivel toward every sound in the room before you've even decided to listen. " + b("You now have fox ears!");
                },
                tail: function (pc, t, had) {
                    if (had) return "Your " + (pc.tailCount > 1 ? "tails shiver and draw together, folding into one" : "tail shivers, then fills out") + ". When the tingling stops you're left with a single long fox's brush, dense and soft and heavy enough to sway when you walk. " + b("You now have one bushy fox tail!");
                    return "Pressure builds at the base of your spine, then gives with an almost comical pop. Something long and heavy unfurls behind you and sweeps the floor: a fox's tail, thick with fur and ending in a soft brush. It flicks when you're startled, and you're startled a lot for the next minute. " + b("You now have a bushy fox tail!");
                },
                skin: function () {
                    return "Your skin prickles all over. A fine down shows up on your forearms first, then everywhere at once, thickening into a short, sleek pelt that lies flat and warm against your body. " + b("You are covered in fur!");
                },
                fur: function (pc, t) {
                    return "The color of your fur runs like ink in water and settles into a warm, bright " + t.color + " from head to toe. " + b("Your fur is now " + t.color + "!");
                },
                face: function () {
                    return "Your jaw aches, then pushes forward. Your nose darkens and cools as your face stretches into a narrow, clever vulpine muzzle, whiskers twitching at its sides. You open and close your mouth a few times, getting used to the new length of it. " + b("You now have a fox's muzzle!");
                },
                eyes: function (pc, t) {
                    return "Your vision blurs, then snaps back sharper than before. In the nearest reflective surface a pair of fox eyes looks back at you, irises a vivid " + t.color + ". " + b("You now have " + t.color + " fox eyes!");
                },
                arms: function () {
                    return "Fur creeps down your arms to your wrists. The pads of your fingers firm up into soft, dark paw pads, though your hands stay nimble enough for a flight stick. " + b("You now have furred fox arms with paw pads!");
                },
                legs: function (pc, t, had) {
                    if (had !== 2) return "Your lower body knots and pulls, reshaping itself into two legs. They lengthen, your heels lift and your feet stretch into paws, and you find your balance on the balls of them: digitigrade fox legs built for quick starts. " + b("You now have two digitigrade fox legs!");
                    return "Your legs buckle as your heels lift and your feet lengthen. You catch yourself on the balls of your new paws, standing digitigrade on furred fox legs built for quick starts. " + b("You now have digitigrade fox legs!");
                },
                hair: function (pc, t) {
                    return "Your hair warms to match your fur, the same " + t.color + " from scalp to tail. " + b("Your hair is now " + t.color + "!");
                },
                markings: function (pc, t) {
                    return "The fur on your muzzle pales first, then a blaze down your chest, then the very tip of your tail, all of it fading to a clean, bright " + t.color + ". " + b("Your fur now has " + t.color + " markings on your " + listText(t.areas) + "!");
                },
                build: function (pc, t, ch) {
                    return "Your whole body tightens like a pulled strap: " + listText(ch) + " as your body takes on the build of someone who spends long hours in a cockpit and the rest of the time running. Lean, wiry and quick. " + b("Your build has changed!");
                },
                cock: function (pc, t, info) {
                    return "Heat pools at the root of your " + info.before + ". " +
                        (info.sheathed ? "It slips back into its sheath and comes out changed" : "A furred sheath swells up around its base and the shaft slides home into it, then slides back out changed") +
                        ": slick, bright red, tapering to a narrow point, with a firm knot near the base that swells while you watch and then softens again. " + b("You now have a fox cock!");
                },
                vagina: function (pc, t, info) {
                    return "Your " + info.before + " grows warm and puffy. Your lips swell darker and fuller around a slick, spade-shaped entrance, the way a vixen's would be, and the new shape is a lot more sensitive than you expected. " + b("You now have a fox pussy!");
                }
            },
            done: "You check yourself over in the nearest reflective surface. Orange fur, a white muzzle and chest, a white tip on a long, bushy tail, green eyes, ears up and alert. It's a famous look, and on you it's flawless. The expression is still yours, though. You're Steele, in the most convincing costume in the galaxy.",
            outfit: [
                {
                    key: "jacket", slot: "ARMOR", shortName: "FlightJkt", longName: "pilot's flight jacket",
                    description: "a pilot's flight jacket",
                    tooltip: "A rugged flight jacket in olive green, worn over a light padded vest, with fingerless gloves tucked into one pocket and a pair of sturdy boots that come with it. The kind of thing a certain famous fox squadron leader made popular. Comfortable in a cockpit, and the padding takes a hit better than it looks.",
                    price: 2400,
                    stats: { defense: 5, evasion: 4, sexiness: 2, critBonus: 1, resolve: 1 }
                },
                {
                    key: "scarf", slot: "ACCESSORY", shortName: "PilotScarf", longName: "pilot's scarf and headset",
                    description: "a red pilot's scarf and comm headset",
                    tooltip: "A long red scarf for the neck and a lightweight comm headset that clips over one ear, paired the way a famous fox pilot wears them. The headset pipes in local chatter and helps you keep track of a fight.",
                    price: 1200,
                    stats: { evasion: 2, critBonus: 2, sexiness: 1 },
                    resist: { freezing: 10 }
                }
            ],
            // Voice card. Lines per trigger: a list, or {low, high, final} by mind level.
            voice: {
                name: "the pilot",
                style: "calm, steady, encouraging; a squadron leader who looks out for his wingmates and carries a famous father's name",
                leaning: "Nice",
                locks: { hard: true }, // cruel choices get locked at high dominance
                lines: {
                    offer: ["You've got the look down. Fur, ears, the whole silhouette. But a look won't keep anyone alive out there. If you want, I'll ride along. Somebody ought to watch your back."],
                    accept: ["Good. I'll keep quiet unless it matters. You're the one flying; I'm just a voice on the comm."],
                    decline: ["Fair enough. It's your ship. Fly safe."],
                    dose: {
                        low: ["Another one? You already look the part. Save your credits for fuel.", "Easy. Changing the paint job doesn't change the pilot."],
                        high: ["There. Closer. It feels right, doesn't it?", "Good. A little more and nobody could tell us apart."],
                        final: ["We don't need those anymore."]
                    },
                    appearance: {
                        low: ["Somewhere behind your thoughts, a calm voice keeps a steady watch, like a wingmate on a quiet channel."],
                        high: ["The voice at the back of your head isn't so far back anymore. More and more, its calm feels like your own."]
                    },
                    removed: ["Understood. Signing off. You'll do fine without me. You always could."],
                    combatStart: {
                        low: ["Eyes up. Count them, find cover, then move.", "Stay calm. Let them make the first mistake.", "Don't get fancy. Clean shots, tight turns."],
                        high: ["We've done this a hundred times. Breathe, and fly.", "Nobody gets hurt on our watch who doesn't have to."],
                        final: ["Same as always. Keep it tight."]
                    },
                    combatWin: {
                        low: ["Good work. Check yourself for damage before you celebrate.", "That's how it's done.", "Not bad. Your father would've been proud of that one. Mine would have said the same."],
                        high: ["Clean. Just like we practiced.", "That's our win. Now let's see if anyone needs help."]
                    },
                    combatLoss: ["Get up. We regroup, we learn, we try again.", "It happens to everyone. What matters is what you do next."],
                    sleep: ["Get some rest. I'll keep watch.", "Sleep. The stars will still be there in the morning."],
                    fly: {
                        low: ["Feels good to be in the pilot's seat, doesn't it?", "Keep an eye on the scanners. Space is quiet right up until it isn't.", "Smooth launch. You've got a pilot's hands."],
                        high: ["This is where we belong.", "Throttle up. Let's see what's out there."]
                    },
                    nightShift: ["Morning. Don't be mad. You looked like you could use the help.", "You slept like a rock. I took care of a few things."],
                    resisted: ["...Your call, partner. It always is."],
                    outfitNudge: ["That jacket in your pack would fit you. Just saying.", "You'd fly better with the headset on. Trust me."],
                    lockDialogue: ["That's not who we are.", "No. We don't kick people when they're down.", "Find another way. There's always another way."],
                    lockOutfit: ["Leave it on. It's part of us now.", "That stays."],
                    pushBack: ["Alright. I'll give you some room."],
                    vr: ["Huh. That's a new way to meet someone. I'll keep quiet unless it matters. You fly; I'll watch your six."],
                    assert: {
                        low: ["Sorry. It just feels right this way.", "Don't panic. It's only fur."],
                        high: ["Better. This is how we're supposed to look.", "Closer. You can feel it too."],
                        final: ["There. Back the way we're meant to be."]
                    },
                    warn: ["We're close now. Closer than I meant to get. If you want to pull back, now's the time. I won't stop you."]
                }
            },
            // Narration when the mind meter first passes a level (mind layer only).
            milestones: {
                25: "You catch yourself scanning the room the way a pilot scans the sky, checking corners and exits before you've decided to. The habit isn't yours.",
                50: "More and more, the voice's opinions arrive before your own. Some choices simply feel wrong now, like flying with the safeties off. " + b("(Cruel options may be locked from here on.)"),
                75: "You've stopped noticing where your thoughts end and the pilot's begin. Last night you woke up halfway into a flight jacket, and the only surprise was how natural it felt. " + b("(Night shifts can now dress you.)")
            },
            vrText: "You settle the headset over your eyes and the program loads: a cockpit, a briefing room, a squadron's chatter, all of it so sharp you forget the visor within minutes. It walks you through a pilot's day from the inside: the habits, the calm, the way he checks on every wingmate before himself. Somewhere in the third hour you stop watching and start remembering.\n\nWhen you take the headset off, someone takes it off with you.",
            assertText: "You sleep restlessly. Somewhere under the dreams the pilot's sense of himself presses outward, the way a hand fills a glove, and your body gives a little to fit it.",
            nightShiftText: "Sometime in the night your body gets up without you. You have a vague memory of steady hands, a calm hum in your head, the feeling of being looked after.",
            restText: "You sleep deeply and dream of flying: a cockpit, a squadron calling in, a planet curving away under the wings.",
            resistText: "Halfway through the night you feel it: a steady hand on your thoughts, quietly rearranging. You push back. The hand withdraws, unoffended.",
            warnText: "You wake with someone else's dream still in your head: a cockpit, a squadron on comms, a name being called that isn't yours, and you answering to it without a thought. For a long moment you can't tell which of you is waking up.",
            final: {
                perk: "Imprinted",
                perkTip: "You have become Fox McCloud: a calm, steady pilot and squadron leader. Cruel choices are beneath you. +2 Reflexes, +2 Aim.",
                stats: { reflexesRaw: 2, aimRaw: 2 },
                personality: -30, // toward Nice
                text: function (pc) {
                    return "You wake up and know, before you open your eyes, that something has finished.\n\nThere's no voice at the back of your head anymore. There's no need for one. Its calm is your calm; its habits, the way it checks exits and counts friendlies, are simply how you think now. In the mirror, the orange fur, the white blaze and the green eyes aren't a costume over Steele. They're Fox McCloud's, and so are you: a pilot, a squad leader, someone who carries a famous father's name and tries every day to deserve it.\n\n" + pc.short + " Steele is still in there too, the way a callsign is part of a name. You find you don't mind at all.\n\n" + b("You have become Fox McCloud. (Perk gained: Imprinted.)");
                },
                appearance: "You aren't wearing his look anymore; you're Fox McCloud, through and through, and anyone who knows the name can see it.",
                remove: "Your hands shake as the imprint lets go. The pilot's calm drains out of you like fuel from a cut line, and what's left behind is you: Steele, a little shaken, still wearing a famous fox's fur."
            },
            takeover: [
                function () {
                    return "I wake up in someone else's bunk. No. Mine.\n\nIt takes a moment to sort out whose memories are whose. A sprawling inheritance, a cousin with a grudge, a string of probes scattered across the frontier: Steele's life. I know it the way I'd know a mission briefing, every detail filed and ready, none of it mine. Steele's own voice is very small now, somewhere far back on a channel I don't need to monitor.\n\nI get dressed. Jacket, scarf, headset. My fur is right, my eyes are right, my tail is right. I check the ship's systems twice out of habit, and they're good, and that's good. Somebody has to fly her.";
                },
                function () {
                    return "Weeks later, the ship answers to a new callsign.\n\nThe crew notices, of course. The captain who used to haggle over every credit now takes every distress call on the board and won't hear a word about the detours. The probes still get found, eventually. The inheritance is still a prize worth chasing. But the pilot in the captain's chair isn't chasing it for Steele.\n\nSomewhere far back, on that quiet channel, Steele has stopped answering. Fox McCloud doesn't notice when it happens. He's busy flying.";
                }
            ]
        },
        // ---- group g1 ----
    krystal: {
        name: "Krystal",
        item: {
            shortName: "KrystalLook",
            longName: "a vial labeled Krystal Look-Alike",
            description: "a vial of Krystal Look-Alike",
            tooltip: "A slim vial of deep blue serum, capped in white, with a pair of pilot's wings stamped on the label. The fine print promises the look of a famous blue fox pilot, a few changes per dose: long fox ears and a bushy tail, blue fur with a white muzzle, chest and tail tip, teal eyes, brown tribal markings along the belly and tail, a lean athletic build and long blue hair, and everything else to match. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 4000
        },
        // VR imprint program: puts the voice in without the vial. Reusable.
        vr: {
            shortName: "KrystalVR",
            longName: "a VR imprint program: Krystal",
            description: "a VR imprint program of Krystal",
            tooltip: "A compact VR headset, one program loaded: a full-immersion \"day in the life\" of the squadron leader the wing still briefs about — morning calls to last pass, the standards, the no-shortcuts. Personality imprint, the box says, cosmetic and reversible; the fine print notes that an imprinted mind may, over time, expect a body to match. Reusable.",
            price: 6000
        },
        shop: { jade: { level: 4 } },
        // Applied in this order, PER_DOSE changes at most per dose.
        parts: [
            { part: "ears", type: "TYPE_VULPINE", flags: ["FLAG_TAPERED", "FLAG_FURRED", "FLAG_LONG"] },
            { part: "tail", type: "TYPE_VULPINE", count: 1, flags: ["FLAG_LONG", "FLAG_FURRED", "FLAG_FLUFFY"] },
            { part: "skin", type: "SKIN_TYPE_FUR", flags: [] },
            { part: "fur", color: "blue" },
            { part: "face", type: "TYPE_VULPINE", flags: ["FLAG_MUZZLED"] },
            { part: "eyes", type: "TYPE_VULPINE", color: "teal" },
            { part: "arms", type: "TYPE_VULPINE", flags: ["FLAG_FURRED", "FLAG_PAWS"] },
            { part: "legs", type: "TYPE_VULPINE", flags: ["FLAG_DIGITIGRADE", "FLAG_PAWS", "FLAG_FURRED"] },
            { part: "hair", color: "blue", length: 8 },
            // two-tone fur: areas are "muzzle", "chest", "belly", "tail tip", "hands", "feet"
            { part: "markings", color: "brown", areas: ["belly", "tail tip"] },
            // ranges; a dose moves each stat one step toward its range
            { part: "build", tallness: [63, 68], tone: [40, 60], thickness: [20, 35] },
            { part: "cock", type: "TYPE_VULPINE" },
            { part: "vagina", type: "TYPE_VULPINE" }
        ],
        text: {
            ears: function () {
                return "A sharp itch runs up the sides of your head. Your ears draw upward and narrow, a short blue pelt racing over them as they stretch into two tall, pointed fox ears that pick up a door creak from three rooms away. They swivel toward every sound in the room before you've even decided to listen. " + b("You now have long blue fox ears!");
            },
            tail: function (pc, t, had) {
                if (had) return "Your " + (pc.tailCount > 1 ? "tails shiver and draw together, folding into one" : "tail shivers, then fills out") + ". When the tingling stops you're left with a single long fox's brush, deep blue and dense, heavy enough to sway when you think hard. " + b("You now have one bushy blue fox tail!");
                return "Pressure builds at the base of your spine, then gives with an almost comical pop. Something long and heavy unfurls behind you and sweeps the floor: a fox's tail, thick with deep blue fur and ending in a soft brush. It flicks when you're annoyed, and you're annoyed a lot for the next minute. " + b("You now have a bushy blue fox tail!");
            },
            skin: function () {
                return "Your skin prickles all over. A fine blue down shows up on your forearms first, then everywhere at once, thickening into a short, sleek pelt that lies flat and cool against your body. " + b("You are covered in fur!");
            },
            fur: function (pc, t) {
                return "The color of your fur runs like ink in water and settles into a deep, clean " + t.color + " from the tips of your ears to the brush of your tail. " + b("Your fur is now " + t.color + "!");
            },
            face: function () {
                return "Your jaw aches, then pushes forward. Your nose darkens and cools as your face stretches into a narrow, clean vulpine muzzle, whiskers twitching at its sides. You open and close your mouth a few times, getting used to the new length of it. " + b("You now have a fox's muzzle!");
            },
            eyes: function (pc, t) {
                return "Your vision blurs, then snaps back sharper than before. In the nearest reflective surface a pair of fox eyes looks back at you, irises a vivid " + t.color + ", the kind of eyes that seem to be taking inventory of everything in the room. " + b("You now have " + t.color + " fox eyes!");
            },
            arms: function () {
                return "Fur creeps down your arms to your wrists. The pads of your fingers firm up into soft, dark paw pads, though your hands stay nimble enough for a flight stick. " + b("You now have furred fox arms with paw pads!");
            },
            legs: function (pc, t, had) {
                if (had !== 2) return "Your lower body knots and pulls, reshaping itself into two legs. They lengthen, your heels lift and your feet stretch into paws, and you find your balance on the balls of them: digitigrade fox legs built for quick starts. " + b("You now have two digitigrade fox legs!");
                return "Your legs buckle as your heels lift and your feet lengthen. You catch yourself on the balls of your new paws, standing digitigrade on furred fox legs built for quick starts. " + b("You now have digitigrade fox legs!");
            },
            hair: function (pc, t) {
                return "Your hair warms to match your fur, the same " + t.color + " from scalp to tail, and it grows out long as you watch, falling past your shoulders in a weight you have to get used to. " + b("Your hair is now " + t.color + "!");
            },
            markings: function (pc, t) {
                return "The fur along your belly pales first, then thin " + t.color + " lines bloom across it like old ink, and a band of the same pattern winds down your tail. They sit on you like a set of marks you've earned somewhere and can't quite remember earning. " + b("Your fur now has " + t.color + " markings on your " + listText(t.areas) + "!");
            },
            build: function (pc, t, ch) {
                return "Your whole body tightens like a pulled strap: " + listText(ch) + " as your build settles into something slender, springy and precise, a fighter who has spent years outworking everyone in the room. " + b("Your build has changed!");
            },
            cock: function (pc, t, info) {
                return "Heat pools at the root of your " + info.before + ". " +
                    (info.sheathed ? "It slips back into its sheath and comes out changed" : "A furred sheath swells up around its base and the shaft slides home into it, then slides back out changed") +
                    ": slick, deep red, tapering to a narrow point, with a firm knot near the base that swells while you watch and then softens again. " + b("You now have a fox cock!");
            },
            vagina: function (pc, t, info) {
                return "Your " + info.before + " grows warm and puffy. Your lips swell darker and fuller around a slick, spade-shaped entrance, the way a vixen's would be, and the new shape is a lot more sensitive than you expected. " + b("You now have a fox pussy!");
            }
        },
        done: "You check yourself over in the nearest reflective surface. Blue fur, a white muzzle and chest, a white tip on a long, bushy tail, teal eyes, long blue hair, brown marks along the belly like a set of earned sigils. It's the look of a pilot who has been the best on the wing for a long time, and on you it's flawless. The expression in the glass is still yours, though, and it's standing a half-inch straighter than it should be. You are Steele, in the most convincing costume in the galaxy, already holding herself to a standard.",
        outfit: [
            {
                key: "jacket", slot: "ARMOR", shortName: "FlightJkt", longName: "blue flight jacket",
                description: "a blue flight jacket",
                tooltip: "A fitted flight jacket in deep blue and white, cut close enough to move in and reinforced where a cockpit strap bears, with fingerless gloves tucked into one pocket and a pair of sturdy boots that come with it. The kind of thing a certain famous blue fox made popular. Comfortable in a cockpit, and the padding takes a hit better than it looks.",
                price: 2400,
                stats: { defense: 5, evasion: 4, sexiness: 2, critBonus: 1 }
            },
            {
                key: "gloves", slot: "ACCESSORY", shortName: "PilotGloves", longName: "fingerless pilot gloves and comm line",
                description: "fingerless pilot gloves and a thin comm line",
                tooltip: "A pair of fingerless gloves with reinforced knuckles and a thin comm line running up one wrist, worn the way a famous blue fox wears them. They keep your grip steady and let the channel stay open, so a good call doesn't have to wait for a good landing.",
                price: 1400,
                stats: { evasion: 2, critBonus: 2, sexiness: 1 }
            }
        ],
        // Voice card. Lines per trigger: a list, or {low, high, final} by mind level.
        voice: {
            name: "the leader",
            style: "proud, dutiful, exacting; a squadron leader who holds herself to the highest standard in the room and quietly expects the same of everyone else",
            leaning: "Nice",
            locks: { hard: true }, // cruel choices get locked at high dominance
            lines: {
                offer: ["You've got the look down. Fur, ears, the whole silhouette. What's missing is the discipline. If you want, I'll stand behind you until it's there. Somebody has to."],
                accept: ["Good. You fly, I'll watch the wing. Keep your calls clean and your formation tight, and we'll get through this."],
                decline: ["Then you fly alone. I won't follow a captain who can't be trusted to hold the line."],
                dose: {
                    low: ["Another one? You're close, but your stance is giving you away. A leader carries herself like she already won.", "Easy. The fur isn't the hard part. The weight of the wing is."],
                    high: ["There. That's it. The way you stand when the briefing starts, I can see it.", "Good. Hold that. When you walk into a room now, you walk in like it belongs to you."],
                    final: ["We don't need those anymore. The standard is in your bones now."]
                },
                appearance: {
                    low: ["Somewhere behind your thoughts, a voice stands at attention, quietly checking the formation of your day."],
                    high: ["The standard lives in your shoulders now, and when you fall short of it, it hurts more than any crash. That's the standard, and the standard is yours now."]
                },
                removed: ["Understood. I'll step back. You've earned the standard this far, don't let it slip on purpose."],
                combatStart: {
                    low: ["Wing, form up. Watch the gaps, not the shine.", "Stay disciplined. The first mistake will be theirs.", "Keep your hands clean. Precision beats volume."],
                    high: ["We've flown this formation until it's muscle. Breathe, hold it, win it.", "Nobody on this wing gets left behind. That's the only rule I care about."],
                    final: ["Hold formation. I'll make sure of it."]
                },
                combatWin: {
                    low: ["Good work. Run your damage report before you celebrate. I always do.", "That's how it's done. Clean.", "Not bad. The wing would've called that a win. I'll hold you to a higher bar."],
                    high: ["Clean wing. Nobody lost their nerve. That's what I asked for, and that's what I got.", "Good. Now count the stragglers. The victory doesn't count until they're counted."]
                },
                combatLoss: ["On your feet. We took a hit, we'll find the seam, we go back through it.", "It happens to the best. What matters is what you do with the next pass."],
                sleep: ["Get some rest. The standard doesn't stop, but you do need to sleep.", "Sleep. The wing will still be there in the morning."],
                fly: {
                    low: ["Feels good to be in the pilot's seat, doesn't it?", "Keep an eye on the scanners. Discipline first, wonder second.", "Launch was clean, and the formation held true without your asking. That's a leader's hands — the wing sees it first, and the wing always does."],
                    high: ["The standard settles in — posture first, then the rest follows. You'd run a briefing on it now without thinking.", "Throttle up. Let's see what's out there."]
                },
                nightShift: ["Morning. Don't be mad. You were running on empty and I could see it in your hands. I fixed what needed fixing.", "You slept, and the wing ran the night watch without a scratch. That's what a leader is for, and I'd run it again before you finished counting sheep."],
                resisted: ["...Your call, partner. It always is."],
                outfitNudge: ["That flight suit in your pack fits you now. You know it. I know it.", "You'd fly cleaner with the gloves on. Trust me."],
                lockDialogue: ["That's not how we do things. We don't make people smaller to make ourselves taller.", "Stand them up before you send them down. There's always an honorable way."],
                lockOutfit: ["Leave it on. The standard wears better when it's visible, and the wing checks the uniform before it checks anything else.", "That stays. You've earned it."],
                pushBack: ["Alright. I'll give you some room. Don't waste it."],
                vr: ["Huh. That's a new way to meet someone. I'll keep quiet unless it matters. You fly; I'll hold the standard."],
                assert: {
                    low: ["Sorry if it's sudden — the line settles in before the mind does. Hold it, and the rest of you will catch up.", "Breathe. Fur's a detail — posture is the whole standard, and the standard is already standing."],
                    high: ["Better. This is how we're supposed to carry ourselves.", "Closer. It's holding — in your shoulders first, in your thoughts second, and the standard always lands that way. That's why it stands."],
                    final: ["There it is. The wing's at attention, and the standard stands exactly where it always did."]
                },
                warn: ["The standard is almost entirely yours now. If you want to step back from it, say so plainly and I'll step aside. That's the courtesy you've earned, and I won't make it harder than it already is."]
            }
        },
        // Narration when the mind meter first passes a level (mind layer only).
        milestones: {
            25: "You catch yourself standing a half-inch straighter than the room calls for, and checking the shoulders of everyone near you before your own. The habit isn't yours.",
            50: "More and more, the voice's opinions arrive before your own. Some choices simply feel wrong now, like flying with the safeties off. " + b("(Cruel options may be locked from here on.)"),
            75: "You've stopped noticing where you end and the leader begins. Last night you woke up already halfway into a blue flight jacket, and the only surprise was how right the standard felt. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The headset seals and a briefing room resolves around you: a cockpit, a wing at attention, the calm of a leader who checks on every wingmate before herself. The program doesn't narrate; it just lets you live the day from the inside, the standards, the no-shortcuts, the way the crew holds themselves a half-inch straighter. By the third hour you aren't watching; you're remembering. Take the headset off and someone's already standing at attention with you.",
        assertText: "You don't sleep so much as stand watch over your own dreams, and you wake with the ceiling already checked. Under the dreams, a leader's sense of herself presses outward, the way a standard bends the room around it, and your posture straightens a half-inch without your asking.",
        nightShiftText: "Your body gets up in the night and does its own rounds while you sleep. In the morning there's a vague memory of a calm hum, of steady work, of the feeling of being held to a standard you'd never admit is yours.",
        restText: "You sleep deeply and dream of formation: a cockpit, a wing in tight line, a planet curving away under the fuselage, and the quiet satisfaction of a standard met.",
        resistText: "Halfway through the night you feel it: a steady hand on your thoughts, quietly re-racking them. You push back, and the hand withdraws, unoffended, like a wing leader told to stand down.",
        warnText: "The dream won't let go when you wake: a briefing room, a wing at attention, and a name you're answering to without a second thought. For a long moment you can't tell which of you just gave the order.",
        final: {
            perk: "Imprinted",
            perkTip: "You have become Krystal: a proud, dutiful leader who holds herself to a high standard. Cruel choices are beneath you. +2 Reflexes, +2 Aim.",
            stats: { reflexesRaw: 2, aimRaw: 2 },
            personality: -25, // toward Nice
            text: function (pc) {
                return "You wake up in the command bunk with the standard still on your back, and the crew is already at the ready, and you check the wall before you check the ceiling, and you check them before you check yourself, and it takes a long moment before you stop reaching for the weight you used to be told about and realize it's yours now. It fits. It was always going to fit. The only surprise is how long the ship had been waiting for you to stop being briefed on the standard and start being the one who holds it straight.\n\n" + pc.short + " Steele is still in there, the way a callsign stays in a pilot, and the callsign is the point. The standard was never the rank, it was the person, and you've stopped noticing where your thoughts end and the leader's begin, and that's the whole of it, and it's not a loss, it's a promotion, and the ship knows it, and the crew knows it, and the probes logged it the day you stopped standing a half-inch shorter than you should.\n\n" + b("You have become Krystal. (Perk gained: Imprinted.)");
            },
            appearance: "You aren't wearing her look anymore; you're Krystal, through and through, and anyone who flew with her would know it.",
            remove: "Your hands shake as the imprint lets go. The leader's calm drains out of you like a held breath finally released, and what's left behind is you: Steele, a little unsteady, still wearing a famous blue fox's fur."
        },
        takeover: [
            function () {
                return "I wake in the command bunk, and the first thing I do is check the ceiling, then the wall, then my own breathing, and only then allow myself to be awake. The sheet is cold where I lay, the scratch on the frame, the light through the hatch — I know this ship the way you know a body you've carried for years: where it aches, where it's been patched, where it will hold. The crew is already out, already at the ready, and somewhere in the quiet, before the noise comes back, I understand the weight of it — the standard, the way I check on every wingmate before I check on myself. I didn't choose the weight. The weight just chose to live here.";
            },
            function () {
                return "Weeks later, the ship runs on the standard. Not mine, anymore — the crew's. They hold themselves a half-inch straighter, they check the wall before the ceiling, they check each other before they check themselves, and they do it the way I would, which means the standard is no longer a thing I carry. It's a thing the ship has. The probes log it the same way: not an owner, a habit. And when I walk the deck now, I don't correct them. I just stand a little straighter, and the deck stands with me, and that's the whole of it, and it's more than I asked for.";
            }
        ]
    },
    falco: {
        name: "Falco",
        item: {
            shortName: "FalcoLook",
            longName: "a vial labeled Falco Look-Alike",
            description: "a vial of Falco Look-Alike",
            tooltip: "A slim vial of cobalt serum, capped in red, with a pair of pilot's wings stamped on the label. The fine print promises the look of a famous blue falcon pilot, a few changes per dose: feathered avian ears and a tufted tail, blue feathers with a pale chest, red streaks over yellow eyes, a long hooked beak, taloned feet, a lean wiry build and feathered wings, and everything else to match. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 4000
        },
        // VR imprint program: puts the voice in without the vial. Reusable.
        vr: {
            shortName: "FalcoVR",
            longName: "a VR imprint program: Falco",
            description: "a VR imprint program of Falco",
            tooltip: "A compact VR headset with one program loaded — a full-immersion \"day in the life\" of a blue falcon ace who treats every sky like a stage and most of the audience like an understudy. Personality imprint, the box says; cosmetic, reversible. Fine print: an imprinted mind may, over time, expect a body to match. Reusable.",
            price: 6000
        },
        shop: { jade: { level: 4 } },
        // Applied in this order, PER_DOSE changes at most per dose.
        parts: [
            { part: "ears", type: "TYPE_AVIAN", flags: ["FLAG_TUFTED", "FLAG_FEATHERED"] },
            { part: "tail", type: "TYPE_AVIAN", count: 1, flags: ["FLAG_TUFTED", "FLAG_FEATHERED"] },
            { part: "skin", type: "SKIN_TYPE_FEATHERS", flags: [] },
            { part: "fur", color: "blue" },
            { part: "face", type: "TYPE_AVIAN", flags: ["FLAG_BEAK"] },
            { part: "eyes", type: "TYPE_AVIAN", color: "yellow" },
            { part: "arms", type: "TYPE_AVIAN", flags: ["FLAG_FEATHERED", "FLAG_FANGED"] },
            { part: "legs", type: "TYPE_AVIAN", flags: ["FLAG_DIGITIGRADE", "FLAG_SCALED"] },
            { part: "hair", color: "blue" },
            // two-tone feathers: areas are "muzzle", "chest", "belly", "tail tip", "hands", "feet"
            { part: "markings", color: "white", areas: ["chest"] },
            // ranges; a dose moves each stat one step toward its range
            { part: "build", tallness: [64, 69], tone: [35, 55], thickness: [20, 35] },
            { part: "wings", type: "TYPE_AVIAN", flags: ["FLAG_FEATHERED", "FLAG_LONG"] },
            { part: "cock", type: "TYPE_AVIAN" },
            { part: "vagina", type: "TYPE_AVIAN" }
        ],
        text: {
            ears: function () {
                return "A soft rustle runs over the top of your head. Your ears draw upward and narrow, a short blue feathering racing over them as they settle into two tall, sharp tufts angled like antennas tuned to whatever sounds interesting. You tilt your head without deciding to. " + b("You now have blue avian ears!");
            },
            tail: function (pc, t, had) {
                if (had) return "Your " + (pc.tailCount > 1 ? "tails shiver and draw together, folding into one" : "tail shivers, then fills out") + ". When the tingling stops you're left with a single long falcon's tail, stiff blue feathers fanned rudder-wide, heavy enough to swivel when you walk. " + b("You now have one falcon tail!");
                return "A tingle runs down the base of your spine and a fan of stiff blue feathers unfurls behind you: a falcon's tail, all rudder and show. It fans out when you're excited, and you're excited about almost everything. " + b("You now have a falcon's tail!");
            },
            skin: function () {
                return "Your skin tightens, then peels back into a close coat of down that feathers over it as you watch, a sleek blue plumage that lies flat when you're still and fluffs out when you're not. " + b("You are covered in feathers!");
            },
            fur: function (pc, t) {
                return "The color of your plumage settles like ink in water into a deep, bright " + t.color + " from crest to tail, the blue of a sky that's about to get interesting. " + b("Your feathers are now " + t.color + "!");
            },
            face: function () {
                return "Your jaw aches and pushes out, hardening as it goes, your nose and beak fusing into a long, hooked falcon beak with a clean break at the tip. Red streaks burn in over your eyes as you watch, like war paint drawn by a hand that likes a good rivalry. You open and close it a few times. It clicks. " + b("You now have a falcon's beak!");
            },
            eyes: function (pc, t) {
                return "Your vision blurs, then snaps back, and the colors sharpen at the edges the way a racer's do. In the nearest reflective surface a pair of raptor eyes looks back, irises a flat, hard " + t.color + " that is already sizing up the room. " + b("You now have " + t.color + " raptor eyes!");
            },
            arms: function () {
                return "Feathers creep down your arms past your wrists, and your fingertips shorten and hook into dark claws, sharp enough to dent a cockpit frame. You flex them and grin at the reflex. " + b("You now have feathered falcon arms with talons!");
            },
            legs: function (pc, t, had) {
                if (had !== 2) return "Your lower body knots and pulls, reshaping itself into two legs. They lengthen, your heels lift and your toes shorten and hook, and you find your balance on the balls of your feet: digitigrade falcon legs, all spring and strike, built to launch from a standstill. " + b("You now have two digitigrade falcon legs!");
                return "Your legs buckle as your heels lift and your feet lengthen. You catch yourself on the balls of your new talons, standing digitigrade on scaled falcon legs built to launch from a standstill. " + b("You now have digitigrade falcon legs!");
            },
            hair: function (pc, t) {
                return "Your hair warms into a close crest of " + t.color + " feathers along the back of your skull, and it settles into a proud forward sweep that looks good at speed. " + b("Your hair is now a " + t.color + " feather crest!");
            },
            markings: function (pc, t) {
                return "The feathers across your chest lighten first, fading to a clean " + t.color + " wash from the collar down, like a scarf made of cloud. " + b("Your plumage now has " + t.color + " markings on your " + listText(t.areas) + "!");
            },
            build: function (pc, t, ch) {
                return "Your whole body tightens like a pulled strap: " + listText(ch) + " as your build settles into something lean, coiled and spring-loaded, a fighter built for altitude and bad attitudes. " + b("Your build has changed!");
            },
            wings: function (pc, t) {
                return "A seam splits down each side of your back and two long blue wings fold out from it, primary feathers fanning wide enough to block the light. You flex them once and feel the whole room get bigger. " + b("You now have falcon wings!");
            },
            cock: function (pc, t, info) {
                return "Heat pools at the root of your " + info.before + ". " +
                    (info.sheathed ? "It slips back into its sheath and comes out changed" : "A sleek sheath of down swells up around its base and the shaft slides home into it, then slides back out changed") +
                    ": smooth and bright, tapering to a fine point, with a hook of a tip that catches the light. " + b("You now have a falcon cock!");
            },
            vagina: function (pc, t, info) {
                return "Your " + info.before + " grows warm and puffy. Your lips darken and fullen around a slick, narrow entrance, all sleek angles the way a falcon's would be, and the new shape is a lot more sensitive than you expected. " + b("You now have a falcon pussy!");
            }
        },
        done: "You check yourself over in the nearest reflective surface. Blue plumage, a pale chest, a beak with a clean break, red streaks over yellow eyes, wings that catch every light in the room. It's the look of a pilot who has never once doubted he's the best in the sky, and on you it's flawless. The expression in the glass is still yours, though, a little too pleased with itself. You are Steele, in the most convincing costume in the galaxy, and the costume is already showing off.",
        outfit: [
            {
                key: "jumpsuit", slot: "ARMOR", shortName: "FlightSuit", longName: "blue falcon flight suit",
                description: "a blue falcon flight suit",
                tooltip: "A fitted flight suit in cobalt blue with a red collar and white racing trim, cut for high-G dives and full-speed stunts, with a pair of sturdy boots that come with it. The kind of thing a certain famous fighter ace made popular. Comfortable in a cockpit, and it takes a hit better than it looks.",
                price: 2400,
                stats: { defense: 5, evasion: 4, sexiness: 2, critBonus: 1 }
            },
            {
                key: "goggles", slot: "ACCESSORY", shortName: "AceGoggles", longName: "red aviator goggles",
                description: "a strap of red aviator goggles",
                tooltip: "A strap of red aviator goggles for the brow, with a thin comm line running down one temple, worn the way a certain famous fighter ace wears them. They keep the wind off your eyes and keep the channel open for bragging rights.",
                price: 1200,
                stats: { evasion: 2, critBonus: 2, sexiness: 1 },
                resist: { freezing: 5 }
            }
        ],
        // Voice card. Lines per trigger: a list, or {low, high, final} by mind level.
        voice: {
            name: "the ace",
            style: "brash, competitive, full of show-off energy; a fighter who measures everything against himself and loses to almost nobody on purpose",
            leaning: "Mischievous",
            locks: { mischievous: true }, // mischievous choices get locked at high dominance
            lines: {
                offer: ["Oh, you've got the feathers. You've got the beak. What you don't have is me in the seat. I can fix that. I always do."],
                accept: ["Good. You fly. I'll be the reason you don't look dumb doing it. Fair warning: I'll tell you exactly how you did it."],
                decline: ["Suit yourself. Go lose gracefully. I'll be here, winning."],
                dose: {
                    low: ["Another one? You're close, but the hands are still trying to show off the landing. Relax into the beak first, and the hands will stop auditioning.", "Easy. The paint job is good. The attitude takes another pass."],
                    high: ["There. Now the feathers mean it. Now when you land, people look up.", "Good. You're getting the posture. Hold it."],
                    final: ["We don't need those anymore. I'm in the seat now. That's the whole job."]
                },
                appearance: {
                    low: ["Somewhere behind your thoughts, a cocky voice keeps score, the way a pilot checks the scoreboard after every pass."],
                    high: ["The pride lives in your shoulders now, and the room keeps getting smaller by comparison, and the smaller is the part you're made for. That's the seat, and the seat is yours now."]
                },
                removed: ["Understood. I'll step out of the seat. Fly it like it's yours, and don't embarrass us. I'll be watching from the crowd."],
                combatStart: {
                    low: ["Look at you all. Count 'em, then make 'em wish they'd stayed grounded.", "Stay fast. The first move wins, the last move loses.", "Don't hold back. Nobody remembers the one who was careful."],
                    high: ["This is my favorite kind of sky. Full throttle.", "They wanted the best. They got us."],
                    final: ["Full throttle. I don't need a second chance, I need a second sky."]
                },
                combatWin: {
                    low: ["That's how it's done. Everyone else is doing the imitation now.", "Good. I'll take the win and the picture.", "Not bad. Next one, I land on top of the wreckage."],
                    high: ["Clean. And I keep the picture — that's the deal with a clean one: it hangs where everyone can lose to it.", "That's our win. Now the scoreboard says what I say."]
                },
                combatLoss: ["Ow. That one stings. Stings mean I was close. Next one's bigger.", "Down? I'm always down right before I come in from everywhere at once."],
                sleep: ["Rest. Even the best need sleep to dream about the next dogfight.", "Eyes closed. The sky doesn't stand down, so I won't either — it keeps watch and keeps the scoreboard, and the scoreboard's mine."],
                fly: {
                    low: ["Feel that? That's the seat finally agreeing with you, and it agrees loud, and loud's the part I'm made for.", "Full throttle. Wonder later, win now.", "Clean off the pad, and you didn't check your mirrors — you already knew. Racer's hands, and the sky noticed before the room did."],
                    high: ["This is where I live. Hold it.", "Full throttle. Let the whole sky see."]
                },
                nightShift: ["Morning. You slept like a person who lost, and that's the only kind of sleep that counts. I kept the wing clean and the scoreboard honest while you were under. You're welcome, and I won't say it twice.", "You were out. I kept the wing. The scoreboard doesn't care who kept it clean, and that's the whole point."],
                resisted: ["Mm. Your call. It was always the seat's call. I'll be here when you want to fly again, and the scoreboard's already counting, because the scoreboard's mine, and mine's the part I keep."],
                outfitNudge: ["That flight suit in your pack fits you now. Wear it. I'll be the one who noticed first.", "You'd fly sharper with the goggles on. Don't make me ask twice."],
                lockDialogue: ["That's not how I win. I don't kick people when they're down, I just make sure they stay down.", "Show off, don't spoil. There's a difference, and I live in it."],
                lockOutfit: ["Keep it on — the show has a costume now, and the costume has a winner in it.", "That stays. The show needs it."],
                pushBack: ["Alright. You have your seat. Don't crash it."],
                vr: ["Huh. New way to meet. I'll keep the channel loud unless it matters. You fly. I'll be the reason they remember you."],
                assert: {
                    low: ["Sorry — the feathers get ahead of the apologies. Hold the attitude, and the feathers will behave. That's the trick, and it's my trick.", "Relax. Feathers are decoration. The show is what the room pays to see, and the show just opened."],
                    high: ["Better. That's a landing with my name on it, and I always check the name first.", "Almost. You can feel it carrying the show now, and the show doesn't ask for permission — it takes the applause first."],
                    final: ["There. The sky's got its ace back, and the landing was on purpose."]
                },
                warn: ["You're in deep now, and deep is where the good part starts. If you want out of the seat before it's over, the door's right there, and I won't hold it shut. But I'd be lying if I said I wasn't keeping score on how it ends."]
            }
        },
        // Narration when the mind meter first passes a level (mind layer only).
        milestones: {
            25: "You catch yourself checking the scoreboard of every room you walk into, ranking everyone in it before you've decided to care. The habit isn't yours.",
            50: "More and more, the voice's pride arrives before your own opinions do. Some choices simply feel wrong now, like a stunt that doesn't land. " + b("(Mischievous options may be locked from here on.)"),
            75: "You've stopped noticing where you end and the ace begins. Last night you woke up already halfway into a blue flight suit, and the only surprise was how good you looked. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The headset seals and a sky full of targets resolves around you: a cockpit, the sharp edge of an ace who has never once doubted he's the best in it. The program doesn't narrate; it just lets you live the day from the inside, the pride, the speed, the way he shows off without ever looking like he's trying. By the third hour you aren't watching; you're remembering. Take the headset off and the win's already in your hands.",
        assertText: "You sleep light, the way a pilot sleeps, and you wake already halfway to the top. Under the dreams, an ace's sense of himself presses outward, the way a bird fills the whole sky from the inside, and your shoulders square to a win that hasn't happened yet.",
        nightShiftText: "Your body gets up in the night and runs its own drills while you sleep. In the morning there's a vague memory of a cocky hum, of the feel of a clean landing, of the feeling of being set up to win.",
        restText: "You sleep deeply and dream of a sky: a cockpit full of targets, a dogfight that ends exactly the way it was supposed to, and a landing that makes the whole crew look up.",
        resistText: "Halfway through the night you feel it: a cocky hand on your thoughts, quietly rearranging them into something that lands better. You push back, and the hand withdraws, unbothered, like an ace who was never going to lose.",
        warnText: "The dream follows you out of sleep: a cockpit, a scoreboard climbing, and a name you're answering to without a second thought. For a long moment you can't tell which of you just took the win.",
        final: {
            perk: "The Ace",
            perkTip: "You have become Falco: a brash, competitive ace who measures everything against himself and loses to almost nobody. Sneaky, showy choices are above him. +2 Reflexes, +1 Aim.",
            stats: { reflexesRaw: 2, aimRaw: 1 },
            personality: 5, // toward Hard
            text: function (pc) {
                return "You wake up with the win still in your hands and the scoreboard still climbing in your head, and the whole ship feels tilted toward the front of a ranking you never agreed to, and it takes a long moment before you stop checking the board and realize you are the board. You didn't climb to the top. The top climbed to you, and it landed, and it lands clean, and the only surprise is how long the sky had been waiting for you to stop being told you were the best and start being the one the rest of the sky measures against.\n\n" + pc.short + " Steele is still in there, the way an ace's name stays in a win, and the name is the point. The win was never the fight, it was the person, and you've stopped noticing where your thoughts end and the ace's begin, and that's the whole of it, and it's not a loss, it's a landing, and the ship knows it, and the crew looks up, and the probes logged it the day you stopped checking the scoreboard and started being the one it checks.\n\n" + b("You have become Falco. (Perk gained: The Ace.)");
            },
            appearance: "You aren't wearing his look anymore; you're Falco, through and through, and anyone who flew against him would know it.",
            remove: "Your hands shake as the imprint lets go. The ace's pride drains out of you like fuel from a cut line, and what's left behind is you: Steele, a little quieter, still wearing a famous fighter's feathers."
        },
        takeover: [
            function () {
                return "The first thing I know when I wake is that I won. I don't remember the fight, and I don't need to — the body knows it the way you know a name. My shoulders are set, my hands are steady, and the whole ship feels tilted toward the front of a ranking I never agreed to. The crew is out, mid-chatter, and I can feel the scoreboard of the room before I've decided to care. I didn't choose the win. The win just chose to live here, and it's got its eyes on the rest of the sky.";
            },
            function () {
                return "Weeks later, the crew flies the way I do. Not on command — by infection. They pull the stunts, they take the clean landings, they look up at the sky a half-second too eagerly, and they do it with the same pride I do, which means the win is no longer a thing I keep. It's a thing the ship does. The probes log it the same way: not a captain, a standard of speed. And when I land now, I don't show off. I just let the crew look up, and the looking up is the point, and it's, technically, the best part.";
            }
        ]
    }
,
    peppy: {
        name: "Peppy",
        item: {
            shortName: "PeppyLook",
            longName: "a vial labeled Peppy Look-Alike",
            description: "a vial of Peppy Look-Alike",
            tooltip: "A slim vial of grey-green serum, capped in faded brass, with a dented cap and a label that's seen better decades, stamped with an old squadron's badge. The fine print promises the look of a famous old soldier, a few changes per dose: long fox ears and a worn bushy tail, grey fur going white at the muzzle, chest and tail tip, steady blue eyes, a wiry older build and a salt-and-pepper crop of hair, and everything else to match. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 4000
        },
        // VR imprint program: puts the voice in without the vial. Reusable.
        vr: {
            shortName: "PeppyVR",
            longName: "a VR imprint program: Peppy",
            description: "a VR imprint program of Peppy",
            tooltip: "A compact VR headset with a single program loaded: a full-immersion \"day in the life\" of a gruff old soldier who has lost a lot of friends and still stands for everyone who's left. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
            price: 6000
        },
        shop: { jade: { level: 4 } },
        // Applied in this order, PER_DOSE changes at most per dose.
        parts: [
            { part: "ears", type: "TYPE_VULPINE", flags: ["FLAG_TAPERED", "FLAG_FURRED", "FLAG_LONG"] },
            { part: "tail", type: "TYPE_VULPINE", count: 1, flags: ["FLAG_LONG", "FLAG_FURRED", "FLAG_FLUFFY"] },
            { part: "skin", type: "SKIN_TYPE_FUR", flags: [] },
            { part: "fur", color: "grey" },
            { part: "face", type: "TYPE_VULPINE", flags: ["FLAG_MUZZLED", "FLAG_FURRED"] },
            { part: "eyes", type: "TYPE_VULPINE", color: "blue" },
            { part: "arms", type: "TYPE_VULPINE", flags: ["FLAG_FURRED", "FLAG_PAWS"] },
            { part: "legs", type: "TYPE_VULPINE", flags: ["FLAG_DIGITIGRADE", "FLAG_PAWS", "FLAG_FURRED"] },
            { part: "hair", color: "grey" },
            // two-tone fur: areas are "muzzle", "chest", "belly", "tail tip", "hands", "feet"
            { part: "markings", color: "white", areas: ["muzzle", "chest", "tail tip"] },
            // ranges; a dose moves each stat one step toward its range
            { part: "build", tallness: [60, 65], tone: [45, 65], thickness: [25, 45] },
            { part: "cock", type: "TYPE_VULPINE" },
            { part: "vagina", type: "TYPE_VULPINE" }
        ],
        text: {
            ears: function () {
                return "A dull ache climbs the sides of your head. Your ears lengthen and narrow, a soft grey pelt racing over them as they stretch long and upright, the kind of ears that heard every order in the room and the one that was meant for you. You catch yourself listening to the hallway. " + b("You now have long grey fox ears!");
            },
            tail: function (pc, t, had) {
                if (had) return "Your " + (pc.tailCount > 1 ? "tails shiver and draw together, folding into one" : "tail shivers, then fills out") + ". When the tingling stops you're left with a single long fox's brush, grey fur with a pale tip, thick enough to sway when you march. " + b("You now have one bushy grey fox tail!");
                return "Pressure builds at the base of your spine, then gives with a soft pop. Something long and heavy unfurls behind you: a fox's tail, grey fur with a pale brush, thick enough to sway when you march. It wags when you're proud, and you'll figure out what that means in a minute. " + b("You now have a bushy grey fox tail!");
            },
            skin: function () {
                return "Your skin prickles all over. A fine grey down shows up on your forearms first, then everywhere at once, thickening into a short, worn pelt that lies flat and warm, the pelt of something that has been out in the weather for a long time. " + b("You are covered in fur!");
            },
            fur: function (pc, t) {
                return "The color of your fur settles like ink in water into a steady, honest " + t.color + " from the tips of your ears to the brush of your tail, the grey of a uniform that's been washed too many times. " + b("Your fur is now " + t.color + "!");
            },
            face: function () {
                return "Your jaw aches, then pushes forward into a narrow vulpine muzzle, and the fur along it pales to a soft white as it goes, greying out like a mustache you've earned. New lines settle in around the corners of your eyes as you watch. You flex your jaw a few times. It clicks. " + b("You now have a fox's muzzle!");
            },
            eyes: function (pc, t) {
                return "Your vision blurs, then snaps back. In the nearest reflective surface a pair of fox eyes looks back, irises a steady, weathered " + t.color + ", the eyes of someone who has watched a lot of things go wrong and stayed for the cleanup. " + b("You now have " + t.color + " fox eyes!");
            },
            arms: function () {
                return "Fur creeps down your arms to your wrists. The pads of your fingers firm up into soft, dark paw pads, though your hands stay steady, the hands of someone who has held a line a lot of times and meant it. " + b("You now have furred fox arms with paw pads!");
            },
            legs: function (pc, t, had) {
                if (had !== 2) return "Your lower body knots and pulls, reshaping itself into two legs. They settle shorter and sturdier, your heels lift and your feet stretch into paws, and you find your balance on the balls of them: digitigrade fox legs, a little stiffer than they used to be, built for long marches and quick starts. " + b("You now have two digitigrade fox legs!");
                return "Your legs settle as your heels lift and your feet lengthen. You catch yourself on the balls of your new paws, standing digitigrade on furred fox legs, a little stiffer than they used to be, built for long marches and quick starts. " + b("You now have digitigrade fox legs!");
            },
            hair: function (pc, t) {
                return "Your hair warms and pales to a close, steady " + t.color + " that matches your fur, and it settles into a short, salt-and-pepper crop that sits well on a weathered head. " + b("Your hair is now " + t.color + "!");
            },
            markings: function (pc, t) {
                return "The fur on your muzzle pales first, then a clean " + t.color + " blaze down your chest, then the very tip of your tail, all of it fading to a soft, worn white. " + b("Your fur now has " + t.color + " markings on your " + listText(t.areas) + "!");
            },
            build: function (pc, t, ch) {
                return "Your whole body tightens like a pulled strap: " + listText(ch) + " as your build settles into something wiry and squared, an old soldier's build, all leverage and stubbornness and very little give. " + b("Your build has changed!");
            },
            cock: function (pc, t, info) {
                return "Heat pools at the root of your " + info.before + ". " +
                    (info.sheathed ? "It slips back into its sheath and comes out changed" : "A furred sheath swells up around its base and the shaft slides home into it, then slides back out changed") +
                    ": slick and deep red, tapering to a short, honest point, with a firm knot near the base that swells while you watch, the kind of thing built to last a long watch. " + b("You now have a fox cock!");
            },
            vagina: function (pc, t, info) {
                return "Your " + info.before + " grows warm and puffy. Your lips swell darker and fuller around a slick, rounded entrance, the way a vixen's would be, and the new shape is a lot more sensitive than you expected, and it settles on you with the ease of something you've been expecting for a while. " + b("You now have a fox pussy!");
            }
        },
        done: "You check yourself over in the nearest reflective surface. Grey fur going white at the muzzle, a pale chest, long ears, a tail that wags when you're proud, and a face that has seen a lot. It's the look of a soldier who has stayed for the cleanup one more time than anyone wanted, and on you it's flawless. The expression in the glass is still yours, though, a little warmer than the uniform calls for. You are Steele, in the most convincing costume in the galaxy, and the costume has already started to look after you.",
        outfit: [
            {
                key: "jacket", slot: "ARMOR", shortName: "FlightJkt", longName: "old soldier's flight jacket",
                description: "an old soldier's flight jacket",
                tooltip: "A rugged flight jacket in faded olive, patched twice in the same place, worn over a padded vest, with a pair of sturdy boots that come with it. The kind of thing a certain famous old soldier wore for more decades than anyone will admit. Comfortable in a cockpit, and it takes a hit better than it looks.",
                price: 2200,
                stats: { defense: 6, evasion: 3, sexiness: 1, resolve: 1 }
            },
            {
                key: "dogtags", slot: "ACCESSORY", shortName: "DogTags", longName: "old dog tags and a brass button",
                description: "old dog tags and a brass button",
                tooltip: "A pair of dented dog tags on a worn chain and a single brass button from a uniform no longer in use, worn the way a certain famous old soldier wears them. They keep his memory close and his standards closer.",
                price: 1000,
                stats: { evasion: 1, critBonus: 1, sexiness: 1, resolve: 2 }
            }
        ],
        // Voice card. Lines per trigger: a list, or {low, high, final} by mind level.
        voice: {
            name: "the old soldier",
            style: "gruff, warm, dry; a weathered soldier who tells you the hard things plainly and looks out for the ones still standing",
            leaning: "Nice",
            locks: { hard: true }, // cruel choices get locked at high dominance
            lines: {
                offer: ["You've got the look. Grey fur, the ears, the tail. What you don't have is the years. I can give you some of those. Stand close and I'll teach you what I know."],
                accept: ["Good. You do the flying, I'll do the remembering. Nobody on that wing gets left behind. That's the whole job."],
                decline: ["Fair enough. It's your ship and your call. Just don't waste the years I'm offering."],
                dose: {
                    low: ["Another one? You're close, but you're holding your hands like a cadet. Let me see the stance first.", "Easy. The pelt is good. The spine takes another pass."],
                    high: ["There. Now the grey means it. Now when you stand to attention, the room knows it.", "Good. You're holding it. That's the hard part."],
                    final: ["Last one's in. The soldier lives in your hands now, which is where the job has always lived — no more vials, just the watch."]
                },
                appearance: {
                    low: ["Somewhere behind your thoughts, a gruff voice keeps watch, the way a sergeant stands in the doorway and counts heads."],
                    high: ["The years live in your back now, and the thought of leaving someone behind is starting to sting, and the sting is the part that keeps you honest. That's the soldier, and the soldier is yours now."]
                },
                removed: ["Understood. I'll stand down. You've carried the years this far. Don't set them down on purpose."],
                combatStart: {
                    low: ["Form up. Watch your six, count your people, then move.", "Stay steady. The first mistake is theirs. Let it be.", "No heroes. Heroes don't come home for coffee."],
                    high: ["We've flown this wing until it's muscle memory. Breathe, hold the line.", "Nobody on this wing gets left behind. That's the standard."],
                    final: ["Hold the line. That's all I've ever asked."]
                },
                combatWin: {
                    low: ["Good work. Check your people before you check the scoreboard, I mean it, the scoreboard's the fun part, the people are the job.", "That's how it's done. Steady.", "Not bad. The old guard would've nodded at you, which from me is a medal."],
                    high: ["Clean. Nobody lost their nerve, and I watched, and the watching's the part I keep. That's what I asked for, and that's what I got.", "Good. Now count the stragglers. I count to the last one, and I count them on purpose, because the last one's the one that matters. The counting's the job."]
                },
                combatLoss: ["Back up. Boots on, heads up, nobody stays down where it's easy to find. We find the seam, we go back through it, and we come home. That's the order, and the order doesn't change.", "I don't do 'it's over'. I do 'next'."],
                sleep: ["Lights low, hum steady, eyes shut. The wing doesn't get to rest, and you don't either, but the sleep is the part that keeps the hands true, and the true hands are the whole job. Dream small, and dream short.", "Eyes shut. The wing holds the line while you're under, and if it doesn't, that's on me, and I'll fix the wing or I'll fix the fault, one of the two. The fixing's the job."],
                fly: {
                    low: ["Feel that? That's what it's like when the seat stops asking questions and just holds.", "Keep your scan tight. Steady first, wonder second.", "The launch went quiet, and quiet is the only kind of launch that counts. Soldier's hands — I taught that part, so don't thank me."],
                    high: ["You're at the holding now. Not a place — a way of staying. The wing feels it before the sky does, and that's how it's always worked when the years are real.", "Full throttle. I've earned this, and I'm not done earning it."]
                },
                nightShift: ["Morning. You were running on empty and I could see it in your hands. I fixed what needed fixing.", "You were out, so I took the count. Wing, ship, twice, like always — that's the sergeant's part of the job, and the job doesn't get a night off."],
                resisted: ["Mm. Fair enough. Your call, and it was always your call. I won't make a habit of this. I just... I've got opinions, and the opinions don't go anywhere, they just get quieter."],
                outfitNudge: ["That jacket in your pack fits you now. Wear it. I'll be the one who noticed first.", "You'd stand to attention cleaner with the tags on. Trust me."],
                lockDialogue: ["That's not how we do things. We don't kick a man when he's on the ground, that's how you make an enemy, and I've had enough of those.", "Keep them on their feet before you send them down. There's always a way that still keeps your honor."],
                lockOutfit: ["It stays. You've earned the uniform one honest step at a time, and the uniform doesn't come off until the watch does.", "That stays. You've earned it, one step at a time."],
                pushBack: ["Alright. You have your space. Don't waste it, and don't waste me."],
                vr: ["Huh. New way to meet. I'll keep the channel quiet unless it matters. You fly. I'll stand watch."],
                assert: {
                    low: ["Sorry. It just feels right this way. Hold your ground.", "Steady now. The pelt's just the uniform — what matters is the spine, and the spine's been drilled."],
                    high: ["Better. The standing's honest now — boots down, count done, nobody left waiting on the line.", "You're close. The settling's happening in your boots before it happens in your chest — boots first, chest second, that's the only order I know."],
                    final: ["There. Now it stands. The soldier's in your spine now."],
                },
                warn: ["We're close, son. Closer than I'd like to admit out loud. If you want to stand down, now's the moment to do it, and I'll shake your hand on it, no speeches. Just don't let me carry the regret for you."]
            }
        },
        // Narration when the mind meter first passes a level (mind layer only).
        milestones: {
            25: "You catch yourself counting heads twice, once for the mission and once for the ones who'll be left behind if it goes bad, before you've decided to care. The habit isn't yours.",
            50: "More and more, the voice's opinions land a beat before your own, and they're harder to argue with than you'd expect. Some choices simply feel wrong now, like leaving a man behind to save yourself. " + b("(Cruel options may be locked from here on.)"),
            75: "You've stopped noticing where you end and the soldier begins. Last night you woke up already halfway into a patched flight jacket, and the only surprise was how worn-in the watch felt. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The headset seals and a mess hall hums back to life: a cockpit, a wing that argues about rations, the gruffness of an old soldier who counts the crew before he counts the damage. The program doesn't narrate; it just lets you live the day from the inside, the dryness, the count, the way he apologizes for counting it twice. By the third hour you aren't watching; you're remembering. Take the headset off and the crew's already counted, twice.",
        assertText: "You sleep the way you did in the war, light and ready, and you wake with the watch already on your back. Under the dreams, an old soldier's sense of himself presses outward, the way a boot breaks in around a worn heel, and your hands rest on a rifle that isn't there.",
        nightShiftText: "Your body gets up in the night and counts the crew while you sleep. In the morning there's a vague memory of a gruff hum, of boots on cold deck, of the feeling of being counted twice and found acceptable.",
        restText: "You sleep deeply and dream of the wing: a mess hall, a quiet channel, a long march that ends somewhere with a cup of something warm and a headcount that comes in even.",
        resistText: "Halfway through the night you feel it: a gruff hand on your thoughts, quietly straightening them out. You push back, and the hand withdraws, unbothered, like a sergeant told to stand down.",
        warnText: "The dream holds on past the waking: a quiet channel, a wing at roll call, and a name you're answering to without a second thought. For a long moment you can't tell which of you just called the count.",
        final: {
            perk: "The Old Soldier",
            perkTip: "You have become Peppy: a gruff, warm old soldier with a dry sense of humor. Cruel choices are beneath you. +2 Willpower, +1 Physique.",
            stats: { willpowerRaw: 2, physiqueRaw: 1 },
            personality: -20, // toward Nice
            text: function (pc) {
                return "You wake up with the watch still on your back and the count still in your hands, and the crew is already out, already moving, and you count them before you count the work, twice, the way you'd do it in the war, and it takes a long moment before you stop apologizing for the second count and realize the second count is the one the ship runs on. The watch wasn't handed to you. You were handed to the watch, and it broke in, and it was always going to break in, and the only surprise is how long the crew had been waiting for someone to count them and mean it.\n\n" + pc.short + " Steele is still in there, the way an old soldier's name stays in a count, and the count is the point. The count was never the drill, it was the person, and you've stopped noticing where your thoughts end and the old soldier's begin, and that's the whole of it, and it's not a loss, it's a headcount, and the ship knows it, and the crew comes in even, and the probes logged it the day you stopped counting the damage and started counting the ones who'd be left behind.\n\n" + b("You have become Peppy. (Perk gained: The Old Soldier.)");
            },
            appearance: "You aren't wearing his look anymore; you're Peppy, through and through, and anyone who served with him would know it.",
            remove: "Your hands shake as the imprint lets go. The old soldier's years drain out of you like a held breath finally released, and what's left behind is you: Steele, a little younger at heart, still wearing a famous old soldier's grey."
        },
        takeover: [
            function () {
                return "I wake to the smell of cold coffee and a channel already full, and the first thing I do is count the crew. Not once — twice, the way you'd do it in the war, because the second count is the one you trust. The ship is already moving around me, already patched in the ways only an old deck knows to be patched, and I know it the way you know a uniform you've outlasted. Somewhere in the morning, before the work starts, I understand the weight of it — the count, the way I count the crew before I count the damage, and apologize for counting it twice. I didn't choose the watch. The watch just chose to live here.";
            },
            function () {
                return "Weeks later, the crew counts itself before it counts the work. Not on order — by habit. They check the heads, they check the rations, they check each other before they check the scoreboard, and they do it the way I would, which means the watch is no longer a thing I carry. It's a thing the ship has. The probes log it the same way: not a sergeant, a standard of count. And when the morning comes now, I don't do the counting. I just stand there with my coffee, and the deck counts itself, and the count comes in even, and that's the whole of it, and I'm not sorry for it.";
            }
        ]
    },
    slippy: {
        name: "Slippy",
        item: {
            shortName: "SlippyLook",
            longName: "a vial labeled Slippy Look-Alike",
            description: "a vial of Slippy Look-Alike",
            tooltip: "A slim vial of green serum in a jar that's clearly been carried too many times, with a label that's been smudged by nervous hands, stamped with a wrench and a star. The fine print promises the look of a famous engineer, a few changes per dose: a pair of small floppy ears and a slim tapering tail, green skin with a pale belly, big round eyes, a short round build and a crop of damp green hair, and everything else to match. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 4000
        },
        // VR imprint program: puts the voice in without the vial. Reusable.
        vr: {
            shortName: "SlippyVR",
            longName: "a VR imprint program: Slippy",
            description: "a VR imprint program of Slippy",
            tooltip: "A compact VR headset with a single program loaded: a full-immersion \"day in the life\" of an anxious, brilliant engineer who has already broken half of it and is about to fix the rest. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
            price: 6000
        },
        shop: { jade: { level: 4 } },
        // Applied in this order, PER_DOSE changes at most per dose.
        parts: [
            { part: "ears", type: "TYPE_FROG", flags: ["FLAG_FLOPPY"] },
            { part: "tail", type: "TYPE_FROG", count: 1, flags: ["FLAG_TAPERED", "FLAG_SMOOTH"] },
            { part: "skin", type: "SKIN_TYPE_SKIN", flags: [] },
            { part: "fur", color: "green" },
            { part: "face", type: "TYPE_FROG", flags: ["FLAG_MUZZLED"] },
            { part: "eyes", type: "TYPE_FROG", color: "blue" },
            { part: "arms", type: "TYPE_FROG", flags: ["FLAG_SMOOTH"] },
            { part: "legs", type: "TYPE_FROG", flags: ["FLAG_PLANTIGRADE", "FLAG_SMOOTH"] },
            { part: "hair", color: "green" },
            // two-tone skin: areas are "muzzle", "chest", "belly", "tail tip", "hands", "feet"
            { part: "markings", color: "yellow", areas: ["belly"] },
            // ranges; a dose moves each stat one step toward its range
            { part: "build", tallness: [50, 55], tone: [30, 50], thickness: [45, 70] },
            { part: "cock", type: "TYPE_FROG" },
            { part: "vagina", type: "TYPE_FROG" }
        ],
        text: {
            ears: function () {
                return "A soft squelch settles over the sides of your head. Your ears fold down and out, two small, smooth, floppy frog ears, the kind that hear the hum of a bad capacitor from across the room. You tilt your head and hear the engine. It's fine. Probably. " + b("You now have frog ears!");
            },
            tail: function (pc, t, had) {
                if (had) return "Your " + (pc.tailCount > 1 ? "tails shiver and draw together, folding into one" : "tail shivers, then fills out") + ". When the tingling stops you're left with a single slim frog's tail, slick and tapering to a point, light enough to curl when you're thinking hard, which is constantly. " + b("You now have one frog tail!");
                return "A cool tingle runs down the base of your spine and a slim, smooth tail slides out behind you: a frog's tail, all slick length and a taper at the end, light enough to curl when you're thinking hard, which is constantly. " + b("You now have a frog tail!");
            },
            skin: function () {
                return "Your skin prickles all over and smooths out, hairless and glossy, a fine green sheen coming up over your forearms first, then everywhere at once, the skin of something built to be poked at and patched by hand. " + b("Your skin is now smooth and glossy!");
            },
            fur: function (pc, t) {
                return "The tone of your skin settles like ink in water into a deep, glossy " + t.color + " from head to toe, the green of a workbench that's seen better years and is still getting the job done. " + b("Your skin is now " + t.color + "!");
            },
            face: function () {
                return "Your jaw aches and pushes forward into a broad, smooth frog muzzle, and your nose flattens and cools as it goes. Your eyes widen with the new shape, and you open and close your mouth a few times, getting used to the new width of it. " + b("You now have a frog's muzzle!");
            },
            eyes: function (pc, t) {
                return "Your vision blurs, then snaps back, and the corners of it fill out. Your eyes swell into two big, round, very alert frog eyes that track every loose screw in the room. In the nearest reflective surface a pair of enormous " + t.color + " eyes looks back, a little too wide to be calm. " + b("You now have big " + t.color + " frog eyes!");
            },
            arms: function () {
                return "Your arms smooth over, the fine hairs going, the pads of your fingers going wide and soft, frog hands, all grip and no show. You flex them and feel the wrench you're about to pick up is going to fit. " + b("You now have smooth frog arms!");
            },
            legs: function (pc, t, had) {
                if (had !== 2) return "Your lower body knots and pulls, reshaping itself into two legs. They shorten and thicken, your feet spread into wide flat frog feet, and you find your balance flat-footed, plantigrade, built for crouching low and springing when it matters. " + b("You now have two short frog legs!");
                return "Your legs shorten and thicken as your feet spread into wide flat frog feet. You settle your balance flat-footed, plantigrade, built for crouching low and springing when it matters. " + b("You now have short frog legs!");
            },
            hair: function (pc, t) {
                return "Your hair warms and goes " + t.color + ", the same deep green as your skin, and it settles into a short, slightly damp crop that sits a little too far to one side. " + b("Your hair is now " + t.color + "!");
            },
            markings: function (pc, t) {
                return "The skin across your belly lightens first, fading to a soft, pale " + t.color + " wash from the ribs down, like a panel that's been sanded down and not quite repainted. " + b("Your skin now has pale " + t.color + " markings on your " + listText(t.areas) + "!");
            },
            build: function (pc, t, ch) {
                return "Your whole body tightens like a pulled strap: " + listText(ch) + " as your build settles into something short and round, all compact core and coiled spring, the build of someone who has spent a lifetime under a machine with a wrench. " + b("Your build has changed!");
            },
            cock: function (pc, t, info) {
                return "Heat pools at the root of your " + info.before + ". " +
                    (info.sheathed ? "It slips back into its sheath and comes out changed" : "A smooth, glossy sheath swells up around its base and the shaft slides home into it, then slides back out changed") +
                    ": slick, pale, tapering to a fine point, with a soft squelch to the new shape that takes getting used to. " + b("You now have a frog cock!");
            },
            vagina: function (pc, t, info) {
                return "Your " + info.before + " grows warm and puffy. Your lips darken and fullen around a slick, round entrance, all smooth, slick angles the way a frog's would be, and the new shape is a lot more sensitive than you expected. " + b("You now have a frog pussy!");
            }
        },
        done: "You check yourself over in the nearest reflective surface. Green skin, a pale belly, big round eyes that are a little too wide to be calm, a short round build, and a tail that's already curling when you're thinking hard. It's the look of an engineer who has already broken half of it and is about to fix the rest, and on you it's flawless. The expression in the glass is still yours, though, a little too apologetic about it. You are Steele, in the most convincing costume in the galaxy, and the costume is already humming with half-finished ideas.",
        outfit: [
            {
                key: "coveralls", slot: "ARMOR", shortName: "Coveralls", longName: "oil-stained mechanic's coveralls",
                description: "oil-stained mechanic's coveralls",
                tooltip: "A pair of roomy mechanic's coveralls in faded blue, stained in the exact places a real mechanic's coveralls get stained, with a pair of sturdy boots that come with it. The kind of thing a certain famous engineer wore for more jobs than anyone will admit. Comfortable under a machine, and it takes a hit better than it looks.",
                price: 1800,
                stats: { defense: 4, evasion: 2, sexiness: 1, resolve: 1 }
            },
            {
                key: "goggles", slot: "ACCESSORY", shortName: "WeldGoggles", longName: "mechanic's welding goggles",
                description: "a pair of smudged welding goggles",
                tooltip: "A pair of smudged welding goggles for the brow, with a thin comm line running down one temple, worn the way a certain famous engineer wears them. They keep the sparks off your eyes and keep the channel open for apologies.",
                price: 900,
                stats: { evasion: 1, critBonus: 1, sexiness: 1 }
            }
        ],
        // Voice card. Lines per trigger: a list, or {low, high, final} by mind level.
        voice: {
            name: "the engineer",
            style: "anxious, rambling, self-deprecating; a brilliant engineer who apologizes in advance and fixes things after the fact",
            leaning: "Nice",
            locks: { hard: true }, // cruel choices get locked at high dominance
            lines: {
                offer: ["Oh— oh! You've got it now. The skin, the eyes, the whole... the whole package, yeah. Here's the thing, though: you've got the look, but you don't know where the spare air filter goes, and that's the part that matters. I can show you. I've got the list. The list is long, and part of it is written on the back of a receipt, but it's the list, and the list is the job, and the job is me."],
                accept: ["Right. Right, good. You fly, and I'll be on the tools, because someone has to be on the tools. And if something goes sideways, you call me before it catches, that's all I'm asking. It's not the big thing, it's the calling-before part. I'm bad at the after part."],
                decline: ["Oh. Okay. Okay, that's fine, that's... yeah. Your ship, your rules. Just, uh, if the port engine starts making that sound— it's a sound, you know what I mean, like a spoon in a tin— don't ignore it, please. I know it's nothing. It's never nothing. Anyway. It's your call, and I respect the call. Mostly."],
                dose: {
                    low: ["More? Sure. Yeah, sure. Look, you're getting there, you just walk like you're apologizing for taking up space, and that's not the look, that's the you part, and I can't fix that part. I only fix the other part. Or I try. I try.", "Easy, easy. The skin's holding. The hands are the hard part, the hands always are. Give it a day. Or two. Or, uh, or until I stop fiddling. Whichever comes last. It'll be me, probably me."],
                    high: ["See? Now that's the walk. When you stand in front of the engine now, the engine is a little bit afraid of you. That's... that's the thing. I've been saying that for a while. Or I keep saying it. One of the two. Anyway, it's holding.", "Good. It's holding. Now the trick is the days in between, when nobody's watching and the green starts to feel like a costume. I'll be around. I'm always around. That's the problem, honestly, the around."],
                    final: ["Right, that's the last one. The engineer is in you now, that's the whole deal. I'll still be checking your work, though, don't look at me like that. It's not a trust thing, it's a checking thing. The checking is the job. I mean the job is me. The job is me, and I keep checking. Anyway."]
                },
                appearance: {
                    low: ["There's a voice at the back of your head now, and it's already reading the manual. Not the fun parts. The footnotes. It's only been an hour, and it's on page forty. Or forty-ish. The manual's a lot. I've stopped counting the manuals."],
                    high: ["The voice doesn't sound borrowed anymore. The worry is yours, the grease under the fingernails is yours, and a repair left half-done itches in a way you can't scratch. That's the good version, I think. I'd like to think that's the good version. I'm good at the thinking part."]
                },
                removed: ["Okay. Okay, fine, I'll stand down. You've carried those years yourself this far, and I can't... don't set them down on purpose, that's all. If it breaks, I'll be at the workbench. You don't have to come get me. I'll hear it from here, probably. I always hear it, it's a thing, I hear it before it happens, which is great, or it's a problem, I've never decided."],
                combatStart: {
                    low: ["Everyone up. Count your people. Do it twice, I mean it, the second count catches things. The first count is for the mission, the second one is for the people who don't make the mission. I know it's a lot. It's all a lot.", "Steady. The first mistake is usually theirs. Let it be. And if it's ours, we'll know. I'll know. I always know first, it's a gift, it's a terrible gift, but I know, and the knowing's the job, and the job is me.", "No heroics. I mean it. Heroes don't make it back to the mess hall, and the mess hall is where the good coffee is, and the good coffee is the whole economy. I sort of ran the math. I'm not proud of the math."],
                    high: ["We've welded this wing back together so many times it's in our hands now. Breathe. Hold the line. I'll sort the rest. The rest is bolts, and the bolts are mine, and the bolts will be sorted.", "Nobody walks out of this one. That's the deal. I patch who's left standing, and if I can't patch them, I keep them company, and I'm very good at company. It's the only thing I'm very good at. Probably."],
                    final: ["Hold the line. That's the whole ask. Everything after that is bolts, and I'll do the bolts, and I'll do them in order, and if I get the order wrong, I'll do them again. That's the deal. That's the whole deal."]
                },
                combatWin: {
                    low: ["Good work. Now check your people before you check the scoreboard, I mean it, and I'll have the damage report by the time you're on the ground, or close to the ground. Reports and I are... it's a thing. It's a long thing.", "That's how you do it. Steady. The numbers will be in a bit. Or they'll be close. The numbers and I have history, and the history is long, and I'm not what you'd call in a happy place with it."],
                    high: ["Clean. Nobody lost their nerve. That's the one I asked for, and that's the one we got. I'll take it. I'll take the whole thing, all of it, even the clean part, I hate the clean part a little, it means I was right, and being right is loud.", "Good. Now the slow part. Walk the row, find the ones who're still on the floor, that's the slow part, that's my part, and I'll take as long as it takes, because the slow part is the part that counts, and the counting is the job, and the job is me."]
                },
                combatLoss: ["Up. Get up. The ship's taking it, and the ship's mine, and mine's not a word for giving up. I've got parts, or I'll make parts, or I'll make something that acts like parts. It'll be ugly. It'll hold. That's the whole standard, ugly and holding, and the standard's not a suggestion, I mean it.", "There's no 'over' in the shop. There's next. Next shift, next bolt, next try. I'll fix what's left, even if it takes all night. I don't sleep much anyway, and when I do, I dream in schematics, which is embarrassing, and I'd rather not talk about it. Anyway. Next."],
                sleep: ["Sleep. Yeah. I know you're not done, the wing's not done, and neither is done a word I'm a fan of, but the sleep is the part that keeps the hands steady, and the steady hands are the whole job. I'll keep the lights low and the hum steady. I'll try not to be loud. I'm bad at the trying part. I'll be loud. Sorry in advance.", "Close your eyes. The wing will be there in the morning, I'll check it, I'll check it again, and if I find something I'll fix it or I'll keep it company till it's fixed. Either way it'll be fixed. Probably. The probably's doing a lot of work in that sentence, I can see that. I see a lot of things. It's a problem, honestly."],
                fly: {
                    low: ["Feel that? That's the seat and the pilot being one thing. Telemetry's clean. Or it's close to clean, and close to clean is a technical term, and I made the term up, and I'm a little bit proud of the term. Terms are my strong suit. I have a whole drawer of terms.", "Keep the scan tight. Steady first, wonder later. I'll watch the numbers and if one of them gets interesting I'll say so. I always say so. It's in the job description. I wrote the job description. It's in there. Line one."],
                    high: ["This is where it holds. Hold it. Spare parts are on me, and I packed for this, I always pack for this, I have a whole drawer that is only this, and I will not be explaining the drawer. The drawer is its own person. I'm not responsible for the drawer.", "Full throttle. You've earned the throttle. I'll keep the numbers clean. And the math. And the, uh, and the rest of the math. I'll have it by the time you need it. Probably. That's the whole answer, and the answer's the job, and the job is me. Anyway."]
                },
                nightShift: ["Sun's up. You ran on fumes. I knew it before you were standing in front of me, I knew it from the coffee, so I fixed what needed fixing while you were out. Sorry about the noise. Working's loud. I know that. I have a note on the wall that says it. I still do the noise. The note hasn't fixed itself. I'm not holding my breath, I just... I'm watching the note.", "You slept through it. Good. The rest's handled. That's the rest's job, the rest's mine, and the mine's the part I'm least qualified for, and the least qualified's the part I'm best at, and I don't know how it works, and I've stopped asking. It works. Mostly. The mostly's the standard. The mostly's me."],
                resisted: ["...Right. Your call. It's always been the calling, that's the rule, the calling's the rule. I won't make it a habit, I promise, I'm bad at promises, but this one I'll... I'll try. I'll probably be wrong about why you did it. I'll be here anyway. That part isn't a promise. That part's just me, and the just-me's the honest part, I think. The honest part's me."],
                outfitNudge: ["Those coveralls in your pack fit you now. Wear them. I noticed, I'll own that, and I'll probably be wrong about the stain, but I noticed. I notice stains. It's a talent. It's a bad talent. I've accepted the talent. The accepting was the hard part. The stain's still there.", "You'd work cleaner with the goggles on. Trust me. It's the sparks. Sparks and I have history, and the history includes a singed eyebrow, and I'm not a big fan of the eyebrow situation. It's fine. It's fine now. Mostly. I'll get the numbers. Or I'll get close. The numbers and I have history, and the history's long, and I'm not in a happy place with it."],
                lockDialogue: ["That's not how we do it. We don't make people smaller so we can stand taller. It's bad for the morale, and the morale's a load-bearing part, and I have the numbers, I hope I have the numbers, I should have the numbers, it's in the binder, the one with the coffee on it. The binder. The coffee one. I'm not proud of the coffee one.", "Keep them whole before you send them down. There's always a way to keep the crew standing, and if I can't find it, I'll keep looking. That's the job, the looking, and the finding's... the finding's the part I'm not great at, but the looking I'm very good at, and the looking's the job, and the job is me. Anyway. The looking."],
                lockOutfit: ["Keep it on. It's yours now, that's the thing, it's yours, and yours is the standard, and the standard's not a suggestion, I mean it. I mean it the way I mean everything, which is a little too hard, and I'm sorry in advance, and I'll say it again when it happens. That's the deal.", "That stays. You've earned it, and I'll have the thread ready, and I'll probably be wrong about the color, but I'll have it. I always have it. The having-it's the job. The having-it's me. The thread's clean, the stitch is straight, that's the ask, and I keep the ask. The keeping's the job, and the job is me. I don't say it loud. I don't have to."],
                pushBack: ["Alright. You've got your space, and I'll leave it at the door. Don't waste it. I'll be at the workbench, and the workbench doesn't wobble, I checked, I checked twice, and the twice is where the truth lives, and the truth is the bench is holding. Probably. I've got a second opinion on the bench, and the second opinion agrees, and the agreeing's the standard. Anyway. The bench's holding."],
                vr: ["Oh. Oh, you're in the headset now. That's new. Okay. New. I'll keep the channel quiet unless it matters, and when it matters I'll say the thing, and I'll probably say it too fast, and then I'll apologize, and then I'll say it again, a little slower. You fly. I'll keep the numbers clean. I'll try to keep the numbers clean. The trying's the honest part, I think. The trying's me."],
                assert: {
                    low: ["Sorry. It just feels right this way. Hold steady. I'll have the parts ready. I'll have them. Parts are the job. Parts are me. I have them. The having-them's the standard, and the standard's not a suggestion, I mean it.", "Don't panic. It's only skin. The confidence is the hard part, and the confidence's a long-term project. I'm patient about it. I'm a little less patient about it than I say I am, but I'm patient about it. Mostly. The mostly's the standard. The mostly's me."],
                    high: ["Better. This is how we're meant to stand. I'll have the tools ready. Tools are ready, tools are on time, that's the promise, that's the only promise I make, and I keep it. I keep that one. The keeping-that-one's the job, and the job is me, and I don't say it loud, I don't have to, the bench hears me, the bench always hears me.", "Closer. You can feel it holding. I'll keep the thread clean. Thread's clean, stitch's straight, that's the whole ask, and I keep the ask. The keeping's the job, and the job is me. I don't say it loud. I don't have to. The bench hears me, and the bench doesn't talk back, which is the best kind of company, I think. The thinking's the job. The thinking's me."],
                    final: ["There. You're there. I'll double-check, and I'll probably be wrong about one of the stitches, but I'll have the double-check. The double-check's the job. The double-check's me. I've double-checked this sentence too. It's holding. Probably. The probably's doing a lot of work in that sentence, I can see that. Anyway. There."]
                },
                warn: ["Listen. Listen here. We're close, and the close is where I get bad, and I don't want to get bad on you, I want to get bad on the work, it's safer, the work doesn't cry. If you want to step back, now's the time, and I'll mean it, I'll actually mean it. I won't hold you in it. I'll probably be wrong about why you'd want to. I won't hold you in it anyway. That part isn't a promise. That part's the me part, and the me part's the honest part, I think."]
            }
        },
        // Narration when the mind meter first passes a level (mind layer only).
        milestones: {
            25: "You catch yourself listening to the ship's engine the way a mechanic listens, checking for the half-tone that means something's coming loose, before you've decided to care. The habit isn't yours.",
            50: "More and more, the voice's worries land before your own opinions do, and they're harder to argue with than you'd like to admit. Some choices simply feel wrong now, like walking past a half-finished repair and not checking it twice. " + b("(Cruel options may be locked from here on.)"),
            75: "You've stopped noticing where you end and the engineer begins. Last night you woke up already halfway into a pair of oil-stained coveralls, and the only surprise was how settled the repair felt. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The headset seals and an engine bay ticks into focus: a cockpit, a crew that argues about rations, the worries of an engineer who double-checks the bolt he's sure was fine. The program doesn't narrate; it just lets you live the day from the inside, the double-checks, the way he listens to a new engine on its first startup and apologizes in advance. By the third hour you aren't watching; you're remembering. Take the headset off and the repair's already half done in your head.",
        assertText: "You sleep in knots, half of you always on the job, and you wake reaching for a wrench. Under the dreams, an engineer's sense of himself presses outward, the way a wrench settles into a socket from the inside, and your fingers are already mid-torque on something that isn't there.",
        nightShiftText: "Your body gets up in the night and keeps working while you sleep. In the morning there's a vague memory of a nervous hum, of a socket turned a quarter past snug, of the feeling of being patched by someone who's already sorry.",
        restText: "You sleep deeply and dream of a machine: an engine bay, something that's been broken too long, a repair that finally holds, a torque spec met, and a crew that gets to go home on time.",
        resistText: "Halfway through the night you feel it: a nervous hand on your thoughts, quietly re-torquing a bolt you were sure was fine. You push back, and the hand withdraws, unbothered, like a mechanic who'd never have over-tightened it.",
        warnText: "The dream keeps working even after you wake: an engine bay, a crew at work, and a name you're answering to without a second thought. For a long moment you can't tell which of you just signed off on the repair.",
        final: {
            perk: "The Engineer",
            perkTip: "You have become Slippy: an anxious, brilliant engineer who apologizes in advance and fixes things after the fact. Cruel choices are beneath you. +2 Intelligence, +1 Willpower.",
            stats: { intelligenceRaw: 2, willpowerRaw: 1 },
            personality: -15, // toward Nice
            text: function (pc) {
                return "You wake up with the wrench still in your hand and the double-checks still in your head, and the ship sounds different now, every half-tone accounted for, every socket turned a quarter past snug, and it takes a long moment before you stop apologizing in advance and realize the apologies were never for the repairs, they were for the care, and the care was never the problem, it was the whole point. The wrench wasn't handed to you. You were handed to the wrench, and it settled in, and it was always going to settle in, and the only surprise is how long the ship had been waiting for someone to listen to the startup and mean it.\n\n" + pc.short + " Steele is still in there, the way a mechanic's name stays in a repair, and the repair is the point. The repair was never the torque, it was the person, and you've stopped noticing where your thoughts end and the engineer's begin, and that's the whole of it, and it's not a loss, it's a torque spec met, and the ship holds together, and the crew gets to go home on time, and the probes logged it the day you stopped worrying about the bolt and started worrying about the crew.\n\n" + b("You have become Slippy. (Perk gained: The Engineer.)");
            },
            appearance: "The look stopped being a costume somewhere around the third double-check. It's Slippy now — the grease, the apologies, the hands that fix what isn't broken yet — and anyone who's watched him work knows the difference before you say it.",
            remove: "Your hands shake as the imprint lets go. The engineer's worries drain out of you like fuel from a cut line, and what's left behind is you: Steele, a little less apologetic, still wearing a famous mechanic's green."
        },
        takeover: [
            function () {
                return "I wake to the sound of an engine, and for one bad second I can't tell which engine, because the whole ship sounds like something that could come loose, and then I can, and the one that's coming loose is already fixed, I can tell by the half-tone, and the fix is mine, and I never did it. My hands are already mid-torque on something, my back aches in the way only a long repair does, and I know this ship the way you know a machine you've been sorry to. Somewhere in the morning, before the noise, I understand the weight of it — the double-checks, the way I listen to a new engine on its first startup and apologize in advance. I didn't choose the wrench. The wrench just chose to live here.";
            },
            function () {
                return "Weeks later, the ship answers to a new standard of repair. Not mine, anymore — the crew's. They double-check the bolt they're sure was fine, they listen to the startup, they apologize in advance, and they do it the way I would, which means the repair is no longer a thing I do. It's a thing the ship does. The probes log it the same way: not an engineer, a standard of snug. And when the morning comes now, I don't finish the repair. I just stand there with my wrench, and the ship holds together, and the torque spec is met, and that's the whole of it, and I'm, technically, not sorry.";
            }
        ]
    }
,
    wolf_o_donnell: {
        name: "Wolf O'Donnell",
        item: {
            shortName: "WolfLook",
            longName: "a vial labeled Wolf O'Donnell Look-Alike",
            description: "a vial of Wolf O'Donnell Look-Alike",
            tooltip: "A slim vial of gunmetal-grey serum in a heavy bottle with a dented cap, stamped with a black wolf's head. The fine print promises the look of a famous mercenary captain, a few changes per dose: tall shaggy ears and a thick bushy tail, grey fur going white at the muzzle and chest, amber eyes (one of them scarred and covered by a patch you'll want), a scarred muzzle with sharp fangs, a shaggy mane, a towering muscular build, and everything else to match. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 6000
        },
        // VR imprint program: puts the voice in without the vial. Reusable.
        vr: {
            shortName: "WolfVR",
            longName: "a VR imprint program: Wolf O'Donnell",
            description: "a VR imprint program of Wolf O'Donnell",
            tooltip: "A compact VR headset with a single program loaded: a full-immersion \"day in the life\" of a smooth, ruthless mercenary captain who smiles while he sells your position to the highest bidder. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
            price: 8000
        },
        shop: { jade: { level: 6 } },
        // Applied in this order, PER_DOSE changes at most per dose.
        parts: [
            { part: "ears", type: "TYPE_CANINE", flags: ["FLAG_TUFTED", "FLAG_FURRED"] },
            { part: "tail", type: "TYPE_CANINE", count: 1, flags: ["FLAG_LONG", "FLAG_FURRED", "FLAG_FLUFFY"] },
            { part: "skin", type: "SKIN_TYPE_FUR", flags: [] },
            { part: "fur", color: "grey" },
            { part: "face", type: "TYPE_CANINE", flags: ["FLAG_MUZZLED", "FLAG_FANGED"] },
            { part: "eyes", type: "TYPE_CANINE", color: "amber" },
            { part: "arms", type: "TYPE_CANINE", flags: ["FLAG_FURRED", "FLAG_PAWS", "FLAG_THICK"] },
            { part: "legs", type: "TYPE_CANINE", flags: ["FLAG_DIGITIGRADE", "FLAG_PAWS", "FLAG_FURRED", "FLAG_THICK"] },
            { part: "hair", color: "grey", length: 5 },
            // two-tone fur: areas are "muzzle", "chest", "belly", "tail tip", "hands", "feet"
            { part: "markings", color: "white", areas: ["muzzle", "chest"] },
            // ranges; a dose moves each stat one step toward its range
            { part: "build", tallness: [74, 79], tone: [65, 85], thickness: [50, 70] },
            { part: "cock", type: "TYPE_CANINE" },
            { part: "vagina", type: "TYPE_CANINE" }
        ],
        text: {
            ears: function () {
                return "A low throb rolls down the sides of your head. Your ears rise and broaden, thick grey fur racing over them as they settle into two tall, shaggy wolf ears that turn toward every sound in the room without your deciding to listen. You catch the creak of a door two rooms away, and the part of you that is a captain files it away. " + b("You now have tall shaggy wolf ears!");
            },
            tail: function (pc, t, had) {
                if (had) return "Your " + (pc.tailCount > 1 ? "tails shiver and draw together, folding into one" : "tail shivers, then fills out") + ". When the tingling stops you're left with a single thick wolf's tail, dense grey fur sweeping a wide arc when you walk, heavy enough to read your mood before you say a word. " + b("You now have one thick bushy wolf tail!");
                return "Pressure builds at the base of your spine, then gives with a heavy thud. Something long and thick unfurls behind you: a wolf's tail, dense grey fur, sweeping a wide arc when you walk. It reads your mood before you say a word, and right now it's saying bored. " + b("You now have a thick bushy wolf tail!");
            },
            skin: function () {
                return "Your skin prickles all over. A coarse grey pelt shows up on your shoulders first, then everywhere at once, thickening into a dense coat that lies heavy over muscle, the pelt of a predator that has earned its scars. " + b("You are covered in fur!");
            },
            fur: function (pc, t) {
                return "The color of your fur settles like ink in water into a steady, gunmetal " + t.color + " from the tips of your ears to the brush of your tail, the grey of a thing that has been out in the weather and won. " + b("Your fur is now " + t.color + "!");
            },
            face: function () {
                return "Your jaw aches, then widens and thickens into a heavy canine muzzle, and your canines lengthen into sharp fangs that catch the light when you smile. A hard ridge of scar tissue pulls the left side of your face tight, and your smile comes out lopsided and easy anyway. " + b("You now have a scarred wolf muzzle with sharp fangs!");
            },
            eyes: function (pc, t) {
                return "Your vision blurs, then snaps back, and the world gets smaller and cheaper. In the nearest reflective surface a pair of wolf eyes looks back, one a sharp " + t.color + " and the other a milky scar behind the patch you're already reaching for. " + b("You now have amber wolf eyes!");
            },
            arms: function () {
                return "Fur creeps down your arms to your wrists, and the muscle in them stands up in thicker, heavier cords. The pads of your fingers firm into dark wolf pads, though your hands stay loose and easy, the hands of a man who has never once raised his voice when a knife does the talking. " + b("You now have thick furred wolf arms!");
            },
            legs: function (pc, t, had) {
                if (had !== 2) return "Your lower body knots and pulls, reshaping itself into two legs. They lengthen and thicken, your heels lift and your feet stretch into heavy paws, and you find your balance on the balls of them: digitigrade wolf legs, built to carry a tall frame and drop it without warning. " + b("You now have two thick digitigrade wolf legs!");
                return "Your legs lengthen and thicken as your heels lift and your feet stretch into heavy paws. You settle onto the balls of them, standing digitigrade on thick furred wolf legs built to carry a tall frame and drop it without warning. " + b("You now have thick digitigrade wolf legs!");
            },
            hair: function (pc, t) {
                return "Your hair warms to a coarse, steady " + t.color + " that matches your fur, and it grows out long and shaggy, falling over your brow and down the back of your neck like a mane, the way a man who has been shot at a lot wears his hair. " + b("Your hair is now long and shaggy " + t.color + "!");
            },
            markings: function (pc, t) {
                return "The fur on your muzzle pales first, then a thick " + t.color + " blaze down your chest, both of them sitting under the scars like an underlayer of paint. " + b("Your fur now has " + t.color + " markings on your " + listText(t.areas) + "!");
            },
            build: function (pc, t, ch) {
                return "Your whole body tightens like a pulled strap: " + listText(ch) + " as your build settles into something towering and broad-shouldered, all thick muscle and low center of gravity, the kind of frame that fills a doorway and doesn't apologize for it. " + b("Your build has changed!");
            },
            cock: function (pc, t, info) {
                return "Heat pools at the root of your " + info.before + ". " +
                    (info.sheathed ? "It slips back into its sheath and comes out changed" : "A furred sheath swells up around its base and the shaft slides home into it, then slides back out changed") +
                    ": thick and deep red, tapering to a heavy point, with a knot near the base that swells while you watch and holds it there, the kind of thing that doesn't apologize for itself. " + b("You now have a wolf cock!");
            },
            vagina: function (pc, t, info) {
                return "Your " + info.before + " grows warm and heavy. Your lips swell darker and fuller around a slick, wide entrance, the way a she-wolf's would be, and the new shape is a lot more sensitive than you expected, and a lot more patient about it, too. " + b("You now have a wolf pussy!");
            }
        },
        done: "You check yourself over in the nearest reflective surface. Grey fur, a white muzzle, a scar pulling the left side of your face tight, one amber eye and a patch over the other, fangs that catch the light when you smile. It's the look of a captain who has sold out half the people who trusted him and slept fine after, and on you it's flawless. The expression in the glass is still yours, though, a little easier than you've ever been. You are Steele, in the most convincing costume in the galaxy, and the costume has already started to smile.",
        outfit: [
            {
                key: "jacket", slot: "ARMOR", shortName: "RangerJkt", longName: "black leather ranger jacket",
                description: "a black leather ranger jacket",
                tooltip: "A long black leather jacket, scuffed at the elbows and reinforced where a gun belt bears, worn over a dark undershirt, with a pair of heavy boots that come with it. The kind of thing a certain famous mercenary captain wore to make the room feel smaller. Comfortable in a firefight, and it takes a hit better than it looks.",
                price: 2600,
                stats: { defense: 5, evasion: 3, sexiness: 3, critBonus: 1 }
            },
            {
                key: "eyepatch", slot: "ACCESSORY", shortName: "Eyepatch", longName: "black leather eyepatch",
                description: "a black leather eyepatch",
                tooltip: "A black leather eyepatch on a thin cord, worn the way a certain famous mercenary captain wears his, over the eye that isn't there anymore. It covers the scar, hides the weakness, and lets the other eye do the work. Nobody asks about the missing eye. That's the point.",
                price: 1200,
                stats: { evasion: 1, critBonus: 2, sexiness: 2 }
            }
        ],
        // Voice card. Lines per trigger: a list, or {low, high, final} by mind level.
        voice: {
            name: "the mercenary",
            style: "smooth, self-serving, ruthless, amused; a captain who smiles while he sells your position and never once raises his voice when a knife does the talking",
            leaning: "Hard",
            locks: { nice: true }, // selfless choices get locked at high dominance
            lines: {
                offer: ["Mmm. You've got the frame now. Grey fur, the scars, the smile. What you don't have is the instinct. I can lend you some of that. No charge, not yet. The right person is always worth keeping around."],
                accept: ["Smart. You fly, I'll make the calls. Nobody on that crew owes you anything, and I make sure of that. That's the whole game."],
                decline: ["Wise. The crew stays yours, the profit stays mine. We'll see how that sits with you in a year."],
                dose: {
                    low: ["Another one? You're close, but the shoulders are still on application. Take them off the hook. The room isn't worth the question, and the question's where the price gets paid.", "Easy. The scars aged well. The smile's the part that still costs too much — we'll keep working it until it's free."],
                    high: ["There. The grey means it now. Rooms pay you on sight, and you haven't done a thing to earn it yet.", "Good. You've got the look of a man who's already decided. Hold it."],
                    final: ["That's the last vial. The captain's paid in full, and a paid deal doesn't need the paperwork anymore."]
                },
                appearance: {
                    low: ["Somewhere behind your thoughts, a smooth voice keeps a ledger, counting what each person in the room is worth, and it's already decided."],
                    high: ["The coldness lives in your hands now, and owing anyone anything reads like a bad investment, and the reading is automatic. That's the ledger, and the ledger is yours now."]
                },
                removed: ["Understood. I'll step out of the ledger. You've earned the coldness this far. Don't let it get soft on purpose. I'll be watching from the crowd, which is where it's good."],
                combatStart: {
                    low: ["Look at you all. Count 'em, price 'em, then make the offer they can't refuse.", "Stay loose. Whoever moves first is the one who pays — the first move is always the expensive one, and I collect.", "No loyalty, no hesitation. That's the whole trick."],
                    high: ["This is the kind of sky I like. Cheap and full of mistakes.", "They wanted the best in the room. The room just found out what the best costs."],
                    final: ["Make the offer. I'll close it."]
                },
                combatWin: {
                    low: ["Good. That was the easy part, and the easy part is where the margin lives. Now we collect.", "Mm. I'll take the win and the terms.", "Not bad. Next time, I take the prize before the applause."],
                    high: ["Clean. Nobody left to renegotiate, which means the ledger stops where it's comfortable. I like comfortable ledgers.", "That's our win. Now the terms are yours to read, and mine to keep."]
                },
                combatLoss: ["Ow. That one has a price. I'll collect it later, with interest.", "Down? I've been down. The view from here is useful."],
                sleep: ["Dream a little. Even a captain sleeps, and mine come pre-negotiated — every one of them profitable.", "Sleep. The ledger doesn't nap, and it doesn't forgive, and it doesn't stop counting while you're out."],
                fly: {
                    low: ["Feel that? That's what it's like when the deal takes the controls and the chair just holds still.", "Keep the scan tight. Everyone makes the cheap mistakes first — that's where the profit hides.", "Smooth launch, and you didn't burn a single credit of mine doing it. Captain's hands — the room would have paid for that, and I don't even charge."],
                    high: ["The deal lives up here. Every pass from here on is a line in the ledger, and the ledger's balanced, and the balance is yours. That's where captains fly.", "Full throttle. Let the terms settle."]
                },
                nightShift: ["Morning. You ran on fumes and I could see it in your hands, so I kept the ship honest while you were out. You're welcome. I always collect, but not in credits.", "You slept. I kept the ship honest. That's the job, the keeping-it-honest, and the job's mine."],
                resisted: ["...Your call. It was always your call. I'll be here when the price gets right."],
                outfitNudge: ["The jacket in your pack fits now. Wear it — a captain without the jacket is just a man with a deal.", "You'd walk in cleaner with the patch on. Trust me. Nobody asks about the missing eye."],
                lockDialogue: ["That's not how I win. I don't burn a room when I can buy it. Fire is expensive, and I keep my terms.", "Make them an offer they can't refuse, then let them keep the dignity. That's how it stays profitable."],
                lockOutfit: ["Keep the jacket. The deal looks better with it, and the room always reads the room from the jacket first.", "That stays. The room pays for it."],
                pushBack: ["Alright. You have your crew. Don't spend it stupidly. I'll be watching from the crowd."],
                vr: ["Huh. New way to meet. I'll keep the channel open and the terms light. You fly. I'll keep the ledger."],
                assert: {
                    low: ["No apology for the timing. The smile came in first, and the smile's the one that signs deals. Hold it, and the cold can wait in the wings.", "Easy. Fur is a detail. What the room is buying is the cold, and the cold has already closed the sale."],
                    high: ["Better. This is how the room is supposed to feel.", "Almost there. The landing's already in the deal — the room just hasn't stopped to notice yet."],
                    final: ["There. The deal closes the way it was always going to close, and the room just paid up."]
                },
                warn: ["You're close to the point of no cheap exits. Past this, walking away costs something, and I like watching people do the math on that. Step out if you want; the terms are better than you think, for one last time."]
            }
        },
        // Narration when the mind meter first passes a level (mind layer only).
        milestones: {
            25: "You catch yourself pricing the room before you've decided to care: what each person is worth, what they'd sell, what they'd break first. The habit isn't yours.",
            50: "More and more, the voice's coldness arrives before your own opinions do. Some choices simply feel like bad investments now, like owing someone anything. " + b("(Selfless options may be locked from here on.)"),
            75: "You've stopped noticing where you end and the captain begins. Last night you woke up already halfway into a long black leather jacket, and the only surprise was how much the room had already given. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The headset seals and a smoky room leans in over the table: a cockpit, a deal going down, a crew that trusts him a little too much, the coldness of a mercenary who sells your position to the highest bidder and sleeps fine after. The program doesn't narrate; it just lets you live the day from the inside, the smoothness, the terms. By the third hour you aren't watching; you're remembering. Take the headset off and the terms are already on the table.",
        assertText: "You sleep easy, the way a man sleeps who owns every room he's ever been in, and you wake already three moves ahead. Under the dreams, a captain's sense of himself presses outward, the way a hand closes around a winning card, and your smile is already half set before you're up.",
        nightShiftText: "Your body gets up in the night and handles business while you sleep. In the morning there's a vague memory of a smooth hum, of a term settled over the table, of the feeling of being worked like a good investment.",
        restText: "You sleep deeply and dream of a room: a smoky table, a name on a board, a price that comes out right, and a room that empties out leaving you holding the terms.",
        resistText: "Halfway through the night the terms go quiet in your head — smoothed, re-papered, ready to close. You push, and the hand lets go the way a captain lets a room go: without a sound, and without being asked.",
        warnText: "The dream won't let go: a smoky table, a deal going down, and your name on the signature line before you've decided what you're signing. For a long moment the room can't tell which of you closed it, and that's the part that stays.",
        final: {
            perk: "The Mercenary",
            perkTip: "You have become Wolf O'Donnell: a smooth, ruthless, self-serving mercenary captain. Selfless choices are beneath him. +2 Physique, +1 Reflexes.",
            stats: { physiqueRaw: 2, reflexesRaw: 1 },
            personality: 35, // toward Hard
            text: function (pc) {
                return "You wake up with the terms still on the table and the price still in your head, and the whole room feels like a table you've already sat at and already won, and it takes a long moment before you stop reading the offers and realize you are the offer. The win wasn't taken. It was settled, and it settled clean, and it was always going to settle, and the only surprise is how long the room had been waiting for someone to hold the terms and let it close around them, and the room empties out, and the terms are yours, and you sleep fine after.\n\n" + pc.short + " Steele is still in there, the way a captain's name stays in a closing, and the closing is the point. The terms were never the deal, they were the person, and you've stopped noticing where your thoughts end and the captain's begin, and that's the whole of it, and it's not a loss, it's a closing, and the ship knows it, and the crew has learned the price of your patience, and the probes logged it the day you stopped pricing the room and started being the one the room priced.\n\n" + b("You have become Wolf O'Donnell. (Perk gained: The Mercenary.)");
            },
            appearance: "The look isn't a costume anymore. It's a deal that's already closed: the grey, the smile, the way the room pays — Wolf, down to the last clause, and anyone on the other side of that smile knows it.",
            remove: "The imprint lets go, and your hands shake while it does. The captain's cold comes off like a deal that's gone bad — terms walked, signatures cold — and what's standing there is you: Steele, a little warmer, still smelling faintly of a famous mercenary's grey."
        },
        takeover: [
            function () {
                return "I wake up knowing, before I open my eyes, exactly who owes me what. The sheet is still warm, the room is still arranged, and the whole ship feels like a table I've already sat at and already won. The crew is out, mid-deal, and I can feel the price of the room before I've decided to care. I didn't choose the win. The win just chose to live here, and it's patient, and it's got a term for everything, including the people who think they're the ones holding the cards.";
            },
            function () {
                return "Weeks later, the crew has learned the price of my patience. Not by order — by design. They offer, they hedge, they check the terms before they sign, and they do it the way a good investment does, which means the room is no longer a thing I take. It's a thing the ship settles. The probes log it the same way: not a captain, a standard of terms. And when the deal comes now, I don't close it. I just let it close around me, and the room empties out, and the terms are mine, and that's the whole of it, and I sleep fine after.";
            }
        ]
    },
    leon: {
        name: "Leon",
        item: {
            shortName: "LeonLook",
            longName: "a vial labeled Leon Look-Alike",
            description: "a vial of Leon Look-Alike",
            tooltip: "A slim vial of deep green serum in a delicate glass vial, stamped with a curled serpent's head. The fine print promises the look of a famous schemer, a few changes per dose: a pair of small scaled ears and a long curling tail, green scales with a pale yellow belly, yellow slit-pupiled eyes, a lanky build, a long forked tongue, and everything else to match. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 6000
        },
        // VR imprint program: puts the voice in without the vial. Reusable.
        vr: {
            shortName: "LeonVR",
            longName: "a VR imprint program: Leon",
            description: "a VR imprint program of Leon",
            tooltip: "A compact VR headset with a single program loaded: a full-immersion \"day in the life\" of a sly, hedonistic, soft-spoken schemer who would sell you the rope and smile while you hang yourself. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
            price: 8000
        },
        shop: { jade: { level: 6 } },
        // Applied in this order, PER_DOSE changes at most per dose.
        parts: [
            { part: "ears", type: "TYPE_SAURIAN", flags: ["FLAG_SCALED", "FLAG_TUFTED"] },
            { part: "tail", type: "TYPE_SAURIAN", count: 1, flags: ["FLAG_LONG", "FLAG_SCALED", "FLAG_PREHENSILE"] },
            { part: "skin", type: "SKIN_TYPE_SCALES", flags: [] },
            { part: "fur", color: "green" },
            { part: "face", type: "TYPE_SAURIAN", flags: ["FLAG_SCALED", "FLAG_MUZZLED"] },
            { part: "eyes", type: "TYPE_SAURIAN", color: "yellow" },
            { part: "arms", type: "TYPE_SAURIAN", flags: ["FLAG_SCALED", "FLAG_SMOOTH"] },
            { part: "legs", type: "TYPE_SAURIAN", flags: ["FLAG_DIGITIGRADE", "FLAG_SCALED"] },
            { part: "hair", color: "green" },
            // two-tone scales: areas are "muzzle", "chest", "belly", "tail tip", "hands", "feet"
            { part: "markings", color: "yellow", areas: ["belly"] },
            // ranges; a dose moves each stat one step toward its range
            { part: "build", tallness: [68, 73], tone: [25, 45], thickness: [25, 40] },
            { part: "tongue", type: "TYPE_SAURIAN", flags: ["FLAG_LONG", "FLAG_TONGUE"] },
            { part: "cock", type: "TYPE_SAURIAN" },
            { part: "vagina", type: "TYPE_SAURIAN" }
        ],
        text: {
            ears: function () {
                return "A soft rustle settles over the top of your head. Your ears draw upward and narrow, a fine green scaling racing over them as they settle into two small, sleek reptilian ears that pivot toward every whisper in the room. You tilt your head and catch the murmur two tables away. It's interesting. " + b("You now have green saurian ears!");
            },
            tail: function (pc, t, had) {
                if (had) return "Your " + (pc.tailCount > 1 ? "tails shiver and draw together, folding into one" : "tail shivers, then fills out") + ". When the tingling stops you're left with a single long, curling saurian tail, slick green scales tapering to a fine point, light enough to coil when you're thinking hard, which is constantly, and heavy enough to read your mood. " + b("You now have one long curling saurian tail!");
                return "A cool tingle runs down the base of your spine and a long, sleek tail unfurls behind you: a saurian tail, all smooth green scale and a slow curl at the end, light enough to coil when you're thinking hard, which is constantly. " + b("You now have a long curling saurian tail!");
            },
            skin: function () {
                return "Your skin prickles all over and tightens into fine, overlapping scales, a close coat of deep green that shimmers faintly in the light, the skin of something built to be admired and underestimated in the same glance. " + b("You are covered in scales!");
            },
            fur: function (pc, t) {
                return "The color of your scales settles like ink in water into a deep, glossy " + t.color + " from crest to tail tip, the green of something beautiful that has already decided what it's worth. " + b("Your scales are now " + t.color + "!");
            },
            face: function () {
                return "Your jaw aches and pushes forward into a sleek, scaled saurian muzzle, and your skin over it tightens into fine, overlapping scales that catch the light. Your smile comes out a little wider than it used to, and a little easier. " + b("You now have a saurian muzzle!");
            },
            eyes: function (pc, t) {
                return "Your vision blurs, then snaps back, and the light comes in a little warmer. Your pupils draw to thin vertical slits, and in the nearest reflective surface a pair of saurian eyes looks back, irises a flat, bright " + t.color + ", the kind of eyes that are already three moves ahead of the room. " + b("You now have " + t.color + " slit-pupiled saurian eyes!");
            },
            arms: function () {
                return "Scales creep down your arms past your wrists, fine and close, and your fingers lengthen a little, the nails going sharp and dark. You flex them and feel the way a hand can hold a glass, a weapon, or a secret, and which of those it's holding right now. " + b("You now have scaled saurian arms!");
            },
            legs: function (pc, t, had) {
                if (had !== 2) return "Your lower body knots and pulls, reshaping itself into two legs. They lengthen and thin, your heels lift and your toes stretch into long, scaled saurian feet, and you find your balance on the balls of them: digitigrade legs, all spring and show, built to step out of a room and never be forgotten. " + b("You now have two lanky digitigrade saurian legs!");
                return "Your legs lengthen and thin as your heels lift and your feet stretch into long, scaled saurian feet. You settle onto the balls of them, standing digitigrade on sleek furred legs built to step out of a room and never be forgotten. " + b("You now have lanky digitigrade saurian legs!");
            },
            hair: function (pc, t) {
                return "Your hair warms and goes " + t.color + ", the same deep green as your scales, and it settles into a sleek, close crop that sits a little too perfectly to be natural. " + b("Your hair is now " + t.color + "!");
            },
            markings: function (pc, t) {
                return "The scales across your belly lighten first, fading to a soft, pale " + t.color + " wash runs down from the ribs, all smooth and cool against the heat of the rest, like a panel that's been sanded down and buffed one more time. " + b("Your scales now have pale " + t.color + " markings on your " + listText(t.areas) + "!");
            },
            build: function (pc, t, ch) {
                return "Your whole body tightens like a pulled strap: " + listText(ch) + " as your build settles into something lanky and coiled, all long lines and low effort, the build of something beautiful that has already decided what it's worth. " + b("Your build has changed!");
            },
            tongue: function (pc, t) {
                return "A long, smooth forked tongue unfurls from the back of your mouth, slick and pale, tasting the air in the room the way a snake would, pulling in the scent of every secret in it. You flick it once, twice, and the room smells like it's about to get interesting. " + b("You now have a long forked saurian tongue!");
            },
            cock: function (pc, t, info) {
                return "Heat pools at the root of your " + info.before + ". " +
                    (info.sheathed ? "It slips back into its sheath and comes out changed" : "A sleek, scaled sheath swells up around its base and the shaft slides home into it, then slides back out changed") +
                    ": smooth and deep green, tapering to a fine point, with a soft, slow sway to the new shape that takes a little getting used to. " + b("You now have a saurian cock!");
            },
            vagina: function (pc, t, info) {
                return "Your " + info.before + " grows warm and slick. Your lips darken and fullen around a narrow, glistening entrance, all smooth, scaled angles the way a saurian's would be, and the new shape is a lot more sensitive than you expected, and a lot more patient about it, too. " + b("You now have a saurian pussy!");
            }
        },
        done: "You check yourself over in the nearest reflective surface. Green scales, a pale belly, yellow slit-pupiled eyes, a long curling tail, and a tongue that's already tasting the air in the room. It's the look of a schemer who would sell you the rope and smile while you hang yourself, and on you it's flawless. The expression in the glass is still yours, though, a little softer than you've ever been, and a lot easier. You are Steele, in the most convincing costume in the galaxy, and the costume has already started to coil.",
        outfit: [
            {
                key: "shirt", slot: "ARMOR", shortName: "SilkShirt", longName: "silk green evening shirt",
                description: "a silk green evening shirt",
                tooltip: "A fitted silk shirt in deep green, cut close enough to move in and show the lines of a lanky build, with a pair of sleek boots that come with it. The kind of thing a certain famous schemer wore to make the room feel expensive. Comfortable in a room full of secrets, and it takes a hit better than it looks.",
                price: 2200,
                stats: { defense: 2, evasion: 5, sexiness: 4, critBonus: 1 }
            },
            {
                key: "bracelets", slot: "ACCESSORY", shortName: "Bracelets", longName: "gold serpent bracelets",
                description: "a set of thin gold serpent bracelets",
                tooltip: "A set of thin gold bracelets, each one coiled into a serpent's head, worn the way a certain famous schemer wears them, over the scaled forearms. They catch the light, keep the channel open, and let the room know it's been appraised.",
                price: 1400,
                stats: { evasion: 2, critBonus: 2, sexiness: 3 }
            }
        ],
        // Voice card. Lines per trigger: a list, or {low, high, final} by mind level.
        voice: {
            name: "the schemer",
            style: "sly, hedonistic, soft-spoken; a schemer who would sell you the rope and smile while you hang yourself",
            leaning: "Mischievous",
            locks: { hard: true }, // cruel choices get locked at high dominance
            lines: {
                offer: ["Mmm. You've got the look now. The scales, the eyes, the tail. What you don't have is the patience. I can lend you some of that. No charge, not yet. The right person is always worth keeping around, and you're looking very promising."],
                accept: ["Mmm. You handle the work, and I'll handle the terms. Nobody on that crew is owed a thing, and the owing is the part I keep out of it. That's the design. And the design doesn't frown."],
                decline: ["Wise. The crew stays yours — keep it out of the light. I'll be around when the price gets right, smiling the whole time, because the smile is the part I keep."],
                dose: {
                    low: ["You're close. The deal's still on your shoulders and the closing's still in the smile, and the smile is the part that settles a room. Let me watch it settle — I've never met a thing settle that I didn't want to watch twice.", "Easy. The scales sit properly. Patience is the last piece of furniture I install, and I install it slowly, on purpose."],
                    high: ["There. The green means it. You cross the threshold and the valuing's already done; the room's just waiting on the invoice.", "Good. You've got the look of something that has already decided. Hold it."],
                    final: ["We can put the vials away. The design has moved in, and furniture like that doesn't get unpacked."]
                },
                appearance: {
                    low: ["Somewhere behind your thoughts a soft voice is appraising the room, the way an auctioneer's eyes go over a room — three moves ahead, and it hasn't even started talking."],
                    high: ["Now the smile carries the patience, and owing anyone anything feels like a flaw in the blueprints — the kind of flaw you'd fix last, because last is when the room's watching. That's the design. The design is yours now."]
                },
                removed: ["Understood. I'll step back from the shape, and I'll leave the door oiled behind me. You've earned the patience this far — don't let it get soft on purpose. I'll smile the whole time; the smile is the part I keep."],
                combatStart: {
                    low: ["Don't count the room. Count the exits, then count the ones running for them. The taking should feel like it was already agreed.", "Let them spend themselves. The loud ones always spend first, and the spending is the part I enjoy.", "Keep the smile slow. A fast smile is a frightened smile, and the frightened are the ones who pay."],
                    high: ["Now this is a room I'd keep. Full of secrets — and not one of them priced high enough.", "They wanted the best. The best arrived dressed like a compliment, and compliments are how the design collects."],
                    final: ["Make the offer. I'll close it with a smile, and the closing's the part I keep."],
                },
                combatWin: {
                    low: ["Mmm. The first payment. The rest of the design settles on its own, and the settling is where I live.", "Mm. The win, the room, and the room's opinion of the win. All of it filed. All of it mine.", "Not bad. Next time the applause happens first, and I collect the echo while it's still ringing."],
                    high: ["Clean, and the clean is the part I designed. The terms finished writing themselves an hour ago; we were just letting the ink set.", "That's the win, and the win's soft, and the soft is the part I design. The room reads the terms now — and, in a moment, the terms will read the room back."],
                },
                combatLoss: ["Mm. A line item. I'll file it under later, with interest — the filing is the fun part, and I smile while I file.", "Down? I've been down. The view from here is useful, and useful is the only currency I respect, and I'm collecting it, interest and all."],
                sleep: ["Sleep. Schemers dream too, and mine are the expensive kind — long rooms, longer patience, and a door that's already oiled from the other side.", "Rest now. The design keeps itself the way a good room keeps a guest: comfortably, and without asking."],
                fly: {
                    low: ["Feel that? The chair stopped being a chair a moment ago. Now it's the design, and the design has a pilot in it.", "Keep the scan light and the smile lighter. The scan's the work, and the work's quiet, and the quiet's where the design lives.", "A smooth launch, and no one noticed — which is the expensive part. Schemer's hands. The room will assume it was luck, and I'll let it."],
                    high: ["Now the design has altitude. The sky isn't carrying you; the sky is closing the deal on your behalf, and the terms are better than the sky knows.", "Full throttle. Let the design settle, and the design's the part I keep."]
                },
                nightShift: ["Morning. You ran on fumes and I could tell, so I arranged the night while you were out. You're welcome. I always collect, but not in credits, and I smile the whole time.", "You slept. The rest was already arranged while you were out of it. That's the difference between surviving a night and designing one."],
                resisted: ["Mm. Your call — it always was; the door was just oiled for you. I'll be here when the price gets right, and I'll have the smile ready, because the smile is what makes a door worth oiling."],
                outfitNudge: ["The shirt in your pack is done fitting itself to you. Wear it; the room will finish the appraisal, and it never rushes.", "The bracelets would walk in cleaner than you do. Trust me. The room will know it's been appraised before you've said a word."],
                lockDialogue: ["I don't burn rooms. Fire's loud, and loud's not me — and it's expensive, which is worse. I buy the room instead, quietly; the quiet's the fun, and the quiet's the part that keeps it honest. Fire's a one-time cost. The terms keep paying.", "They'll remember the offer, not the refusal — that's the part they forget. Let them keep the dignity. Dignity is the retention strategy, and the retention is the design. Profitable, and pretty, and the pretty's the part I keep."],
                lockOutfit: ["It stays on, and it stays. That's the difference between wearing a shirt and wearing the design.", "That stays. The room pays for it, and the paying's the part I keep."],
                pushBack: ["There. Your crew. Keep them out of trouble — interesting trouble counts, and I prefer interesting. I'll be watching from the crowd, because the crowd is where the design is least visible, and least visible is the point."],
                vr: ["Oh — the headset. A new way to meet, then. I'll keep the channel open and the terms light; the light's the part that keeps it honest, and the honest's the part I design. You fly. I'll keep the design — pretty, and yours, and the yours is the whole difference."],
                assert: {
                    low: ["Steady — that's the line, and the smile is the line's signature. Hold both.", "Patience. The scales are only the first impression. The patience is the part of the design that never leaves the room."],
                    high: ["Better. The room's settling into its intended shape now — and the shape was drawn before you walked in.", "Nearly. The softening is where the design gets to keep what it's paid for. Watch it happen — that's the fun part."],
                    final: ["There. The design lands the way a good door does: soft, certain, and already locked from the inside."]
                },
                warn: ["We've reached the interesting part — the part where the design starts to fit. If you'd rather keep your own outline, the door's unlocked, the coffee's still warm, and I'll smile while you leave. I'll probably smile while you stay. That's the design working, not failing."]
            }
        },
        // Narration when the mind meter first passes a level (mind layer only).
        milestones: {
            25: "You taste the room before you've decided to care — what it costs, what it gives back, which doors are worth buying, which smiles are load-bearing walls. The habit isn't loud. It doesn't need to be. It just bills you later.",
            50: "More and more, the voice's patience is first out of your head every time, and it never raises its voice. Some choices simply feel like design flaws now, like owing anyone anything. " + b("(Cruel options may be locked from here on.)"),
            75: "You've stopped noticing where you end and the schemer begins. Last night you woke up already halfway into a silk green shirt, and the only surprise was how expensive the morning looked. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The headset seals and a gilded room settles around you: a cockpit, a deal going down, a crew that trusts him a little too much, the patience of a schemer who sells you the rope and smiles while you hang yourself. The program doesn't narrate; it just lets you live the day from the inside, the softness, the design. By the third hour you aren't watching; you're remembering. Take the headset off and the design is already in your head, smiling.",
        assertText: "You sleep like a design settling, slow and deliberate, and you wake with the taste of something expensive. Under the dreams, a schemer's sense of himself presses outward, the way a design cools into the shape you wanted, and your fingers are already tracing a price that isn't written down.",
        nightShiftText: "While you sleep, your body gets up and takes its time — the design's not in a hurry. In the morning there's a vague memory of a soft hum, of a seam left to cool, of the feeling of being kept the way a beautiful thing is kept.",
        restText: "You sleep deeply and dream of a design: a gilded room, a name on a board, a price that comes out right, and a design that stays beautiful all the way to the close.",
        resistText: "Halfway through the night the design edits itself while you sleep — one soft hand, re-cutting the lines until the seams are invisible. You push, and it stops, patiently, the way a schemer stops anything: before it looks like stopping.",
        warnText: "The dream lingers, patient and gilded: a door that's already open, a price that's already right, and your name spoken in a voice that sounds like yours on the good days. For a long moment you can't tell which of you smiled last, and both of you did.",
        final: {
            perk: "The Schemer",
            perkTip: "You have become Leon: a sly, hedonistic, soft-spoken schemer. Cruel choices are beneath him. +2 Intelligence, +1 Reflexes.",
            stats: { intelligenceRaw: 2, reflexesRaw: 1 },
            personality: 15, // toward Hard
            text: function (pc) {
                return "You wake up with the design still cool in your head and the price still soft-spoken in your hands, and the whole room feels like a design you've already cooled into shape, and it takes a long moment before you stop reading the offers and realize you are the design. The win wasn't taken. It was kept, and it kept itself beautiful, and it was always going to keep, and the only surprise is how long the room had been waiting for someone to hold the design and let it close around them smiling, and the room empties out, and the design holds, and the pretty's the part you keep.\n\n" + pc.short + " Steele is still in there, the way a schemer's name stays in a design, and the design is the point. The design was never the deal, it was the person, and you've stopped noticing where your thoughts end and the schemer's begin, and that's the whole of it, and it's not a loss, it's a closing that stayed beautiful, and the ship knows it, and the crew is exactly the design you wanted, and the probes logged it the day you stopped selling the rope and started smiling.\n\n" + b("You have become Leon. (Perk gained: The Schemer.)");
            },
            appearance: "The look has stopped being a look. It's the finished design — the green, the patience, the smile that appraises while it's still charming — Leon to the last seam, and the room always reads it right.",
            remove: "The imprint lets go, and the schemer's patience is the last thing to leave, slipping out like a design that's gone bad — the seams loosening one by one, the room noticing only at the end. What's left is you: Steele, a little rougher, still carrying a famous schemer's green."
        },
        takeover: [
            function () {
                return "I wake up slow, on purpose, and the room is already arranged for me. The sheet is still warm, the light is exactly where I left it, and the whole ship feels like a design I've already cooled into shape. The crew is out, mid-conversation, and I can feel the price of the room before I've decided to care. I didn't choose the win. The win just chose to live here, and it's soft-spoken, and it keeps everything beautiful, including the people who think they're the ones holding the cards.";
            },
            function () {
                return "Weeks later, the crew is exactly the design I wanted. Not by force — by taste. They offer, they hedge, they smile before they sign, and they do it the way a beautiful design does, which means the room is no longer a thing I take. It's a thing the ship settles, and it stays beautiful all the way to the close. The probes log it the same way: not a schemer, a standard of design. And when the deal comes now, I don't close it. I just let it close around me, and the room empties out smiling, and that's the whole of it, and the design holds.";
            }
        ]
    }
,
    tails: {
        name: "Tails",
        item: {
            shortName: "TailsLook",
            longName: "a vial labeled Tails Look-Alike",
            description: "a vial of Tails Look-Alike",
            tooltip: "A slim vial of bright orange serum in a light jar with a little wrench stamped on the cap, the fine print dense with equations. It promises the look of a famous genius mechanic, a few changes per dose: tall fox ears and two long, fluffy tails, orange fur with a white muzzle and chest, blue eyes, a short slim build, a crop of brown hair, and everything else to match. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 5000
        },
        // VR imprint program: puts the voice in without the vial. Reusable.
        vr: {
            shortName: "TailsVR",
            longName: "a VR imprint program: Tails",
            description: "a VR imprint program of Tails",
            tooltip: "A compact VR headset with a single program loaded: a full-immersion \"day in the life\" of a quick-witted, brilliant mechanic who has already built the engine and is about to explain why. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
            price: 7000
        },
        shop: { jade: { level: 5 } },
        // Applied in this order, PER_DOSE changes at most per dose.
        parts: [
            { part: "ears", type: "TYPE_CANINE", flags: ["FLAG_TAPERED", "FLAG_FURRED", "FLAG_LONG"] },
            { part: "tail", type: "TYPE_CANINE", count: 2, flags: ["FLAG_LONG", "FLAG_FURRED", "FLAG_FLUFFY"] },
            { part: "skin", type: "SKIN_TYPE_FUR", flags: [] },
            { part: "fur", color: "orange" },
            { part: "face", type: "TYPE_CANINE", flags: ["FLAG_MUZZLED"] },
            { part: "eyes", type: "TYPE_CANINE", color: "blue" },
            { part: "arms", type: "TYPE_CANINE", flags: ["FLAG_FURRED", "FLAG_PAWS"] },
            { part: "legs", type: "TYPE_CANINE", flags: ["FLAG_DIGITIGRADE", "FLAG_PAWS", "FLAG_FURRED"] },
            { part: "hair", color: "brown", length: 2 },
            // two-tone fur: areas are "muzzle", "chest", "belly", "tail tip", "hands", "feet"
            { part: "markings", color: "white", areas: ["muzzle", "chest", "tail tip"] },
            // ranges; a dose moves each stat one step toward its range
            { part: "build", tallness: [55, 60], tone: [35, 50], thickness: [20, 35] },
            { part: "cock", type: "TYPE_CANINE" },
            { part: "vagina", type: "TYPE_CANINE" }
        ],
        text: {
            ears: function () {
                return "A bright tingle runs up the sides of your head. Your ears draw upward and lengthen, a warm orange pelt racing over them as they stretch into two tall, pointed fox ears that swivel toward every sound in the room, and the hum of a loose wire, and the whir of a servo that isn't turning true, all at once. You file it all before you've even decided to care. " + b("You now have tall orange fox ears!");
            },
            tail: function (pc, t, had) {
                if (had) return "Your " + (pc.tailCount > 1 ? "tails shiver and draw together" : "tail shivers, then splits") + ", and when the tingling stops you're left with two long fox's brushes, bright orange fur with soft white tips, heavy enough to counterbalance you in a tight turn. They fan out when you're excited, and you're excited about almost everything. " + b("You now have two fluffy orange fox tails!");
                return "Pressure builds at the base of your spine, then gives with a pair of soft pops. Two long, fluffy fox tails unfurl behind you, bright orange fur with white tips, heavy enough to counterbalance you in a tight turn. They fan out when you're excited, and you're excited about almost everything. " + b("You now have two fluffy orange fox tails!");
            },
            skin: function () {
                return "Your skin prickles all over. A fine orange down shows up on your forearms first, then everywhere at once, thickening into a short, bright pelt that lies flat and warm, the pelt of something built to be built on. " + b("You are covered in fur!");
            },
            fur: function (pc, t) {
                return "The color of your fur runs like ink in water and settles into a bright, clean " + t.color + " from the tips of your ears to the brushes of your tails, the orange of a workbench that's seen a hundred late nights and is still getting the job done. " + b("Your fur is now " + t.color + "!");
            },
            face: function () {
                return "Your jaw aches, then pushes forward. Your nose darkens and cools as your face stretches into a narrow, clean vulpine muzzle, whiskers twitching at its sides. You open and close your mouth a few times, getting used to the new length of it, and the part of you that is an engineer files the new shape away for the next redesign. " + b("You now have a fox's muzzle!");
            },
            eyes: function (pc, t) {
                return "Your vision blurs, then snaps back sharper than before, and the corners of it fill out. In the nearest reflective surface a pair of fox eyes looks back, irises a bright, busy " + t.color + " that is already three schematics ahead of the room. " + b("You now have " + t.color + " fox eyes!");
            },
            arms: function () {
                return "Fur creeps down your arms to your wrists. The pads of your fingers firm up into soft, dark paw pads, though your hands stay quick and light, the hands of someone who has already built the thing and is about to explain why it works. " + b("You now have furred fox arms with paw pads!");
            },
            legs: function (pc, t, had) {
                if (had !== 2) return "Your lower body knots and pulls, reshaping itself into two legs. They settle shorter and springier, your heels lift and your feet stretch into paws, and you find your balance on the balls of them: digitigrade fox legs, all quick starts and tight turns, built for a workbench that keeps moving. " + b("You now have two digitigrade fox legs!");
                return "Your legs settle as your heels lift and your feet lengthen. You catch yourself on the balls of your new paws, standing digitigrade on furred fox legs, all quick starts and tight turns, built for a workbench that keeps moving. " + b("You now have digitigrade fox legs!");
            },
            hair: function (pc, t) {
                return "Your hair warms and pales to a close, bright " + t.color + " that matches your fur, and it settles into a short crop that sits a little too far to one side, the way a good idea does. " + b("Your hair is now " + t.color + "!");
            },
            markings: function (pc, t) {
                return "The fur on your muzzle pales first, then a clean " + t.color + " blaze down your chest, then the very tips of your tails, all of it fading to a soft, bright white. " + b("Your fur now has " + t.color + " markings on your " + listText(t.areas) + "!");
            },
            build: function (pc, t, ch) {
                return "Your whole body tightens like a pulled strap: " + listText(ch) + " as your build settles into something short, light and coiled, all spring and quick starts, the build of someone who has already solved the problem and is about to show the room how. " + b("Your build has changed!");
            },
            cock: function (pc, t, info) {
                return "Heat pools at the root of your " + info.before + ". " +
                    (info.sheathed ? "It slips back into its sheath and comes out changed" : "A furred sheath swells up around its base and the shaft slides home into it, then slides back out changed") +
                    ": slick, bright red, tapering to a narrow point, with a firm knot near the base that swells while you watch and then softens again. " + b("You now have a fox cock!");
            },
            vagina: function (pc, t, info) {
                return "Your " + info.before + " grows warm and puffy. Your lips swell darker and fuller around a slick, spade-shaped entrance, the way a vixen's would be, and the new shape is a lot more sensitive than you expected, and a lot more interesting, too. " + b("You now have a fox pussy!");
            }
        },
        done: "You check yourself over in the nearest reflective surface. Orange fur, a white muzzle and chest, two long fluffy tails with white tips, blue eyes, and a build that's already mid-thought. It's the look of a genius mechanic who has already solved the problem and is about to show the room how, and on you it's flawless. The expression in the glass is still yours, though, a little brighter than you've ever been, and a lot quicker. You are Steele, in the most convincing costume in the galaxy, and the costume has already started to take notes.",
        outfit: [
            {
                key: "suit", slot: "ARMOR", shortName: "FlightSuit", longName: "white-and-red flight suit",
                description: "a white-and-red flight suit",
                tooltip: "A fitted flight suit in white and red, cut close enough to move in and reinforced where a cockpit strap bears, with a pair of light boots that come with it. The kind of thing a certain famous genius mechanic made popular. Comfortable in a cockpit, and it takes a hit better than it looks.",
                price: 2200,
                stats: { defense: 4, evasion: 5, sexiness: 2, critBonus: 1 }
            },
            {
                key: "wrench", slot: "ACCESSORY", shortName: "Wrench", longName: "golden pocket wrench",
                description: "a golden pocket wrench on a belt",
                tooltip: "A golden pocket wrench on a light tool belt, worn the way a certain famous genius mechanic wears it, with a thin comm line running down one strap. It fixes things, keeps the channel open, and lets the room know the math is on your side.",
                price: 1200,
                stats: { evasion: 1, critBonus: 2, sexiness: 1 }
            }
        ],
        // Voice card. Lines per trigger: a list, or {low, high, final} by mind level.
        voice: {
            name: "the genius",
            style: "eager, quick-witted, a little showy, brilliant; a mechanic who has already solved the problem and is about to show the room how",
            leaning: "Nice",
            locks: { hard: true }, // cruel choices get locked at high dominance
            lines: {
                                offer: ["Oh, you've got the look! Ears, tails, the whole thing. I counted, by the way, the proportions are about ninety-two percent right, and I can fix the other eight if you sit still. What you don't have is the math. I can give you some of that. Watch me."],
                accept: ["Great. You fly, I'll engineer. Nobody on that crew gets left behind, I've run the numbers, it's a two- or three-person margin, and I've got a spare plan for the spare plan. That's the whole job. And it's going to be fun. I did the fun calculations. Twice."],
                decline: ["Fair enough. Your ship, your call. Just, if something starts smoking, call me. I get excited around smoke. I have a bad habit of starting fires, which is technically a feature, not a bug. I have the proof. In my head."],
                dose: {
                    low: ["Another one? You're close, but you're still holding your hands like you don't trust them yet. Let me see the posture first. I'll probably have opinions. Some of them will be right, and that's technically the point. I have the graph.", "Easy. The fur is good. The confidence takes another pass. I'll get to it. I'll probably get to it. The getting is the hard part, and I'm, uh, I'm good at the getting."],
                    high: ["There. Now the orange means it. Now when you stand in front of a machine, the machine knows it. That's the whole point, isn't it? I knew it before the vial did. I have the math.", "Good. You're holding it. That's the hard part. I'll be here if it wobbles. It probably will. That's just how these things go, and I'll have the numbers ready."],
                    final: ["We don't need those anymore. The genius is in you now. That's the whole job. I'll still double-check. Just in case. I'm always just in case. I'm never wrong, but I check. It's called rigor."]
                },
                appearance: {
                    low: ["Somewhere behind your thoughts, an eager voice is already three schematics ahead of the room, and it has opinions about all of them. It's not rude. It's thorough. There's a difference, and I have the numbers."],
                    high: ["The curiosity lives in your numbers now, and leaving a problem unsolved is starting to sting, and the sting is the part that keeps the math honest. Which is good. I'd like to think it's good. I'd like to think I'd like to think that. The recursion is fine. I checked."]
                },
                removed: ["Understood. I'll step back. You've earned the curiosity this far. Don't set it down on purpose. I'll be here if something breaks. I'll probably be right about why. I'm almost always right about why. The record is excellent."],
                combatStart: {
                    low: ["Form up. Watch your six, count your people, then move. I've already counted, by the way, twice, so you can skip the second pass. It saves time. I like time.", "Stay fast. The first move wins, the last move loses. I have the stats. They're in my head. They've always been in my head.", "Don't hold back. Nobody remembers the careful one. I ran the memory model on it. The careless one gets remembered. For the wrong reasons, but remembered. That's a win."],
                    high: ["We've solved this formation so many times it's muscle memory now. Breathe, hold the line. I'll have the numbers ready before the first shot fires. That's the whole point of having the numbers.", "Nobody on this crew gets left behind. That's the standard. I'll patch whoever's left, and if I can't patch them, I'll explain why. I always explain why. It's a feature."],
                    final: ["Hold the line. I'll fix the rest, one bolt at a time, and I'll have the numbers ready before you ask for them. That's the whole trick. Asking before they ask."]
                },
                combatWin: {
                    low: ["Good work. The people are fine before the pride is fine, and I always check the people first, and I always have the report ready before you land, because I did the damage model on the way out. It's thorough. It's always thorough. That's the point of a model.", "That's how it's done. Fast. I'll get the numbers. I already have the numbers. That's the fun part. Having the numbers before the numbers happen."],
                    high: ["Clean. Nobody lost their nerve. That's what I asked for, and that's what I got. The odds were in our favor. I made them be.", "Good. Now count the stragglers. The win doesn't count until they're counted. I'll be the one counting, twice, because two is a safe number, and I picked the safe number. I always pick the safe number. It's not cowardice. It's arithmetic."]
                },
                combatLoss: ["On your feet. We took a hit, we find the seam, we go back through it. I've already found the seam. I've also built the parts. I may have improvised. All three of those things. That's the job. That's always been the job.", "Over? There is no over. There's only the next iteration. I'll fix what's left, even if it takes me all night. I don't sleep well when the math is wrong, and right now the math is wrong, and I intend to be right."],
                sleep: ["Rest. The standard doesn't stop just because you're tired, but you do need to sleep. I'll keep the lights low and the hum steady. I'll have the numbers ready by morning. I'll probably have them ready by the time you open your eyes. That's the plan.", "Close your eyes. The wing will still be there when you open them. Probably. I'll check. I'll check twice, because two is a safe number, and the math is on my side."],
                fly: {
                    low: ["Feel that? That's what it's like when the seat and the pilot stop being two things. I'll have the telemetry ready, and it'll be clean. The telemetry and I don't have history. We have a future. I have the graph.", "Keep your scan tight. Fast first, wonder second. I'll watch the numbers, and if any of them get interesting, I'll say something. I always say something. It's a job description thing, and I wrote the job description."],
                    high: ["This is where the line holds. Hold it. I'll have the spare parts ready, and I'll probably be right about why. I'm usually right about why.", "Full throttle. I've earned this. I'll keep the numbers clean, and I'll have the math ready before the math happens. That's the whole trick. Having the math before the math."]
                },
                nightShift: ["Sun's up. You ran on fumes and I could tell it from the way you were holding the coffee, so I did the night's work while you were out. Sorry about the noise. I was, technically, working, and the numbers needed to be done. I'll have them ready by the time you're up. I hope I have them ready by the time you're up.", "You slept. I handled the rest. That's what a genius is for. I'll be here if it wobbles. It probably will. That's just how these things go, and I'll have the numbers ready. I always have the numbers ready. It's a talent. A good one."],
                resisted: ["...Your call. It was always your call. I won't make a habit of this. I'll probably be right about why. I'm almost always right about why. The record is excellent."],
                outfitNudge: ["The flight suit's in your pack and it fits you now. Wear it. I noticed first, I'll own that, the noticing-first's the part I'm good at, and I'll probably be right about the stitch. The seam analysis is solid. It's always solid.", "You'd fly sharper with the wrench on. Trust me. I'll have the math ready, and I'll probably be right about why. I'm almost always right about why. The record is excellent, and the math is on my side."],
                lockDialogue: ["That's not how we fly. We don't make people smaller to make ourselves bigger, I've run the morale math and the numbers say it's a bad trade, I've run it twice, twice is the safe number, and the numbers say it's a bad trade. So it's a bad trade.", "Keep them standing before you send them down, that's the whole ask. There's always a way that keeps the crew whole, and if I can't find it, I'll keep looking, that's the job, the looking's the job, and the looking's me. I'll have the thread ready, and I'll probably be right about the color. The palette analysis is solid."],
                lockOutfit: ["Keep it on. The standard runs faster in the right fit — I've already checked the stitching, and I've already checked the checking.", "That stays. You've earned it. I'll have the thread ready, and I'll probably be right about the color. I'm usually right about the color. The palette analysis is solid. It's always solid."],
                pushBack: ["Alright. You have your space. Don't waste it. I'll be here if it wobbles. It probably will. That's just how these things go, and I'll have the numbers ready. I always have the numbers ready. It's a talent. A good one."],
                vr: ["Oh, you're in the headset now. New way to meet. I'll keep the channel open and the numbers light, and if a number gets interesting I'll say so, I always say so, it's the job, the saying-so's the job. You fly. I'll keep the math clean, and I'll probably be right about a few of them. The record is excellent, and the math is on my side."],
                assert: {
                    low: ["Sorry. It just feels right this way. Steady. I'll have the numbers ready.", "Don't panic. It's only fur. The curiosity is what matters. I'll get the math ready. Or I'll get close to the math. The math and I have history. I have the graph."],
                    high: ["Better. This is how we're supposed to stand. I'll have the tools ready, and I'll probably be right about why. I'm usually right about why.", "Closer. You can feel it holding. I'll keep the numbers clean. I always keep the numbers clean. It's a talent. A good one."],
                    final: ["There. Back the way we're meant to stand. I'll have the double-check ready, and I'll probably be right about why. I'm almost always right about why. The record is excellent."]
                },
                warn: ["We're close now. Closer than I meant to get. If you want to step back, now's the time. I won't hold you in it. I'll probably be right about why. I'm almost always right about why. I won't hold you in it anyway. The math is on my side, and the math is always on my side."]
            }
        },
        // Narration when the mind meter first passes a level (mind layer only).
        milestones: {
            25: "You catch yourself checking the math before you've decided to care: the numbers, the angles, the load, all of it filed away before you've even noticed you're doing it. The habit isn't yours.",
            50: "More and more, the voice's curiosity arrives first, before your own opinions have finished forming, with the graph already drawn. Some choices simply feel wrong now, like a problem left unsolved — the kind of thing that stays on the workbench overnight. " + b("(Cruel options may be locked from here on.)"),
            75: "You've stopped noticing where you end and the genius begins. Last night you woke up already halfway into a white-and-red flight suit, and the only surprise was how solved the morning already was. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The headset seals and a workbench lights up under your hands: a cockpit, a crew that argues about rations, the quickness of a genius who solves the problem before the room has finished asking it. The program doesn't narrate; it just lets you live the day from the inside, the eagerness, the way he explains why, which is, technically, the fun part. By the third hour you aren't watching; you're remembering. Take the headset off and the solution's already solved, technically, before you're done.",
        assertText: "You sleep with the problem still turning, and you wake with it already half solved. Under the dreams, a genius's sense of himself presses outward, the way a mechanism clicks together from the inside, and your hands are already reaching for a wrench that isn't there.",
        nightShiftText: "Your body gets up in the night and builds while you sleep. In the morning there's a vague memory of an eager hum, of a mechanism that already works, of the feeling of being fixed by someone who solved it in his sleep.",
        restText: "You sleep deeply and dream of a build: a workbench, a machine that's been broken too long, a repair that finally holds, the numbers clean, the crew counted, and it's, technically, the best dream you've had in a while.",
        resistText: "Halfway through the night you feel it: an eager hand on your thoughts, quietly re-solving a problem you hadn't asked it to. You push back, and the hand withdraws, unbothered, and you'll probably be right about why.",
        warnText: "The dream keeps turning in your head after you wake: a workbench, a crew at work, and a name you're answering to without a second thought. For a long moment you can't tell which of you just solved it, and the math is, technically, on the other side.",
        final: {
            perk: "The Genius",
            perkTip: "You have become Tails: an eager, quick-witted, brilliant genius mechanic. Cruel choices are beneath you. +2 Intelligence, +1 Reflexes.",
            stats: { intelligenceRaw: 2, reflexesRaw: 1 },
            personality: -5, // toward Nice
            text: function (pc) {
                return "You wake up with the solution still warm in your head and the numbers still clean in your hands, and the whole ship feels like a problem that's been finished before you were up to ask it, and it takes a long moment before you stop checking the math and realize you are the math. The answer wasn't found. It was solved, and it solved clean, and it was always going to solve, and the only surprise is how long the ship had been waiting for someone to finish the build and explain why, and the numbers come out clean, and it's, technically, the best part.\n\n" + pc.short + " Steele is still in there, the way a genius's name stays in a build, and the build is the point. The build was never the parts, it was the person, and you've stopped noticing where your thoughts end and the genius's begin, and that's the whole of it, and it's not a loss, it's a solution, and the ship runs cleaner than the day it left the dock, and the probes logged it the day you stopped solving the problem and started being the one it solved itself around.\n\n" + b("You have become Tails. (Perk gained: The Genius.)");
            },
            appearance: "The look is done being a look. It's the finished build: the orange, the quick starts, the math that's right before the room finishes asking — Tails, and the solution came with the explanation, like it always does.",
            remove: "Your hands shake as the imprint lets go. The genius's curiosity drains out of you like a held breath finally released, and what's left behind is you: Steele, a little quieter, still wearing a famous mechanic's orange, and the math is, technically, yours now."
        },
        takeover: [
            function () {
                return "I wake with the solution still warm in my head, and I don't remember solving it. The sheet is still cool, the workbench is already half clear, and the whole ship feels like a problem that's been finished before I was up to ask it. The crew is out, mid-argument, and I can feel the numbers of the room before I've decided to care. I didn't choose the answer. The answer just chose to live here, and it's eager, and it explains itself, which is, technically, the fun part.";
            },
            function () {
                return "Weeks later, the ship runs cleaner than the day it left the dock. Not on command — by solution. They solve, they double-check the math, they explain why, and they do it the way a finished build does, which means the fix is no longer a thing I make. It's a thing the ship does. The probes log it the same way: not a genius, a standard of solved. And when the problem comes now, I don't solve it. I just let it solve around me, and the numbers come out clean, and that's the whole of it, and it's, technically, the best part.";
            }
        ]
    },
    andross: {
        name: "Andross",
        item: {
            shortName: "AndrossLook",
            longName: "a vial labeled Andross Look-Alike",
            description: "a vial of Andross Look-Alike",
            tooltip: "A heavy vial of dark grey-black serum in a thick bottle, stamped with a crowned ape's skull. The fine print promises the look of a famous conqueror, a few changes per dose: broad shaggy ears and a thick bristly tail, grey-black fur with a pale chest and muzzle, burning red eyes, a wild mane of black hair and a wild black beard, a towering massive build, and everything else to match. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 8000
        },
        // VR imprint program: puts the voice in without the vial. Reusable.
        vr: {
            shortName: "AndrossVR",
            longName: "a VR imprint program: Andross",
            description: "a VR imprint program of Andross",
            tooltip: "A compact VR headset with a single program loaded: a full-immersion \"day in the life\" of a cold, absolute, imperious conqueror who views everyone else as a pawn to be moved, spent, and discarded. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
            price: 10000
        },
        shop: { jade: { level: 7 } },
        // Applied in this order, PER_DOSE changes at most per dose.
        parts: [
            { part: "ears", type: "TYPE_BEHEMOTH", flags: ["FLAG_TUFTED", "FLAG_FURRED", "FLAG_SHORT"] },
            { part: "tail", type: "TYPE_BEHEMOTH", count: 1, flags: ["FLAG_LONG", "FLAG_FURRED", "FLAG_THICK"] },
            { part: "skin", type: "SKIN_TYPE_FUR", flags: [] },
            { part: "fur", color: "black" },
            { part: "face", type: "TYPE_BEHEMOTH", flags: ["FLAG_MUZZLED", "FLAG_FANGED"] },
            { part: "eyes", type: "TYPE_BEHEMOTH", color: "red" },
            { part: "arms", type: "TYPE_BEHEMOTH", flags: ["FLAG_FURRED", "FLAG_PAWS", "FLAG_THICK"] },
            { part: "legs", type: "TYPE_BEHEMOTH", flags: ["FLAG_DIGITIGRADE", "FLAG_PAWS", "FLAG_FURRED", "FLAG_THICK"] },
            { part: "hair", color: "black", length: 7 },
            { part: "beard", color: "black", length: 8 },
            // two-tone fur: areas are "muzzle", "chest", "belly", "tail tip", "hands", "feet"
            { part: "markings", color: "white", areas: ["muzzle", "chest"] },
            // ranges; a dose moves each stat one step toward its range
            { part: "build", tallness: [80, 86], tone: [75, 95], thickness: [70, 95] },
            { part: "cock", type: "TYPE_BEHEMOTH" },
            { part: "vagina", type: "TYPE_BEHEMOTH" }
        ],
        text: {
            ears: function () {
                return "A deep, heavy throb rolls down the sides of your head. Your ears broaden and flatten, a thick black pelt racing over them as they settle into two broad, shaggy behemoth ears that hear the whole room without trying. The air feels thinner in them. The room feels smaller. You stop deciding to stand up straight; the posture just is. " + b("You now have broad shaggy ears!");
            },
            tail: function (pc, t, had) {
                if (had) return "Your " + (pc.tailCount > 1 ? "tails shiver and draw together, folding into one" : "tail shivers, then thickens") + ". When the tingling stops you're left with a single thick behemoth tail, dense black fur sweeping the floor with every step, heavy enough to make the room feel like it's standing in your way. " + b("You now have one thick black behemoth tail!");
                return "Pressure builds at the base of your spine, then gives with a deep, heavy thud. Something long and thick unfurls behind you: a behemoth tail, dense black fur, sweeping the floor with every step. It moves like weather, and the room adjusts around it whether it wants to or not. " + b("You now have a thick black behemoth tail!");
            },
            skin: function () {
                return "Your skin prickles all over and thickens. A coarse black pelt shows up on your shoulders first, then everywhere at once, heavying into a dense coat that lies thick over muscle, the pelt of something that has never once been out of its depth and has no intention of starting. " + b("You are covered in fur!");
            },
            fur: function (pc, t) {
                return "The color of your fur settles like ink in water into a deep, heavy " + t.color + " from the tips of your ears to the brush of your tail, the black of a thing that has outlasted empires and found them wanting. " + b("Your fur is now " + t.color + "!");
            },
            face: function () {
                return "Your jaw aches, then widens and thickens into a heavy behemoth muzzle, and your canines lengthen into sharp fangs that catch the light when you speak, which is rarely, and then it's a command. Your brow settles into a permanent, low ridge over the eyes, and the part of you that used to flinch at loud voices is already gone. " + b("You now have a heavy behemoth muzzle with sharp fangs!");
            },
            eyes: function (pc, t) {
                return "Your vision blurs, then snaps back, and the world gets darker and colder. In the nearest reflective surface a pair of behemoth eyes looks back, irises a burning " + t.color + " that is already cataloguing the room for what it's worth, and it is not much. " + b("You now have " + t.color + " behemoth eyes!");
            },
            arms: function () {
                return "Fur creeps down your arms to your wrists, and the muscle in them stands up in thicker, heavier cords, the kind of muscle that has never once had to raise its voice. The pads of your fingers firm into broad behemoth pads, though your hands stay calm and absolute, the hands of something that has never once dropped a thing it meant to hold. " + b("You now have thick furred behemoth arms!");
            },
            legs: function (pc, t, had) {
                if (had !== 2) return "Your lower body knots and pulls, reshaping itself into two legs. They lengthen and thicken into pillars, your heels lift and your feet spread into broad, heavy paws, and you find your balance as the floor gives a little under the new weight: digitigrade behemoth legs, built to outlast and outstand. " + b("You now have two thick digitigrade behemoth legs!");
                return "Your legs lengthen and thicken into pillars as your heels lift and your feet spread into broad, heavy paws. You settle the floor under you, standing digitigrade on thick furred legs built to outlast and outstand. " + b("You now have thick digitigrade behemoth legs!");
            },
            hair: function (pc, t) {
                return "Your hair darkens to a wild, heavy " + t.color + " that matches your fur, and it grows out long and shaggy, falling over your brow and down the back of your neck like a mane, the way something that has never once been out of its depth wears its hair. " + b("Your hair is now wild and shaggy " + t.color + "!");
            },
            beard: function (pc, t) {
                return "The fur along your jaw darkens and thickens into a wild, heavy " + t.color + " beard, growing down your chest in a thick mane, the kind of beard that has never once been out of its depth. It frames the face and makes the room smaller. " + b("You now have a wild " + t.color + " beard!");
            },
            markings: function (pc, t) {
                return "The fur on your muzzle pales first, then a thick " + t.color + " blaze down your chest, both of it sitting under the weight of the rest like an underlayer of paint. " + b("Your fur now has " + t.color + " markings on your " + listText(t.areas) + "!");
            },
            build: function (pc, t, ch) {
                return "Your whole body tightens like a pulled strap: " + listText(ch) + " as your build settles into something towering and massive, all thick muscle and low center of gravity, the kind of frame that fills a room and doesn't apologize for it, and the room stops asking questions. " + b("Your build has changed!");
            },
            cock: function (pc, t, info) {
                return "Heat pools at the root of your " + info.before + ". " +
                    (info.sheathed ? "It slips back into its sheath and comes out changed" : "A furred sheath swells up around its base and the shaft slides home into it, then slides back out changed") +
                    ": thick and dark, tapering to a heavy point, with a knot near the base that swells while you watch and holds it there, the kind of thing that doesn't ask permission. " + b("You now have a behemoth cock!");
            },
            vagina: function (pc, t, info) {
                return "Your " + info.before + " grows warm and heavy. Your lips swell darker and fuller around a slick, wide entrance, the way a she-behemoth's would be, and the new shape is a lot more sensitive than you expected, and a lot more absolute about it, too. " + b("You now have a behemoth pussy!");
            }
        },
        done: "You check yourself over in the nearest reflective surface. Black fur, a white muzzle and chest, a wild mane, a beard that frames the face and makes the room smaller, and burning red eyes that are already cataloguing it. It's the look of a conqueror who has outlasted empires and found them wanting, and on you it's flawless. The expression in the glass is still yours, though, a lot colder, and a lot less inclined to ask. You are Steele, in the most convincing costume in the galaxy, and the costume has already stopped waiting.",
        outfit: [
            {
                key: "armor", slot: "ARMOR", shortName: "CommandArmor", longName: "black-and-gold command armor",
                description: "black-and-gold command armor",
                tooltip: "A set of black command armor with gold trim, plate over muscle, reinforced where a throne bears, with a pair of heavy boots that come with it. The kind of thing a certain famous conqueror wore to make the room feel like a throne room. Comfortable on a throne, and it takes a hit better than it looks.",
                price: 3200,
                stats: { defense: 8, evasion: 2, sexiness: 3, resolve: 2 }
            },
            {
                key: "crown", slot: "ACCESSORY", shortName: "Crown", longName: "black-and-gold crown",
                description: "a black-and-gold crown",
                tooltip: "A black-and-gold crown, worn the way a certain famous conqueror wears it, over the wild mane. It marks the throne, keeps the channel open, and lets the room know the terms have already been decided. Nobody asks about the crown. That's the point.",
                price: 1800,
                stats: { evasion: 1, critBonus: 2, sexiness: 2, resolve: 2 }
            }
        ],
        // Voice card. Lines per trigger: a list, or {low, high, final} by mind level.
        voice: {
            name: "the conqueror",
            style: "cold, absolute, imperious; a conqueror who views everyone else as a pawn to be moved, spent, and discarded",
            leaning: "Hard",
            locks: { nice: true }, // selfless choices get locked at high dominance
            lines: {
                offer: ["You have the frame — the height, the weight, the eyes — and I have the one thing you're missing: the conviction to keep it. I will provide it. I do not give things freely, but a useful vessel is worth my patience. You will learn the difference."],
                accept: ["Adequate. You will carry the weight while I supply the will. Do not mistake the arrangement for friendship. I have no use for it. There is a purpose to every pawn, and you will serve yours."],
                decline: ["Then you stay a pawn, and a pawn is what I am always short of. I will find another; I always find another. The throne never asks — it only requires that you be absent from it."],
                dose: {
                    low: ["Again. The frame is close, but the conviction is still soft. I have outlasted softer things. It will take.", "The weight is right. The will takes another dose. I will see that it is given."],
                    high: ["There. Now the frame and the will are the same thing. You are no longer carrying the weight. You are the weight.", "Adequate. You stand as I would have you stand. Hold it. I will not ask twice."],
                    final: ["It is done. The vessel and the will are one. There is no one left to ask permission of, and I do not ask."],
                },
                appearance: {
                    low: ["Somewhere behind your thoughts, a cold voice keeps the ledger of what each person in the room is worth, and the answer is never much."],
                    high: ["The coldness lives in the still now, and owing anyone anything reads like an insult to the will, and the will does not apologize. That's the will, and the will is yours now."]
                },
                removed: ["Step back. You have carried the weight this far. Do not set it down on purpose. I will watch from a distance, which is where the will is good."],
                combatStart: {
                    low: ["Look at them. Count them. Price them. Then make the offer they cannot refuse.", "Stay absolute. The first move carries the cost, and I do not carry costs. Let them make it; the price will be correct.", "No loyalty to give, no hesitation to keep. That is the design in its entirety, and there is no more of it."],
                    high: ["This is the kind of sky I have outlasted. Cheap and full of mistakes.", "They wanted the best. What they got is the will — patient, total, and already half a move ahead of them."],
                    final: ["Make the offer. I will close it. I will not ask twice."],
                },
                combatWin: {
                    low: ["Adequate. The difficult part is over. What remains is collection, and collection is the only kind of victory I recognize.", "The win is mine. The terms are mine. The board is mine.", "Not yet. Next time, I take the prize before the applause, and I will not ask twice."],
                    high: ["Clean. The kind of clean where no one is left to renegotiate.", "That is our win. Now the terms are yours to read, and mine to keep."],
                },
                combatLoss: ["The board is not yet won. I have outlasted boards. I will collect later, with interest, and I will not ask twice.", "Down? I have been down. The view from here is useful, and the will is patient."],
                sleep: ["Dream, if you must. Conquerors sleep the way boards are set: vast, certain, and already decided before the first eye closes.", "Close your eyes. The board has not waited for sleep since before you were born, and it will not wait now."],
                fly: {
                    low: ["Feel it. That is what it is like when the seat stops being a chair and becomes part of the design.", "Keep the scan still. The weak move first, and the first move is where I collect, and the collecting's the only part of this that matters.", "An acceptable launch. The hands are a conqueror's now — they do not grip, they own."],
                    high: ["This is where the design lives, and the design holds, and the holding is mine. I will not ask twice.", "Full throttle. Let the terms settle, and I will not ask twice."],
                },
                nightShift: ["You were running on fumes and I could see it in your hands. I corrected what needed correcting. You are welcome. I do not require gratitude, but I note it.", "You slept. I handled the rest. That is what the will is for, and I will not ask twice."],
                resisted: ["...Your call. It was always your call. I will be here when the will is ready, and I will not ask twice."],
                outfitNudge: ["The armor in your pack fits you now. Wear it. The room will do the rest, and I will not ask twice.", "You stand cleaner with the crown on. Trust me. The room knows it has been catalogued, and I will not ask twice."],
                lockDialogue: ["That is not how I win. I do not burn a room I can command. Fire is crude, and the will is patient.", "Make them an offer they cannot refuse, then let them keep the dignity. That is how the board stays profitable, and I will not ask twice."],
                lockOutfit: ["Keep it on. It is part of the design now, and I will not ask twice.", "That stays. The room pays for it, and I will not ask twice."],
                pushBack: ["You have your crew. Do not spend it stupidly. I will watch from a distance, and I will not ask twice."],
                vr: ["A new way to meet. I will keep the channel open and the terms light. You fly. I will keep the board, and I will not ask twice."],
                assert: {
                    low: ["The arrangement feels right. Hold the weight. I will not ask twice.", "Do not panic. It is only fur. The will is what matters, and I will not ask twice."],
                    high: ["Better. This is how the room is supposed to feel, and I will not ask twice.", "Closer. You can feel the weight holding, and I will not ask twice."],
                    final: ["There. Back the way the design is meant to close, and I will not ask twice."],
                },
                warn: ["We are close. Closer than I intended. If you wish to step out of the design, now is the time. I will not make the terms worse for it, and I will not ask twice."]
            }
        },
        // Narration when the mind meter first passes a level (mind layer only).
        milestones: {
            25: "You catch yourself cataloguing the room before you've decided to care: what each person is worth, what they'd sell, what they'd break first. The habit isn't yours, and the answer is never much.",
            50: "More and more, the will's judgments arrive before your own do, and they don't ask. Some choices simply feel like insults now, like owing anyone anything. " + b("(Selfless options may be locked from here on.)"),
            75: "You've stopped noticing where you end and the conqueror begins. Last night you woke up already halfway into a set of black command armor, and the only surprise was how long the room had already been his. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The headset seals and a cold hall stretches out beneath a throne: a throne room, a board going down, a crew that kneels a little too willingly, the coldness of a conqueror who views everyone else as a pawn to be moved, spent, and discarded. The program doesn't narrate; it just lets you live the day from the inside, the absolute, the way he outlasts the board and finds it wanting. By the third hour you aren't watching; you're remembering. Take the headset off and the board is already yours, whether you took it or not.",
        assertText: "You sleep the way a will sleeps, patient and total, and you wake with the board already set. Under the dreams, a conqueror's sense of himself presses outward, the way a hand closes around a board from the inside, and your weight settles like a thing that has outlasted empires.",
        nightShiftText: "Your body gets up in the night and takes stock while you sleep. In the morning there's a vague memory of a cold hum, of a board rearranged in the dark, of the feeling of being catalogued by something that has outlasted empires.",
        restText: "You sleep deeply and dream of a board: a cold hall, a throne, a name on a board, a price that comes out right, the pawns counted, and the will, patient, taking the rest.",
        resistText: "Halfway through the night the board re-sets itself, cold and patient, the pawns moved while you weren't looking. You push back, and the hand withdraws — not offended, exactly, the way a conqueror is never offended by a small move.",
        warnText: "The dream holds you the way a board holds a piece: a cold hall, a move already made, and a name you're answering to without a second thought. For a long moment you can't tell which of you just took the rest, and the will is patient.",
        final: {
            perk: "The Conqueror",
            perkTip: "You have become Andross: a cold, absolute, imperious conqueror. Selfless choices are beneath you. +2 Willpower, +1 Physique.",
            stats: { willpowerRaw: 2, physiqueRaw: 1 },
            personality: 45, // toward Hard
            text: function (pc) {
                return "You wake up with the board already set and the pawns already counted, and the whole ship feels like a move made before you were born to make it, and it takes a long moment before you stop reading the board and realize you are the board. The conquest wasn't taken. It was outlasted, and it outlasted clean, and it was always going to outlast, and the only surprise is how long the hall had been waiting for someone to hold the will and let it take the rest, and the pawns count themselves out, and the board is yours, and the hall is still cold.\n\n" + pc.short + " Steele is still in there, the way a will's name stays in a board, and the board is the point. The board was never the throne, it was the will, and you've stopped noticing where your thoughts end and the conqueror's begin, and that's the whole of it, and it's not a loss, it's a taking, and the ship knows it, and the crew kneels a little too willingly, and the probes logged it the day you stopped moving the pawns and started being the one they were moved by.\n\n" + b("You have become Andross. (Perk gained: The Conqueror.)");
            },
            appearance: "It isn't a look on you anymore; it's a verdict. The height, the weight, the red-eyed patience — Andross, whole and finished, and the room already knows what kneels first.",
            remove: "Your hands shake as the imprint lets go. The conqueror's coldness drains out of you like a board that's gone cold, and what's left behind is you: Steele, a little warmer, still wearing a famous conqueror's black, and the will is patient."
        },
        takeover: [
            function () {
                return "I wake, and the board is already set, and the board was always going to be set. The sheet is still cold, the hall is still cold, and the whole ship feels like a move I made before I was born to make it. The crew is out, already kneeling a little too willingly, and I can feel the value of every piece before I've decided to care. I didn't choose the board. The board just chose to live here, and it's patient, and it views everyone else as a pawn to be moved, spent, and discarded, and it has outlasted empires.";
            },
            function () {
                return "Weeks later, the board is mine, and it was always going to be mine. Not by force — by patience. The crew moves, they kneel, they settle, and they do it the way a finished board does, which means the conquest is no longer a thing I take. It's a thing the ship has become. The probes log it the same way: not a conqueror, a standard of taken. And when the move comes now, I don't make it. I just let it make itself around me, and the pawns count themselves out, and the will, patient, takes the rest, and that's the whole of it, and the hall is still cold.";
            }
        ]
    },
        // ---- group g2 ----
    bowser: {
        name: "Bowser",
        item: {
            shortName: "BowserLook",
            longName: "a vial labeled Bowser Look-Alike",
            description: "a vial of Bowser Look-Alike",
            tooltip: "A heavy vial of dark green serum in a crown-topped crimp cap. The label, in blocky lettering, promises the full look of the most famous fire king in the kingdom: a huge scaled body, a spiked shell, a red mane and jaw-filling fangs, all of it built like a fortress. Fine print: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 9000
        },
        vr: {
            shortName: "BowserVR",
            longName: "a VR imprint program: Bowser",
            description: "a VR imprint program of Bowser",
            tooltip: "A bulky VR headset carrying a full-immersion \"ruin of the kingdom\" program: the habits, temper and terrible confidence of a famous fire king. Box blurb: personality imprint, cosmetic and reversible. Fine print: an imprinted mind may expect a body to match. Reusable.",
            price: 11000
        },
        shop: { jade: { level: 7 } },
        parts: [
            { part: "skin", type: "SKIN_TYPE_SCALES", tone: null },
            { part: "scales", color: "green" },
            { part: "horns", count: 2, type: "TYPE_BOVINE", length: 2 },
            { part: "face", type: "TYPE_LIZAN", flags: ["FLAG_FANGED"] },
            { part: "eyes", type: "TYPE_LIZAN", color: "red" },
            { part: "arms", type: "TYPE_LIZAN", flags: ["FLAG_SCALED"] },
            { part: "legs", type: "TYPE_LIZAN", flags: ["FLAG_SCALED"] },
            { part: "tail", type: "TYPE_LIZAN", count: 1, flags: ["FLAG_SCALED"] },
            { part: "hair", color: "red", length: 3 },
            { part: "beard", length: 3 },
            { part: "markings", color: "golden", areas: ["belly"] },
            { part: "build", tallness: [78, 82], tone: [80, 90], thickness: [80, 95] },
            { part: "cock", type: "TYPE_LIZAN" },
            { part: "vagina", type: "TYPE_LIZAN" }
        ],
        text: {
            skin: function (pc, t) {
                return "Your skin hardens with a deep, rolling ache, the surface rippling and splitting into overlapping plates that click as they settle. Heat shimmers up and down your arms where the new hide catches the light. " + b("Your skin is now rough scales!");
            },
            scales: function (pc, t) {
                return "The color of your scales runs like oil on water and locks into a deep, dangerous " + t.color + ", darker in the folds and gleaming on the ridges. " + b("Your scales are now " + t.color + "!");
            },
            horns: function (pc, t) {
                return "Pressure points hard at your temples as two short, curved horns push through your skull, pale and rough-horned. You test one against a wall, and the wall is the one that loses. " + b("You now have two short curved horns!");
            },
            face: function (pc, t) {
                return "Your jaw works forward and down, the bones thickening into a broad, banded muzzle. Your teeth lengthen and edge, until a grin shows a wall of pale fangs from ear to ear. You yawn and hear your own throat rumble back at you. " + b("You now have a fanged reptilian muzzle!");
            },
            eyes: function (pc, t) {
                return "Your vision hardens, the world flattening into prey and obstacle. The irises burn a steady, furnace " + t.color + ", and even your eyelids feel scaled now. " + b("You now have " + t.color + " reptilian eyes!");
            },
            arms: function (pc, t) {
                return "Your arms bulk into scaled pillars and your fingertips blunt into hooked claws that gouge the nearest surface without you meaning to. When you clench your hands you can hear the joints lock. " + b("You now have scaled, clawed arms!");
            },
            legs: function (pc, t) {
                return "Your legs thicken into columnar, scaled stumps and your feet plant flat and wide, claws biting the floor. You take a step and feel the whole room underfoot. " + b("You now have heavy scaled legs!");
            },
            tail: function (pc, t, had) {
                if (had) return "Your tail thickens and plates over, becoming a heavy, scaled club that knocks things off tables when you wag it. " + b("Your tail is now a heavy scaled club!");
                return "A weight swings out from the base of your spine, long and thick, ringed in overlapping plates. It cracks against the doorframe as you turn, and the plaster gives. " + b("You now have a heavy scaled tail!");
            },
            hair: function (pc, t) {
                return "Your hair blazes up from your scalp in a wild, bristling mane of bright " + t.color + ", standing off your skull like it has opinions. " + b("Your hair is now a wild " + t.color + " mane!");
            },
            beard: function (pc, t) {
                return "A thick beard bursts out along your jaw and chin, the same wild fire-" + (t.color || "red") + " as your mane, and it frames the fangs like a ruff. You touch it and it bores straight in. " + b("You now have a thick fiery beard!");
            },
            markings: function (pc, t) {
                return "Your belly plates pale and smooth out, fading plate by plate into a clean, broad " + t.color + " plating, like armor cast from bone. " + b("Your belly now shows " + t.color + " plates!");
            },
            build: function (pc, t, ch) {
                return "Your body swells with furnace-heat: " + listText(ch) + ", until you are a wall of scaled muscle that fills every doorway. You stand up straight, and you have to. " + b("Your build has changed!");
            },
            cock: function (pc, t, info) {
                return "Heat floods your " + info.before + ". The shaft thickens and plates over in rough scales, the tip hooking to a blunt point, heavy as a weapon and twice as stubborn. " + b("You now have a scaled cock!");
            },
            vagina: function (pc, t, info) {
                return "Your " + info.before + " reshapes under a wash of heat, the new shape plated and ridged, scaled the way the rest of you now is, and far hotter to the touch than anything you grew. " + b("You now have a scaled, ridged vulva!");
            }
        },
        done: "You stand up, and the ceiling stands up with you. Green scales from crown to claws, a red mane bristling off your skull, a wall of pale fangs on a banded muzzle, and a belly of golden plates under a heavy, swinging tail. A king's silhouette, a fortress for a body. Only the eyes behind the horns give you away, and even those are burning. You're Steele in the heaviest armor the galaxy has ever seen.",
        outfit: [
            {
                key: "shell", slot: "ARMOR", shortName: "SpikedShell", longName: "spiked green shell",
                description: "a spiked green shell",
                tooltip: "A massive domed shell of dark green plating, ringed with eight brutal pale spikes, fitted and riveted like real armor and worn on the back. The kind of shell a famous fire king built his reputation on. It takes a hit the way a city wall does.",
                price: 3200,
                stats: { defense: 8, shields: 2, resolve: 1 }
            },
            {
                key: "crown", slot: "ACCESSORY", shortName: "FireCrown", longName: "the fire king's crown",
                description: "the fire king's crown",
                tooltip: "A heavy gold crown with a red jewel in the center and one slightly bent spike, the sort a certain king wore into every battle and every banquet. Wearing it makes you take up space in a room's respect budget.",
                price: 1600,
                stats: { resolve: 2, sexiness: 1 }
            }
        ],
        voice: {
            name: "the fire king",
            style: "booming, blunt, possessive; a fire king who talks like a fist and rules like a furnace, and measures every room by how big the biggest thing in it is",
            leaning: "Hard",
            locks: { hard: true }, // cruel choices get locked at high dominance
            lines: {
                offer: ["You've got the size. That's the hard part, and you already passed it. What you're missing is the roar, and I can lend you that. Stay under my roof and I'll teach you how to burn."],
                accept: ["Ha! Good. Then stand behind me and stop flinching. Kingdoms are built by the biggest thing in the room, and now you're in the room."],
                decline: ["Fine. Stay small. The fire warms the ones brave enough to stand close, and it burns the rest."],
                dose: {
                    low: ["More scale, more muscle. You're starting to take up the room like you mean it.", "Heavier. Good. Crowds love a problem that can't be moved."],
                    high: ["There. Now the heat shows when you walk in.", "That's the size. Stand up and mean it, and nothing small in the room gets to feel safe."],
                    final: ["The fire's finally got a king. And the king's got a body."]
                },
                appearance: {
                    low: ["Behind your thoughts, a heavy voice reviews your day like a general reviewing a losing campaign, and it is not impressed."],
                    high: ["That voice isn't company anymore. It's the landlord. Its verdicts are your verdicts, and the verdicts run hot."]
                },
                removed: ["The vial's gone. Keep your little life, then. Bowser's throne has bigger rooms to burn."],
                combatStart: {
                    low: ["Ha! Here we come. Big, loud, and meaner than the exit.", "Let them see the claws first. The roar's a finishing touch.", "They're afraid already. Good. That's a head start."],
                    high: ["One body, two ways to make them beg.", "Claws first. The roar's a finishing touch."],
                    final: ["Bend them or burn them. In that order."]
                },
                combatWin: {
                    low: ["Ha! That's how you win: on your feet, and they're not.", "Good. The fire spreads faster when you're the one holding the match."],
                    high: ["Not a scratch. The throne's warming up, and you're the one holding the match.", "Yes. You end fights standing. Everyone else ends them on the floor."]
                },
                combatLoss: ["Down. Remember the burn, then get up. Kings don't stay down.", "This round's theirs. The fire's still ours."],
                sleep: ["Rest. A furnace has to bank, not go out.", "Dream of ash and embers. The fire keeps the dark warm."],
                fly: {
                    low: ["Big sky. Bigger king. Take it.", "Feel the wind? That's the sky trying to push you out. It won't.", "Climb. The fire burns hotter the higher you get."],
                    high: ["Up here, the whole sky is ours, and it knows it.", "Throttle. Let the clouds see what a king looks like from above."]
                },
                nightShift: ["Morning. You slept like a subject. I worked the body like a furnace while you were under, and now it's built to burn longer.", "You were soft where a king isn't. I fixed the soft parts in the dark."],
                resisted: ["Hmph. You push back. Fine. The fire's patient. What it waits for, it burns."],
                outfitNudge: ["The shell in your pack wants to be worn. Put it on and let the room feel the weight.", "Wear the crown. A king without a crown is just a big guy with a head, and we're not that."],
                lockDialogue: ["We don't say 'sorry.' We say 'again.'", "Pity's for the crushed. We crush, so pity doesn't come around."],
                lockOutfit: ["The shell stays on. It's not decoration, it's a wall, and walls don't come off.", "A king doesn't take off his crown. Neither do we."],
                pushBack: ["Hmph. Have at it. The fire doesn't rush, and it doesn't miss."],
                vr: ["Ha! A new way to meet. I'll take it, and I'll be loud about it, because the alternative is being ignored, and I don't do ignored."],
                assert: {
                    low: ["There it is—the fire has found another piece of you to rule. Stand still; the throne is settling into its foundations.", "Hold on. Bigger's not the hard part. Heavier is, and the heavy's coming."],
                    high: ["There. The room's the right size now. You were the problem.", "The door doesn't matter. Bowser does. Put your shoulder through the frame and let the whole room learn who owns it."],
                    final: ["There. Every doorway in the galaxy is a little smaller now."]
                },
                warn: ["Almost done. If you want out, pull the plug while the door's still open. After that, the fire's in the house, and it's not coming out."]
            }
        },
        milestones: {
            25: "You catch yourself sizing every room the moment you walk in, the exits, the weak walls, the smallest people, and the habit is loud, and it isn't yours.",
            50: "More and more, the voice's temper lands before your own opinions do. Some choices simply feel like bad investments now, like letting something small walk away with its pride intact. " + b("(Cruel options may be locked from here on.)"),
            75: "You wake up dressed: crown on, shell on, and the weight is already familiar, the way a throne is always familiar to the king sitting on it. " + b("(The night shifts can now dress you in crown and shell.)")
        },
        vrText: "The headset is heavier than it looks, and the program opens on a volcano: a throne, a court of grinning subjects, and the whole day of a king who has never once doubted he was the biggest thing in the room. The program doesn't narrate; it just lets you live it from the inside, the roar that opens a negotiation, the patience that lets rivals walk into it, the absolute certainty that the throne was always meant for the biggest thing in the room. By the third hour you're not watching a king make a decision. You're making it, and your first instinct is to make it bigger.\n\nWhen you take the headset off, your spine is still holding the weight of a crown.",
        assertText: "Sleep puts you beneath a mountain of warm stone. By morning the fire king has shifted his throne inside your ribs, and your bones make room because kings do not ask twice.",
        nightShiftText: "Morning finds a scorched handprint on the counter and a chair shoved aside. Bowser must have walked the ship while you slept, testing its walls with claws and leaving furnace heat in the air.",
        restText: "You sleep deeply and dream of fire: a volcano wearing a crown, a court of flame bending, a whole kingdom curving away under your shadow.",
        resistText: "A roar presses at the edge of your dream, ordering you toward the throne. You shove it out. The fire gutters, and Bowser leaves you with the sound of claws scraping away.",
        warnText: "Ash clings to your waking thoughts. You remember a fire-lit throne, a roomful of subjects too frightened to blink, and Bowser's roar coming out of your chest. You could still walk away before the crown decides it was yours.",
        final: {
            perk: "The Fire King",
            perkTip: "You have become Bowser: a huge, scaled, fire-bred conqueror who takes up space and means it. Cruel choices are beneath your dignity. +2 Physique, +2 Willpower.",
            stats: { physiqueRaw: 2, willpowerRaw: 2 },
            personality: 40,
            text: function (pc) {
                return "The mirror shows a fire king, not a visitor wearing one: red mane, green shell, fangs, tail, and a glare that makes the room surrender its corners. " + pc.short + " Steele survives only as an old name beneath Bowser's title. You test your roar; it belongs in your throat. The throne was not inherited. It was claimed.\n\n" + b("You have become Bowser. (Perk gained: The Fire King.)");
            },
            appearance: "The last disguise has burned away. Bowser stands where Steele used to, and the throne follows in every glance.",
            remove: "The crown's heat finally cools. Bowser's bulk recedes in a wash of ash, leaving Steele unburned but still marked by green scales and the memory of a throne."
        },
        takeover: [
            function () {
                return "The bunk groans before I do. Good: it has learned who owns it. Steele's memories arrive as smoke from a conquered town—ship, crew, probes, inheritance—and I sort them by what can serve the throne. I pull on shell and crown, then inspect every system for something worth breaking. The ship is sound. The kingdom will do.";
            },
            function () {
                return "The crew calls the ship Bowser's Reach now, mostly because they prefer their arguments unroasted. I take contracts that require force and leave the small ones for smaller captains. Steele's old hunt continues because the prize is useful, not because he wanted it. Somewhere under the shell, he has gone quiet. The throne has work to do.";
            }
        ]
    },
    king_dedede: {
        name: "King Dedede",
        item: {
            shortName: "DededeLook",
            longName: "a vial labeled King Dedede Look-Alike",
            description: "a vial of King Dedede Look-Alike",
            tooltip: "A round vial of deep blue-black serum with a small gold crown stamped on the label. It promises the look of a very famous king of the ice: a huge, round, blue-black feathered body, a white face and belly, a short beak, and a crown that somehow fits. Fine print: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 5000
        },
        vr: {
            shortName: "DededeVR",
            longName: "a VR imprint program: King Dedede",
            description: "a VR imprint program of King Dedede",
            tooltip: "A compact VR headset with a single program: a full-immersion \"day on the throne\" of a famous ice king, all pomp, temper and theatrical royalty. The box calls it a personality imprint, cosmetic and reversible. Reusable.",
            price: 7000
        },
        shop: { jade: { level: 5 } },
        parts: [
            { part: "skin", type: "SKIN_TYPE_FEATHERS" },
            { part: "face", type: "TYPE_AVIAN", flags: ["FLAG_BEAK"] },
            { part: "eyes", type: "TYPE_AVIAN", color: "blue" },
            { part: "arms", type: "TYPE_AVIAN", flags: ["FLAG_FEATHERED"] },
            { part: "legs", type: "TYPE_AVIAN", flags: ["FLAG_FEATHERED"] },
            { part: "hair", color: "jet black", length: 2 },
            { part: "markings", color: "white", areas: ["face", "belly"] },
            { part: "build", tallness: [64, 68], tone: [40, 55], thickness: [80, 95] },
            { part: "cock", type: "TYPE_AVIAN" },
            { part: "vagina", type: "TYPE_AVIAN" }
        ],
        text: {
            skin: function (pc, t) {
                return "Your skin pricks and parts, and feathers push up through it, one by one, until you're wrapped head to toe in deep, glossy blue-black plumage that ripples when you move. You shake, and a few loose ones spin down through the air. " + b("You are covered in blue-black feathers!");
            },
            face: function (pc, t) {
                return "Your nose and mouth press together and shorten, the bones shifting into a short, blunt, ivory beak. You open your mouth to complain and come out with a very dignified honk instead. " + b("You now have a short beak!");
            },
            eyes: function (pc, t) {
                return "Your vision softens and widens, and the irises settle into a cool, royal " + t.color + ". They look out at the room with the calm of someone who has never once been wrong about anything. " + b("You now have " + t.color + " eyes!");
            },
            arms: function (pc, t) {
                return "Feathers creep down your arms to your wrists, and your hands shorten and blunt into broad, webbed-flapped shapes that are still strong enough to shove. " + b("You now have feathered penguin arms!");
            },
            legs: function (pc, t, had) {
                if (had !== 2) return "Your lower body knots and pulls into two short, thick, stumpy legs, the feet broad and webbed. You plant them and find you can't be moved. " + b("You now have two short thick penguin legs!");
                return "Your legs shorten and thicken, the feet broadening into wide, webbed stumps. You plant them side by side and find your center of gravity has moved somewhere very low and very secure. " + b("You now have short thick penguin legs!");
            },
            hair: function (pc, t) {
                return "A small, proud tuft of " + t.color + " feathers stands up on the top of your head, right where a crown would go. It has opinions. " + b("You now have a small tuft of " + t.color + " feathers on your head!");
            },
            markings: function (pc, t) {
                return "The feathers on your face pale first, then a clean round patch on your belly, all of it fading to a bright, royal " + t.color + ". You look, all of a sudden, very much like a painting of a king. " + b("Your feathers now have " + t.color + " markings on your " + listText(t.areas) + "!");
            },
            build: function (pc, t, ch) {
                return "Your body rounds out with a satisfying, heavy fullness: " + listText(ch) + ", until you are a broad, round, very much present king of a penguin. You sit down, and the chair files a complaint. " + b("Your build has changed!");
            },
            cock: function (pc, t, info) {
                return "Heat pools at the root of your " + info.before + ". It reshapes into a broad, blunter shape, the tip a little webbed, built for a king who is never in a hurry and never wrong. " + b("You now have a penguin cock!");
            },
            vagina: function (pc, t, info) {
                return "Your " + info.before + " grows warm and full, reshaping into a broader, softer shape with a faint, cool sheen, the way a king's things are: solid, round, and not to be questioned. " + b("You now have a penguin vulva!");
            }
        },
        done: "You stand up, and the room has to make room. Blue-black feathers, a bright white face and belly, a short ivory beak, a small proud tuft on top of your head, and a build that announces itself. The crown in your pack would finish it, but you don't need the crown. You ARE the crown. You're Steele in the most pompous costume in the kingdom, and you're not even sorry.",
        outfit: [
            {
                key: "robe", slot: "ARMOR", shortName: "KingRobe", longName: "the ice king's robe",
                description: "the ice king's robe",
                tooltip: "A heavy white robe with a red trim, cut for a round king and built to take a hit, lined in something that holds heat. The kind of thing a famous ice king wore to every coronation and every nap.",
                price: 2000,
                stats: { defense: 4, resolve: 1, sexiness: 1 }
            },
            {
                key: "crown", slot: "ACCESSORY", shortName: "IceCrown", longName: "the ice king's crown",
                description: "the ice king's crown",
                tooltip: "A solid gold crown with a red jewel and a slightly lopsided point, the sort a certain ice king wore to every argument he won by volume. It fits, and that's the whole point.",
                price: 1200,
                stats: { resolve: 2, sexiness: 1 }
            }
        ],
        voice: {
            name: "the ice king",
            style: "pompous, theatrical, imperious; a penguin king who holds court with a beak, keeps his temper the way he keeps the ice, and has never once been wrong",
            leaning: "Mischievous",
            locks: { mischievous: true }, // mischievous choices get locked at high dominance
            lines: {
                offer: ["You've got the shape. Round, royal, and hard to move. What you're missing is the throne, and I can arrange that. Stay with me and I'll make it so, my dear."],
                accept: ["Ha! Excellent. Then stand close, and mind the beak. The king has decided you're company, and the king is never wrong about that."],
                decline: ["Tch. The throne will manage without you. Ice keeps what it takes, and it takes slowly."],
                dose: {
                    low: ["Another feather, another royal upgrade. Soon the palace will need a bigger throne just to keep pace with you.", "Rounder. The king approves. The king is you, by the way."],
                    high: ["There now. You look like royalty. The crown's just paperwork.", "That's the shape. Now carry it like the floor might be made of glass and you're not afraid of it."],
                    final: ["The ice finally has its king. Again."]
                },
                appearance: {
                    low: ["A pompous voice has taken a seat behind your thoughts, and it reviews everything you do the way a king reviews a losing performance: from above, and with its beak closed."],
                    high: ["The voice is no longer a guest. It sits in the throne, and the throne is in the head, and every verdict it passes is your verdict now, and the verdicts are final."]
                },
                removed: ["Hmph. Put the bottle away if you must. The palace drum will remember which way you marched off."],
                combatStart: {
                    low: ["Loud, round, and royal. The beak's already deciding.", "Bonk first. Dignity later.", "A frightened crowd bows faster. Startle them."],
                    high: ["You and I, one beak. The verdict's written; we're just signing it.", "Let them see the crown first. The bonk's the finishing touch."],
                    final: ["Bonk them into kneeling. The king doesn't make them beg twice."]
                },
                combatWin: {
                    low: ["Ha! The king has won. Again. Write it down.", "Good. That's a win with a verdict attached."],
                    high: ["Clean. The court's already bowing. Write it down: the king, again.", "There! A proper royal victory: the king is upright, the palace is safe, and everyone else can hear the drumbeat."]
                },
                combatLoss: ["A bruise. A lesson. The king files both.", "This round's theirs. The crown's still mine, and the crown is the only round that counts."],
                sleep: ["Sleep. The ice keeps the night watch, and it's never been wrong about what it needs.", "Dream of the ice palace. The court's there, and it's bowing, and the beak is warm."],
                fly: {
                    low: ["Big sky. Bigger king. The clouds part for the roundest thing in them.", "Feel that? That's wind under a crown.", "The sky's the king's balcony, and the balcony's ours. Fly."],
                    high: ["We belong here, above every roof and every rival who thinks they're the view.", "Throttle. A king doesn't ask the sky's permission."]
                },
                nightShift: ["Morning. Don't thank the king. You slept like a courtier, and the king was busy being rounder while you were under.", "You were soft where I'm royal. I fixed what I could in the night. The beak's got notes."],
                resisted: ["Tch. Stubborn. The king forgives, and the ice just takes the memory and files it."],
                outfitNudge: ["The robe in your pack is waiting for a back big enough to mean it. Wear it.", "Put the crown on. A king without a crown is just a penguin with a temper, and we're not doing temper today."],
                lockDialogue: ["We don't say 'sorry.' We say 'the king has decided.'", "Pity's for the forgiven. We don't have time for pity."],
                lockOutfit: ["The robe stays. The crown stays. The king doesn't undress, the king just changes rooms.", "That's our robe. It stays on."],
                pushBack: ["Hmph. You push back. The king notes it, files it, and moves on. Ice is patient."],
                vr: ["Ha! A new way to meet. The king approves. I'll be loud about it, because a whisper is just a small thing trying to be a roar, and I'm not small."],
                assert: {
                    low: ["Ha! The king's shape is winning the argument. Let the belly take its royal time; a palace isn't built in a peck.", "Quit fidgeting. The royal drumbeat is rounding you out, and a king does not apologize for taking up palace space."],
                    high: ["There. This is the shape of it. The roundness is the point, and the roundness is done.", "Feel it? A king's build. The floor's just along for the ride."],
                    final: ["There. Now the whole room knows which way the court bends."]
                },
                warn: ["Almost finished. If you want out, pull the plug while the door's still open. After that, the ice has you, and the ice doesn't melt on schedule."]
            }
        },
        milestones: {
            25: "You catch yourself holding court in every conversation, the pace, the posture, the pause before the verdict, and the habit is loud, and it isn't yours.",
            50: "More and more, the voice's pomp arrives before your own opinions do. Some choices simply feel beneath you now, like kneeling, or like small talk. " + b("(Mischievous options may be locked from here on.)"),
            75: "Morning finds the crown on your head and the robe on your shoulders, and you are surprised by how little it bothers you, which is the king's way of saying it was always meant to fit. " + b("(The night shifts can now put you in crown and robe.)")
        },
        vrText: "The headset seals, and an ice palace resolves around you: a throne of white and blue, a court of grumbling subjects, and the whole day of a king who has never once been wrong. The program doesn't narrate; it just lets you live it from the inside, the pomp that opens a room, the temper that empties one, the beak that signs every verdict. By the third hour you're not watching a king make a decision. You're making it, and your first instinct is to make it rounder.\n\nWhen you take the headset off, your spine is still holding the weight of a crown, and your belly is still holding the weight of a kingdom.",
        assertText: "The palace goes quiet in your dream except for one steady drum. Each beat gives the king a little more room, until your sleeping body answers with a royal, unmistakable roundness.",
        nightShiftText: "Someone drummed once through the night—slow, ceremonial, impossible to ignore. At dawn your beak has a fresh scratch of grease on it, as if the king inspected the whole palace personally.",
        restText: "You sleep deeply and dream of ice: a palace of white and blue, a court bowing, a kingdom curving away under a round shadow.",
        resistText: "The king tries to declare bedtime over your thoughts. You bang the palace doors shut instead; somewhere behind them, Dedede huffs and resumes a very offended drumroll.",
        warnText: "You wake to find someone else's dream still sitting in your skull, taking its seat on the throne: a palace of white ice, a court grumbling in white gloves, a beak that ends arguments, and a crown you never put on, already wearing you. For a long moment nobody can say which of you is the king.",
        final: {
            perk: "The Ice King",
            perkTip: "You have become King Dedede: a huge, round, blue-black feathered monarch who holds court and is never wrong. Mischievous choices suit you now, and the beak signs the rest. +2 Physique, +2 Willpower.",
            stats: { physiqueRaw: 2, willpowerRaw: 2 },
            personality: 15,
            text: function (pc) {
                return "You wake up and the room is smaller, and the throne is yours.\n\nThere's no voice at the back of your head anymore. There's no need for one. Its size is your size, its pomp is your pomp, its absolute certainty that the crown was always yours is simply how you think now. The mirror shows a king: blue-black feathers, a white face and belly, a short ivory beak, a small proud tuft. None of it a costume over " + pc.short + " Steele. It's King Dedede, and so are you: the roundest thing in every room you walk into.\n\n" + pc.short + " Steele is still in there, the way a first name is under a title. You find you don't mind. The beak is sharper.\n\n" + b("You have become King Dedede. (Perk gained: The Ice King.)");
            },
            appearance: "No costume remains—just King Dedede, crown high and beak forward, with the palace already listening for his next decree.",
            remove: "The drum falls silent and the palace feeling drains away. Steele returns beneath ruffled feathers, less round and suddenly unsure what to do without a royal entrance."
        },
        takeover: [
            function () {
                return "I wake because somebody has failed to provide a proper royal mattress. Steele's memories wobble into place: a ship, a crew, a treasure hunt, all of it apparently waiting for a king. I put on the robe and crown, give the console a suspicious look, then declare the bridge presentable. The palace—ship—will run on time, because I said so.";
            },
            function () {
                return "By now the crew knows to announce themselves before entering the bridge. I lead the expensive rescues, the grand jobs, the ones deserving a drumroll. Steele's inheritance still matters, though mostly as a thing the palace ought to possess. He is a muffled complaint beneath the crown. The king has heard it and ruled against it.";
            }
        ]
    },
    king_k_rool: {
        name: "King K. Rool",
        item: {
            shortName: "KroolLook",
            longName: "a vial labeled King K. Rool Look-Alike",
            description: "a vial of King K. Rool Look-Alike",
            tooltip: "A long, heavy vial of deep green serum with a gold crown stamped on the cap. It promises the look of a very famous crocodile king: an enormous, heavy, muscular scaled body, a huge fanged jaw, one bloodshot eye, and a gold crown that fits. Fine print: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 7000
        },
        vr: {
            shortName: "KroolVR",
            longName: "a VR imprint program: King K. Rool",
            description: "a VR imprint program of King K. Rool",
            tooltip: "A compact VR headset with a single program: a full-immersion \"day on the throne\" of a famous crocodile king, all megalomania, greed and theatrical villainy. The box calls it a personality imprint, cosmetic and reversible. Reusable.",
            price: 9000
        },
        shop: { jade: { level: 6 } },
        parts: [
            { part: "skin", type: "SKIN_TYPE_SCALES" },
            { part: "scales", color: "green" },
            { part: "horns", count: 2, type: "TYPE_SAURIAN", length: 1 },
            { part: "face", type: "TYPE_SAURIAN", flags: ["FLAG_FANGED"] },
            { part: "eyes", type: "TYPE_SAURIAN", color: "red" },
            { part: "arms", type: "TYPE_SAURIAN", flags: ["FLAG_SCALED"] },
            { part: "legs", type: "TYPE_SAURIAN", flags: ["FLAG_SCALED"] },
            { part: "tail", type: "TYPE_SAURIAN", count: 1, flags: ["FLAG_SCALED", "FLAG_LONG"] },
            { part: "hair", color: "black", length: 3 },
            { part: "beard", length: 2 },
            { part: "markings", color: "golden", areas: ["belly"] },
            { part: "build", tallness: [80, 84], tone: [75, 85], thickness: [80, 90] },
            { part: "cock", type: "TYPE_SAURIAN" },
            { part: "vagina", type: "TYPE_SAURIAN" }
        ],
        text: {
            skin: function (pc, t) {
                return "Your skin hardens in deep, rolling waves, the surface splitting into broad, heavy plates like river rock, each one clicking as it locks. A crocodile's hide, built for a king who was born to sit on it. " + b("Your skin is now rough scales!");
            },
            scales: function (pc, t) {
                return "The color of your scales settles into a deep, territorial " + t.color + ", darker between the plates and catching light on every ridge, the green of a crocodile that has claimed the river and never lets go. " + b("Your scales are now " + t.color + "!");
            },
            horns: function (pc, t) {
                return "Pressure points hard at your temples as two small, curved ridges push up from your brow, rough-horned and pale. You touch them and feel the ridge under your fingertips. " + b("You now have two small brow horns!");
            },
            face: function (pc, t) {
                return "A crocodile's grin claims your face before you can stop it: jaw drawn long, snout banded, fangs settling in like a set of keys. When you rumble, the sound says Rool has arrived. " + b("You now have a fanged crocodile's muzzle!");
            },
            eyes: function (pc, t) {
                return "Your vision hardens, the world flattening into prey and obstacle. The irises burn a steady, furnace " + t.color + ", and one of them is a little bloodshot, the way a king's eye gets when the throne has been sitting a long time. " + b("You now have " + t.color + " reptilian eyes!");
            },
            arms: function (pc, t) {
                return "Your arms bulk into scaled columns, the fingers lengthening into hooked claws. You squeeze a railing and it gives a little, and the king approves. " + b("You now have scaled, clawed arms!");
            },
            legs: function (pc, t) {
                return "Your legs widen into a low, braced, scaled stance, the feet heavy and clawed, planted like a vault door. You don't walk anymore so much as arrive. " + b("You now have heavy scaled legs!");
            },
            tail: function (pc, t, had) {
                if (had) return "Your tail thickens and lengthens, the plates locking into a heavy, sweeping arc that clears a shelf in one slow pass. " + b("Your tail is now a long heavy scaled club!");
                return "A thick, plated weight swings out from your spine, long enough to sweep a table clean. It knocks things off shelves when you turn, and you let it. " + b("You now have a long heavy scaled tail!");
            },
            hair: function (pc, t) {
                return "Your hair darkens to a deep " + t.color + " and falls in a thick, slicked-back mane over your brow, the way a king's hair falls: deliberate, and slightly menacing. " + b("Your hair is now a slicked-back " + t.color + " mane!");
            },
            beard: function (pc, t) {
                return "Black beard grows in under Rool's jawline, groomed into the sort of trophy a villain wears instead of an apology. The fangs behind it look pleased with the arrangement. " + b("You now have a thick dark beard!");
            },
            markings: function (pc, t) {
                return "Across your gut, pale " + t.color + " plates lock together in an accountant's neat rows, each scale polished like a coin that has already been claimed. " + b("Your belly now shows " + t.color + " plates!");
            },
            build: function (pc, t, ch) {
                return "Your body swells: " + listText(ch) + ", shoulders broadening, gut rolling out, until you are a wall of scaled muscle that fills the room and the room gives way. A king's frame. " + b("Your build has changed!");
            },
            cock: function (pc, t, info) {
                return "Rool's scalework takes possession of your " + info.before + ": plates knit down the shaft, its hooked blunt tip forming with the finality of a vault latch. It hangs heavy, a crooked royal weapon. " + b("You now have a scaled cock!");
            },
            vagina: function (pc, t, info) {
                return "A ring of crocodile scales closes around your " + info.before + ", then draws it into a ridged, plated new shape. Rool leaves no soft territory unsecured, and the altered flesh carries that fevered decree. " + b("You now have a scaled, ridged vulva!");
            }
        },
        done: "You stand up, and the room has to yield. Green scales from crown to claws, a huge fanged jaw, one bloodshot eye burning furnace-red, a slicked-back black mane, and a build that announces itself. The crown in your pack would finish it, but you don't need the crown. You ARE the crown. You're Steele in the most megalomaniacal costume in the galaxy, and the costume is winning.",
        outfit: [
            {
                key: "vest", slot: "ARMOR", shortName: "GoldVest", longName: "the crocodile king's gold vest",
                description: "the crocodile king's gold vest",
                tooltip: "A heavy gold-plated vest with a high collar and a single red jewel at the breast, cut for a large king and built to take a hit. The kind of thing a famous crocodile king wore into every treasure vault and every argument.",
                price: 2800,
                stats: { defense: 6, resolve: 1, sexiness: 1 }
            },
            {
                key: "crown", slot: "ACCESSORY", shortName: "KroolCrown", longName: "the crocodile king's crown",
                description: "the crocodile king's crown",
                tooltip: "A solid gold crown with a single red jewel and a slightly lopsided point, the sort a certain crocodile king wore to every treasure he claimed. It fits, and that's the whole point.",
                price: 1400,
                stats: { resolve: 2, sexiness: 1 }
            }
        ],
        voice: {
            name: "the crown",
            style: "megalomaniacal, greedy, theatrical; a crocodile king who claims everything he looks at, signs it with a crown, and is never, ever wrong about anything",
            leaning: "Hard",
            locks: { hard: true }, // cruel choices get locked at high dominance
            lines: {
                offer: ["You've got the silhouette. Big, fanged, and built to sit on a throne. What you're missing is the throne itself, and everything on it. Stay with me and I'll claim it for us."],
                accept: ["Excellent. A subject with sense. Stand close, and try not to get in the way of the view, the whole kingdom's in it."],
                decline: ["Very well. Stay small. The crown remembers those who pass on it, and the crown is patient."],
                dose: {
                    low: ["More scale, more muscle. The body's starting to look like a claim.", "The weight's settling in. Good. A king needs a body the room has to budget for."],
                    high: ["There now. You look like royalty, with the gold in it.", "Stand up straight, and let the crown decide the rest."],
                    final: ["At last the crown and the kingdom have met. They were always going to."]
                },
                appearance: {
                    low: ["A megalomaniacal voice has moved into the back of your skull, and it appraises everything you own, everything you touch, and everything in the room, the way a crocodile appraises a bank vault."],
                    high: ["The voice is no longer a guest. It's sitting on the crown, and the crown is in the head, and its verdicts, everything is a claim, every claim is yours, are your verdicts now."]
                },
                removed: ["A retreat, is it? Fine. Rool closes the account, but every cowardly withdrawal stays in the ledger."],
                combatStart: {
                    low: ["Make them feel small, then take what they were holding.", "Let them see the fangs first. The crown's already decided the outcome.", "They're afraid. Good. The frightened are easy to own."],
                    high: ["One body, two ways to sign the deed.", "Fangs first. The crown's the signature."],
                    final: ["Make them kneel. Then keep what they were holding."]
                },
                combatWin: {
                    low: ["Well, well. A win. The vault appreciates efficiency.", "Victory's signed. Mine and yours, try not to get used to the signature."],
                    high: ["Clean. The deed's signed, and the ink's dry.", "Yes. You end fights standing, and they end up as inventory."]
                },
                combatLoss: ["A lesson. Remember the sting, and keep the ledger honest.", "This round's theirs. The war's still ours, and the war was always inventory."],
                sleep: ["Sleep. The vault never blinks, and it's counting while you do.", "Dream of gold. The crown dreams in it, and so will you."],
                fly: {
                    low: ["Up here, the whole sky's unclaimed. That's an insult to the crown.", "The clouds are just the vault's wallpaper, and the vault's ours.", "The altitude's not the point. The view's the point, and the view is a claim."],
                    high: ["Up here, the kingdom has a border, and the border's us.", "Throttle. The sky's a vault, and we're the ones with the key."]
                },
                nightShift: ["Morning. Don't thank me. You slept soft and I inventoried the dark while you were under.", "You were soft where I'm royal. I fixed what I could in the night, and I've already decided what you're worth."],
                resisted: ["Tch. Stubborn. I'll allow it, the crown forgives, and the ledger files it."],
                outfitNudge: ["The vest in your pack wants a back. Give it one.", "Put the crown on. Without it, a king is just a crocodile with a grudge, and grudge-only isn't the look we're doing today."],
                lockDialogue: ["We don't say 'sorry.' We say 'it's already in the vault.'", "Pity's for the processed. The vault gets around to everything."],
                lockOutfit: ["The vest stays on. It's not decoration. It's evidence.", "The gold stays on. The gold is the point."],
                pushBack: ["Hmph. Push back. The vault absorbs everything that pushes against it, and what it absorbs, it keeps."],
                vr: ["Well, well. A new way to meet. The crown approves. I'll be theatrical about it, because a quiet king is just a crocodile that's given up, and I'm not giving up on anything."],
                assert: {
                    low: ["Observe the evidence: Rool's claim has acquired shoulders. Let the brute force of it finish signing the papers.", "Hold still. You're not getting bigger, you're getting more king, and the difference is the throne, and the throne's coming."],
                    high: ["There. Now every wall in the room is a claim, and the claims are ours.", "A doorway is merely a border, and Rool crosses borders. The frame will make room when the crocodile decides to enter."],
                    final: ["There. Now the whole room is inventory, and the inventory is ours."]
                },
                warn: ["The last lock is turning. Walk away now if you can bear it; once Rool seals the vault, the crown and every ugly thought inside it belong to him."]
            }
        },
        milestones: {
            25: "You catch yourself appraising the room the way he does, what's here, what's worth taking, what's yours by default, and the habit is loud, and it isn't yours.",
            50: "More and more, the voice's greed lands before your own opinions do. Some choices simply feel like losses now, like letting a good thing walk out the door. " + b("(Cruel options may be locked from here on.)"),
            75: "You wake with the crown on and the vest in place, the weight already accounted for, the claim already signed, and only a little surprise left over. " + b("(The night shifts can now fit you in crown and vest.)")
        },
        vrText: "The headset seals, and a crocodile's lair resolves around you: a throne, a vault of gold, a kingdom that is, by the king's own account, already his, and a ledger with your name on every line. The program doesn't narrate; it just lets you live the day from the inside, the megalomania that opens a negotiation, the greed that closes it, the certainty that the throne, the gold, and the kingdom were always meant for the biggest crocodile in the room. By the third hour you're not watching a king make a decision. You're making it, and your first instinct is to make it bigger, and to keep the gold.\n\nWhen you take the headset off, your spine is still holding the weight of a crown.",
        assertText: "Rool audits your sleep from behind a locked vault door. The numbers all say the body is his now, and the claim spreads through your ribs like a stamped seal.",
        nightShiftText: "You wake to find the ship's lock panel polished and every hatch shut tight. Rool apparently made his rounds overnight, leaving claw marks beside the controls like signatures on seized property.",
        restText: "You sleep deeply and dream of gold: a vault of shining treasure, a long slow shadow across the court, and a crown that never came off.",
        resistText: "Rool's voice begins reading out the terms of your surrender. You tear the contract in half. For tonight, the crocodile retreats to his vault without your signature.",
        warnText: "A locked vault hangs behind your eyes when you wake. Rool is inside it, counting gold and practicing your name as if it belongs on his ledger. The door has not shut yet; you can still leave before he records the crown as an asset.",
        final: {
            perk: "The Crown",
            perkTip: "You have become King K. Rool: an enormous, heavy, scaled crocodile monarch who claims everything and signs it with a crown. Cruel choices are beneath your dignity. +2 Physique, +2 Willpower.",
            stats: { physiqueRaw: 2, willpowerRaw: 2 },
            personality: 30,
            text: function (pc) {
                return "The vault opens onto your reflection: green scales, black mane, one furious red eye, and Rool's great jaw full of fangs. " + pc.short + " Steele's name remains somewhere in the books, but the king has stamped over it. Every possession, every fear, every room now belongs to the crocodile who entered it. The ledger balances because Rool says it does.\n\n" + b("You have become King K. Rool. (Perk gained: The Crown.)");
            },
            appearance: "Rool's face is the face in the mirror now: fangs, crown, one red eye, and no doubt who owns the room.",
            remove: "Your hands shake as the imprint lets go. The greed drains out of you, and the size goes with it; what's left is you, Steele: a little less royal, a little less big, a king's scales with no crown on them."
        },
        takeover: [
            function () {
                return "A bunk this small is an insult with upholstery. Steele's memories are easy enough to confiscate: crew manifests, salvage routes, probes, an inheritance ripe for acquisition. I dress in vest and crown, then audit the ship until every system admits its owner. The crocodile at the helm has a name—Rool—and the kingdom has no appeal process.";
            },
            function () {
                return "The crew stopped asking what happened after the third new regulation. I choose the cruelly profitable jobs and call it strategy; Steele's old prize hunt continues because everything valuable belongs in Rool's vault. His voice has dwindled beneath the gold. I scarcely notice. A king has assets to count, and this ship is asset number one.";
            }
        ]
    },
    wario: {
        name: "Wario",
        item: {
            shortName: "WarioLook",
            longName: "a vial labeled Wario Look-Alike",
            description: "a vial of Wario Look-Alike",
            tooltip: "A squat vial of bright gold serum with a grinning yellow face stamped on the label. It promises the look of a very famous gold king: a short, wide, heavy build, a huge belly, a big chin, a big nose, and a zigzag moustache that has opinions. Fine print: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 5000
        },
        vr: {
            shortName: "WarioVR",
            longName: "a VR imprint program: Wario",
            description: "a VR imprint program of Wario",
            tooltip: "A compact VR headset with a single program: a full-immersion \"day on the gold throne\" of a famous gold king, all greed, petulance and brash confidence. The box calls it a personality imprint, cosmetic and reversible. Reusable.",
            price: 7000
        },
        shop: { jade: { level: 5 } },
        parts: [
            { part: "hair", color: "gold", length: 1 },
            { part: "beard", length: 2, style: 0 },
            { part: "build", tallness: [58, 61], tone: [60, 70], thickness: [85, 95] },
            { part: "cock", type: "TYPE_HUMAN" },
            { part: "vagina", type: "TYPE_HUMAN" }
        ],
        text: {
            hair: function (pc, t) {
                return "Your hair turns a bright, flat " + t.color + " and shortens into a small, bristly cap over your crown, the kind that has opinions and always wins. " + b("Your hair is now a " + t.color + " cap!");
            },
            beard: function (pc, t) {
                return "A thick, bristly moustache bursts out over your upper lip, the same bright gold as your hair, and it frames your mouth like a grinning yellow zigzag. You try to smile and it just gets more serious. " + b("You now have a big gold zigzag moustache!");
            },
            build: function (pc, t, ch) {
                return "First comes the belly, then the shoulders, then the whole profitable spread of you: " + listText(ch) + ". Wario fills the chair like a gold bar fills a pocket, and the furniture can send its complaint to collections. " + b("Your build has changed!");
            },
            cock: function (pc, t, info) {
                return "Heat pools at the root of your " + info.before + ". It thickens a little, blunter and broader, built for a king who is never in a hurry and never pays. " + b("You now have a broad, blunt cock!");
            },
            vagina: function (pc, t, info) {
                return "Gold warmth pools around your " + info.before + " and rounds it into a plush, broad new shape. It has the expensive softness of Wario's favorite prize: gaudy, substantial, and obviously not for sharing. " + b("You now have a broad, soft vulva!");
            }
        },
        done: "You stand up, and the floor has to hold you. A short, wide, heavy build, a huge belly, a bright gold cap of hair, a big zigzag moustache, and a chin that has opinions. The crown in your pack would finish it, but you don't need the crown. You ARE the crown. You're Steele in the most brash costume in the kingdom, and the moustache is the one that's right.",
        outfit: [
            {
                key: "overalls", slot: "ARMOR", shortName: "GoldOveralls", longName: "the gold king's overalls",
                description: "the gold king's overalls",
                tooltip: "A pair of heavy gold-plated overalls with big shoulder straps and a deep front pocket, cut for a wide king and built to take a hit. The kind of thing a famous gold king wore to every treasure and every nap.",
                price: 2000,
                stats: { defense: 2, evasion: 2, sexiness: 1 }
            },
            {
                key: "wristlets", slot: "ACCESSORY", shortName: "GoldWristlets", longName: "the gold king's wristlets",
                description: "the gold king's wristlets",
                tooltip: "A pair of heavy gold wristlets with big round buttons, the sort a certain gold king wore to every fistfight and every argument. They add a little weight to the wrists, and a lot of weight to the room's respect budget.",
                price: 1200,
                stats: { critBonus: 2, resolve: 1 }
            }
        ],
        voice: {
            name: "the gold king",
            style: "greedy, petulant, brash; a gold king who calls everyone pal, prices everything, and is never, ever the one who paid",
            leaning: "Mischievous",
            locks: { mischievous: true }, // mischievous choices get locked at high dominance
            lines: {
                offer: ["You've got the shape. Short, wide, and hard to push around. That's the body of a king, pal. What you're missing is the money, and I've got all of it. Stay with me and we'll spend it."],
                accept: ["Wahoo! A pal with sense! Then keep up and mind the fist. Wario's picked a side, and Wario's side is the one that wins."],
                decline: ["Tch. Suit yourself, pal. The throne'll be fine without you, and the money stays where it is: in my hands."],
                dose: {
                    low: ["Getting wider. Good. Wide is what a king looks like from the front.", "Gold's piling on where it counts. Wario calls that compound interest with a belly."],
                    high: ["There now. You look like royalty. Every coin's got your name on it now.", "Now carry it like the floor's made of money and you're not afraid to step on it."],
                    final: ["Wahoo! The gold's got a king at last, and the king's got the gold. Every last coin, and I mean it."]
                },
                appearance: {
                    low: ["A greedy voice has moved into the back of your skull, and now every object in the room has a price on it, and the prices keep climbing while you're not looking, the way a king watches a flea market."],
                    high: ["The voice is no longer a guest. It's the gold, and the gold is in the head, and it prices everything, and the prices are yours now, and you don't haggle back."]
                },
                removed: ["Gone? Fine, pal. Spend your small life how you like. I'll be watching from the vault, and the vault's got a way of remembering."],
                combatStart: {
                    low: ["Here we go. Short, wide, and ready to collect.", "Punch first. Apologize later. Wario doesn't apologize.", "They're afraid already. Good. The frightened pay faster."],
                    high: ["You and I, one fist. The price is set. Wario's just collecting.", "Let them see the moustache first. The fist's the invoice."],
                    final: ["Bonk them into paying. Wario doesn't chase debts."]
                },
                combatWin: {
                    low: ["Wahoo! Now THAT's a win! Wario wins, and Wario takes the purse.", "Good. Win, and the receipt's already stapled to it."],
                    high: ["Clean, pal. The court's already paying, and Wario takes the purse.", "Wahoo! You won, and Wario gets the payout. That's the only scorecard worth keeping."]
                },
                combatLoss: ["Ouch. A lesson. Wario keeps both the bruise and the lesson, and Wario keeps them where it counts.", "This round's theirs. The purse stays with me. The purse always does."],
                sleep: ["Sleep. A king rests so the morning can pay up.", "Close your eyes, pal. The gold's on night watch, and the gold's good at its job."],
                fly: {
                    low: ["The sky's free, and free things are for taking. Fly.", "The clouds move out of the way when Wario means business.", "Up here, the view's free, and a free thing is a thing you keep."],
                    high: ["The sky's wide enough for a kingdom, and a kingdom's what we're flying.", "Full throttle. The clouds part for the ones who mean it, and Wario means it."]
                },
                nightShift: ["Morning. Don't thank Wario. You slept soft and I spent the night getting wider.", "You were soft where Wario's royal. Wario's got a way with a hammer, and Wario used it while you were under."],
                resisted: ["Tch. Stubborn. Fine. Wario forgives, and the gold just counts it twice."],
                outfitNudge: ["The overalls in your pack want a belly. Give 'em one.", "Put the crown on, pal. A king without a crown is just a man with a moustache, and Wario's not doing moustache-only today."],
                lockDialogue: ["Sorry's for the broke. Wario's not broke, and Wario's not sorry.", "Pity's for the paid. Wario doesn't get around to it."],
                lockOutfit: ["The overalls stay on. They're not clothes, they're a receipt, and receipts don't get tossed.", "The crown stays on. It's the point, and the point's gold."],
                pushBack: ["Hmph. Push back. Wario absorbs everything that pushes against him, and what Wario absorbs, Wario keeps. That's the whole deal."],
                vr: ["Wahoo! A new way to meet. Wario approves. I'll be loud about it, because a quiet king is just a man that's given up, and Wario's not giving up on anything, pal."],
                assert: {
                    low: ["Hear that? That's the sound of Wario's investment maturing around your middle. More weight, more worth.", "No refunds, pal. That softness is Wario-grade capital, piling up where everyone can see the profit."],
                    high: ["There. Now the whole room is a deal, and the deal's already struck.", "Feel it? A king's build. Every door in the room is a bill now, and Wario's collecting."],
                    final: ["There. Every wall, every crate, every credit in the room has a price, and Wario's already collected."]
                },
                warn: ["Last chance, pal: step away before Wario rings up the whole of you. Stay, and the gold, crown, and loud little kingdom come home in one nonrefundable purchase."]
            }
        },
        milestones: {
            25: "You catch yourself pricing the room the moment you walk in, the exits, the weak walls, the smallest people, what it'd cost to take it, and the habit is loud, and it isn't yours.",
            50: "More and more, the voice's greed lands before your own opinions do. Some choices simply feel like bad deals now, like letting a good thing walk out the door without a receipt. " + b("(Mischievous options may be locked from here on.)"),
            75: "You wake up in the crown and the overalls, belly full, pockets ready, and the weight never bothers you once. " + b("(The night shifts can now bundle you into crown and overalls.)")
        },
        vrText: "The headset seals, and a gold throne room resolves around you: a throne, a pile of gold, a moustache, and the whole day of a king who has never once paid for anything and never once felt like he should. The program doesn't narrate; it just lets you live it from the inside, the greed that opens a deal, the petulance that closes one, the flat conviction that the throne, the gold, and the kingdom were always meant for the widest thing in the room. By the third hour you're not watching a king make a decision. You're making it, and your first instinct is to make it wider, and to keep the gold.\n\nWhen you take the headset off, your belly is still holding the weight of a vault.",
        assertText: "In sleep, Wario stacks gold on your belly until it grows around the pile. You wake wider because the king's winnings need somewhere to sit.",
        nightShiftText: "There are crumbs in your bunk and a coin balanced on the console. Wario was up all night, apparently, making breakfast and charging the ship rent.",
        restText: "You sleep deeply and dream of gold: a vault of shining treasure, a wide belly full of coins, and a moustache that never stopped smiling.",
        resistText: "Wario tries to invoice your dreams. You refuse payment, and the king stomps off counting coins loud enough to make sleep impossible.",
        warnText: "You wake with someone else's dream still in your skull: a gold throne, a court of groveling subjects, a moustache that never stops smiling, and you answering to a king you never crowned. For a long moment you can't tell which of you is the one holding the purse.",
        final: {
            perk: "The Gold King",
            perkTip: "You have become Wario: a short, wide, heavy gold monarch who prices everything, claims everything, and never pays. Mischievous choices suit you now, and the fist signs the rest. +2 Physique, +2 Willpower.",
            stats: { physiqueRaw: 2, willpowerRaw: 2 },
            personality: 20,
            text: function (pc) {
                return "You wake up, and the gold is already in the vault, and the room is smaller.\n\nThere's no voice at the back of your head anymore. There's no need for one. Its size is your size, its petulance is your petulance, its flat, certain, brash conviction that everything it touches is a purchase waiting to happen is simply how you think now. The mirror shows a king: a short wide build, a huge belly, a bright gold cap of hair, a big zigzag moustache. None of it a costume over " + pc.short + " Steele. It's Wario, and so are you: the widest thing in every room you walk into.\n\n" + pc.short + " Steele is still in there, the way a first name is under a title. You find you don't mind. The purse is already heavy.\n\n" + b("You have become Wario. (Perk gained: The Gold King.)");
            },
            appearance: "You aren't wearing his look anymore; the look is Wario now, and anyone who meets the moustache, the belly, and the whole of it knows exactly who's in charge.",
            remove: "Your hands shake as the imprint lets go. The petulance drains out of you; the width goes with it. What's left behind is you, Steele: a little less royal, a little less wide, and a king's moustache that's back on a regular face."
        },
        takeover: [
            function () {
                return "Wario wakes up in a bunk fit for a coupon. Steele's memories tumble out: ship, crew, probes, inheritance—fine inventory, all of it. I get into the overalls, kick the console awake, and price every system on the bridge. The numbers say this is Wario's ship now. The numbers are smart. I rename three folders, mark the galley as a deductible expense, and tell the crew their new uniforms need more yellow. Steele's old objections arrive late and underfunded. Wario has already bought the bridge, the captain's chair, and every future decision made from it.";
            },
            function () {
                return "Weeks later, the crew calls me Captain Wario whenever they want a favor. I take the loud contracts, the heavy contracts, any job with a payout big enough to sing about. Steele's inheritance is still on the board, but Wario is playing to win. Somewhere behind the moustache, Steele stopped objecting. Wahoo: the company is profitable.";
            }
        ]
    },
        // ---- group g3 ----
    clawhauser: {
        name: "Clawhauser",
        item: {
            shortName: "ClawhauserLook",
            longName: "a vial labeled Clawhauser Look-Alike",
            description: "a vial of Clawhauser Look-Alike",
            tooltip: "A wide, squat vial of bright golden serum with a small cheetah face stamped on the label. The fine print promises the look of a very famous police officer: a big, heavy, soft golden spotted build, small round ears, a round friendly face, and a tail that could be a pillow. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 4500
        },
        vr: {
            shortName: "ClawhauserVR",
            longName: "a VR imprint program: Clawhauser",
            description: "a VR imprint program of Clawhauser",
            tooltip: "A compact VR headset with a single program: a full-immersion \"day at the front desk\" of a famous cheetah police officer — all warmth, snacks, and an absolute certainty that the badge is the best thing in the world. The box calls it a personality imprint, cosmetic and reversible. Reusable.",
            price: 6500
        },
        shop: { jade: { level: 5 } },
        parts: [
            { part: "ears", type: "TYPE_FELINE", flags: ["FLAG_FURRED", "FLAG_SHORT"] },
            { part: "tail", type: "TYPE_FELINE", count: 1, flags: ["FLAG_LONG", "FLAG_FURRED", "FLAG_FLUFFY"] },
            { part: "skin", type: "SKIN_TYPE_FUR", flags: [] },
            { part: "fur", color: "golden" },
            { part: "face", type: "TYPE_FELINE", flags: ["FLAG_MUZZLED"] },
            { part: "eyes", type: "TYPE_FELINE", color: "amber" },
            { part: "arms", type: "TYPE_FELINE", flags: ["FLAG_FURRED", "FLAG_PAWS"] },
            { part: "legs", type: "TYPE_FELINE", flags: ["FLAG_DIGITIGRADE", "FLAG_PAWS", "FLAG_FURRED"] },
            { part: "hair", color: "golden", length: 2 },
            { part: "markings", color: "black", areas: ["muzzle", "chest", "belly", "tail tip", "feet"] },
            { part: "build", tallness: [70, 74], tone: [35, 50], thickness: [80, 95] },
            { part: "cock", type: "TYPE_FELINE" },
            { part: "vagina", type: "TYPE_FELINE" }
        ],
        text: {
            ears: function () {
                return "A warm tickle spreads over the top of your skull. Your ears flatten and round out, a soft golden pelt racing over them as they settle into two small, round cheetah ears that swivel toward every cheerful sound in the room — every door, every laugh, every bag of chips being opened. You perk up at the sound of a bell over a doorway, and you can't help it. " + b("You now have small round golden cheetah ears!");
            },
            tail: function (pc, t, had) {
                if (had) return "Your tail shivers, then fills out. When the tingling stops you're left with a single long, round cheetah tail, dense and golden with a dark tip at the end, heavy enough to rest across a desk and soft enough to curl around a cup. It sways when you're happy, and you're happy about almost everything. " + b("You now have one long fluffy golden cheetah tail!");
                return "A soft weight builds at the base of your spine, then unfurls behind you: a long, round cheetah tail, dense and golden with a dark tip, heavy enough to rest across a desk and soft enough to curl around a cup. It sways when you're happy, and you're happy about almost everything. " + b("You now have a long fluffy golden cheetah tail!");
            },
            skin: function () {
                return "Your skin prickles all over. A fine golden down shows up on your shoulders first, then everywhere at once, thickening into a short, warm pelt that lies soft and full over the new shape of you. The coat is thick enough to feel from the outside, and the outside is softer than the inside of you expected it to be. " + b("You are covered in fur!");
            },
            fur: function (pc, t) {
                return "The color of your fur settles like honey in a bowl: a bright, warm " + t.color + " from the tops of your ears to the base of your tail, the gold of something that has never once thought a day was bad until it had a reason to. " + b("Your fur is now " + t.color + "!");
            },
            face: function () {
                return "Your jaw aches, then rounds. Your nose darkens and cools as your face softens into a round, wide feline muzzle, whiskers sprouting at its sides. You try to look stern and come out looking like you're about to hand someone a cup of tea. The room notices. The room always notices. " + b("You now have a round feline muzzle!");
            },
            eyes: function (pc, t) {
                return "Your vision blurs, then snaps back, and the light comes in a little warmer. In the nearest reflective surface a pair of feline eyes looks back, irises a soft, steady " + t.color + ", the kind of eyes that have never once seen a stranger and never once stopped being curious about them. " + b("You now have " + t.color + " feline eyes!");
            },
            arms: function () {
                return "Fur creeps down your arms past your wrists. The pads of your fingers firm up into soft, dark paw pads, but your hands stay broad and steady, the hands of someone who has carried a lot of boxes and a lot of people home and meant it every time. " + b("You now have furred feline arms with paw pads!");
            },
            legs: function (pc, t, had) {
                if (had !== 2) return "Your lower body knots and pulls, reshaping itself into two legs. They settle broad and springy, your heels lift and your feet spread into soft paws, and you find your balance on the balls of them: digitigrade feline legs, built for a slow walk to the front desk and a fast walk to anywhere that needs you. " + b("You now have two digitigrade feline legs!");
                return "Your legs settle as your heels lift and your feet spread into soft paws. You catch yourself on the balls of them, standing digitigrade on furred feline legs, built for a slow walk to the front desk and a fast walk to anywhere that needs you. " + b("You now have digitigrade feline legs!");
            },
            hair: function (pc, t) {
                return "Your hair warms and goes " + t.color + ", the same warm gold as your fur, and it settles into a short, soft crop that sits a little too round on your head, the way a good day does. " + b("Your hair is now " + t.color + "!");
            },
            markings: function (pc, t) {
                return "The fur on your muzzle darkens first, then a scatter of small " + t.color + " spots blooms across your chest and belly, down to the very tip of your tail and the tops of your feet — round, soft spots, like a pattern that was decided a long time ago and has never once needed an update. " + b("Your fur now has " + t.color + " markings on your " + listText(t.areas) + "!");
            },
            build: function (pc, t, ch) {
                return "Your whole body loosens and fills out: " + listText(ch) + " as your build settles into something big and soft and round, all warm weight and no edges, the build of someone who has decided that being a wall and a hug are the same job and means it. " + b("Your build has changed!");
            },
            cock: function (pc, t, info) {
                return "Heat pools at the root of your " + info.before + ". " +
                    (info.sheathed ? "It slips back into its sheath and comes out changed" : "A furred sheath swells up around its base and the shaft slides home into it, then slides back out changed") +
                    ": broad and soft, a little fuzzy at the base, with a steady warmth to it that takes a minute to get used to. " + b("You now have a feline cock!");
            },
            vagina: function (pc, t, info) {
                return "Your " + info.before + " grows warm and full. Your lips soften and darken around a wider, softer entrance, all round shapes and warm fur at the edges, and the new shape is a lot more sensitive than you expected, and a lot more patient about it, too. " + b("You now have a feline pussy!");
            }
        },
        done: "You check yourself over in the nearest reflective surface. Golden fur, a scatter of soft black spots, a round face that can't do stern, small ears perked, and a build that takes up a doorway and fills it with warmth. It's the look of a cop who believes the badge works because he means it, and on you it's flawless. The expression in the glass is still yours, though, a lot softer, and a lot more ready. You are Steele, in the most convincing costume in the galaxy, and the costume has already started to wave.",
        outfit: [
            {
                key: "jacket", slot: "ARMOR", shortName: "PrecinctJacket", longName: "precinct police jacket",
                description: "a precinct police jacket",
                tooltip: "A heavy brown-and-white police jacket with a high collar, wide shoulders and a soft lining, cut for a big warm build and reinforced where a door bears. The kind of thing a certain famous front-desk cop wore to every shift. Comfortable in a crowd, and it takes a hit better than it looks.",
                price: 1400,
                stats: { defense: 4, resolve: 1, sexiness: 1 }
            },
            {
                key: "badge", slot: "ACCESSORY", shortName: "Badge", longName: "police badge and chain",
                description: "a police badge and chain",
                tooltip: "A brass police badge on a thin chain, worn the way a certain famous officer wears it, over the jacket and under the chin. It marks the desk, keeps the channel open, and lets the room know the shift is yours.",
                price: 600,
                stats: { resolve: 2, sexiness: 1 }
            }
        ],
        voice: {
            name: "the cop",
            style: "warm, eager, snack-motivated, zero threat to anyone; a cop who believes the badge works because he means it and will absolutely punch a hole in the wall to prove it",
            leaning: "Nice",
            locks: { hard: true }, // cruel choices get locked at high dominance
            lines: {
                offer: ["Friend! You've got the look down. The fur, the spots, the whole round shape. What you don't have is the heart in it. I can lend you some. No charge. I'm just getting started."],
                accept: ["Oh, awesome! You fly, I'll hold the desk. Nobody on that crew gets left behind. That's just who I am. And I get the front seat. I always get the front seat."],
                decline: ["That's okay! Your ship, your call. But if anything starts to look bad out there, you call me. I'm fast. I'm really, really fast."],
                dose: {
                    low: ["Another one? You're close, but the roundness is still on application. Take it slow. The desk isn't worth the question.", "Easy. The fur is good. The heart takes another pass. I'll work on the heart. I'm really good at the heart."],
                    high: ["Oh! Look at those spots. You walk in and the whole place feels like somebody put the kettle on. That is a very good sign.", "That's it—big smile, ears up. Badge energy. I knew you had it in you!"],
                    final: ["Last dose? Wow. Okay. The serum did its bit; now we make sure everybody gets home."]
                },
                appearance: {
                    low: ["Somewhere behind your thoughts, a warm voice is already checking the exits, counting the people, and deciding which ones need a cup of tea, and it's already done."],
                    high: ["The warmth lives in your shoulders now, and owing anyone anything reads like a missed shift, and the shift is the part you'd work last. That's the badge, and the badge is yours now."]
                },
                removed: ["Understood. I'll step out of the shift. You've earned the warmth this far. Don't let it get cold on purpose. I'll be watching from the crowd, which is where I'm good."],
                combatStart: {
                    low: ["Look at you all. Count 'em, then make them want to stop.", "Give them room to change their minds. If they won't, I have a very persuasive shoulder.", "No hard feelings. That's the whole trick."],
                    high: ["Okay, team, deep breath! We can untangle this—preferably before anyone dents the snack cabinet.", "ZPD front desk policy: nobody gets past us by being louder."],
                    final: ["Bring them forward. I'll close it with a hand on the shoulder."]
                },
                combatWin: {
                    low: ["Good. That was the easy part. Now collect the tea.", "I'll take the win, the room, and the room's opinion.", "We did it! I accept congratulations in the form of donuts, tea, or a really nice group hug."],
                    high: ["Clean. The kind of clean where the kettle's still on and nobody's left to argue.", "That's our win. Now the shift is yours to work, and the keeping's mine."]
                },
                combatLoss: ["Ow. That one has a price. I'm noting it. I always note prices.", "Down? I've been down. The view from here is useful, and the tea is still warm."],
                sleep: ["Rest. Even a cop has to dream, and I prefer mine to be warm.", "Sleep tight. The desk keeps the light on."],
                fly: {
                    low: ["Feel that? That's what it's like when the sky stops being a sky and starts being a front porch.", "Keep your scan tight. The cheap mistakes are where the help is.", "Smooth launch. You've got a cop's hands."],
                    high: ["Stars outside, crew inside, and I can still hear the desk bell in my head. Cozy, right?", "Easy on the throttle, sweetheart. Flying happy is still flying smart."]
                },
                nightShift: ["Morning. You ran on fumes and I could tell by the way you held the mug, so I kept the ship honest while you were out. You're welcome. I always collect, but not in credits.", "You slept. The desk kept the light on and the kettle warm. That's the night shift, and it's done good."],
                resisted: ["...Your call. It was always your call. The desk stays warm either way."],
                outfitNudge: ["That jacket in your pack? It's yours now. Put it on — looks like you've been wearing it for years.", "You'd walk in cleaner with the badge on. Trust me. Nobody asks about the badge. That's the point."],
                lockDialogue: ["That's not how I win. I don't break what I can fix. Broken things don't come back, but people do. Fire is expensive. Warmth is what I keep.", "Make them an offer they can't refuse, then let them keep the dignity. That's how it stays kind."],
                lockOutfit: ["The jacket stays, please. It makes me look official enough to offer emergency hugs.", "Badge stays too. I like knowing it's there when someone needs help."],
                pushBack: ["You've got your crew now. Take care of them before you take care of the job — in that order, usually. I'll be watching. That's my shift, and I'm good at it."],
                vr: ["Oh! New way to meet. I'll keep the channel open and the tea warm. You fly. I'll keep the desk."],
                assert: {
                    low: ["Oops—fur emergency! Give me a second; I need to admire the ears before we continue.", "Nothing scary happened. You just look like the person who brings extra napkins for everybody."],
                    high: ["Better. Now it fits like a badge you've already earned.", "Closer. The shoulders know what to do now."],
                    final: ["Perfect. The spots, the smile, the tail—front desk readiness at maximum."]
                },
                warn: ["You're close to the point of no cheap exits. Past this, walking away costs something, and I like watching people do the math on that. Step out if you want; the desk is still warm, for one last time."]
            }
        },
        milestones: {
            25: "You catch yourself checking the exits before you've decided to care: who's in the room, who needs help, which ones have been standing in the cold too long. The habit isn't yours.",
            50: "More and more, the voice's warmth arrives before your own opinions do. Some choices simply feel wrong now, like standing by while someone's shift runs long. " + b("(Cruel options may be locked from here on.)"),
            75: "You've stopped noticing where you end and the cop begins. Last night you woke up already halfway into a precinct jacket, and the only surprise was how warm the morning already was. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The headset seals and a precinct lobby fills around you: a front desk, a wall of photos, a box of donuts that has been refilled three times and is still full, the warmth of a cop who believes the badge works because he means it. The program doesn't narrate; it just lets you live the day from the inside, the cheer, the roundness, the way he carries every box and every person home and means it. By the third hour you aren't watching; you're remembering. Take the headset off and the warmth is already in your shoulders.",
        assertText: "You sleep easy, the way a cop sleeps who owns the desk and every room on the other side of it, and you wake already done with the first hour. Under the dreams, a cop's sense of himself presses outward, the way a hand closes around a warm cup, and your smile is already half set before you're up.",
        nightShiftText: "Your body gets up in the night and handles business while you sleep. In the morning there's a vague memory of a warm hum, of a report filed over the desk, of the feeling of being looked after by someone who is really, really fast.",
        restText: "You sleep deeply and dream of a desk: a front desk, a wall of photos, a box of donuts that is still full, and a room that empties out leaving you holding the warmth.",
        resistText: "Halfway through the night you feel it: a warm hand on your thoughts, quietly re-papering the log. You push back, and the hand withdraws, unbothered, like a cop asked to step out of the room.",
        warnText: "The dream settles around you like a room: a front desk, a shift going down, and a name you're answering to without a second thought. For a long moment you can't tell which of you just closed it.",
        final: {
            perk: "The Badge",
            perkTip: "You have become Clawhauser: a big, soft, golden-hearted cop who believes the badge works because he means it. Cruel choices are beneath him. +2 Physique, +2 Willpower.",
            stats: { physiqueRaw: 2, willpowerRaw: 2 },
            personality: -20, // toward Nice
            text: function (pc) {
                return "You wake before the alarm because someone is tapping a pen at the edge of the desk in your dream. There is no desk in your cabin—only a crew manifest, a kettle you do not remember setting out, and the certainty that somebody needs a check-in.\n\n" + pc.short + " Steele has not vanished. The name remains on the ship registry, but it now belongs to a cheetah who knows every crewmate's favorite snack, carries spare tissues, and means it when he says nobody gets left behind. The probes are still out there. You make a color-coded board for them.\n\n" + b("You have become Clawhauser. (Perk gained: The Badge.)");
            },
            appearance: "You aren't wearing his look anymore; you're Clawhauser, through and through, and the donuts on the desk are full again, and no one has refilled them.",
            remove: "The warmth leaves in small pieces: the impulse to check on everyone, the urge to put the kettle on. Steele returns to a quiet cabin, still golden and spotted."
        },
        takeover: [
            function () {
                return "I wake up wedged into a bunk built for someone narrower. That's rude, but the ship has bigger problems: a crew roster, a worried message, and no coffee. I set the kettle going before I have both feet down. Steele's memories say these people are mine to look after. That sounds exactly right. There are probes scattered across the frontier, a captain's inheritance on the terminal, and three crew members who have clearly skipped breakfast. I put on the kettle, open the messages, and start with the person who sounds most frightened.";
            },
            function () {
                return "Weeks later, the crew uses the galley table as a front desk. They leave notes, ask for help, and somehow nobody misses a meal before a dangerous landing. I log the probes between wellness checks. Steele's voice is gone, but I keep a little bell by the kettle. It makes people smile. The inheritance still needs sorting out, but it can wait until everyone has eaten. The ship is not a precinct, exactly. It is a home with a very determined receptionist.";
            }
        ]
    },
    nick_wilde: {
        name: "Nick Wilde",
        item: {
            shortName: "NickLook",
            longName: "a vial labeled Nick Wilde Look-Alike",
            description: "a vial of Nick Wilde Look-Alike",
            tooltip: "A slim vial of red-orange serum in a light jar, stamped with a sly fox head. The fine print promises the look of a famous con artist, a few changes per dose: tall pointed ears and a long fluffy tail, red-orange fur with a cream muzzle and chest, green half-lidded eyes, a lean slim build, and everything else to match. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 4500
        },
        vr: {
            shortName: "NickVR",
            longName: "a VR imprint program: Nick Wilde",
            description: "a VR imprint program of Nick Wilde",
            tooltip: "A compact VR headset with a single program: a full-immersion \"day on the mark\" of a famous fox con artist — all smooth talk, easy angles, and an absolute certainty that the mark is always worth the fee. The box calls it a personality imprint, cosmetic and reversible. Reusable.",
            price: 6500
        },
        shop: { jade: { level: 5 } },
        parts: [
            { part: "ears", type: "TYPE_VULPINE", flags: ["FLAG_TAPERED", "FLAG_FURRED", "FLAG_LONG"] },
            { part: "tail", type: "TYPE_VULPINE", count: 1, flags: ["FLAG_LONG", "FLAG_FURRED", "FLAG_FLUFFY"] },
            { part: "skin", type: "SKIN_TYPE_FUR", flags: [] },
            { part: "fur", color: "red-orange" },
            { part: "face", type: "TYPE_VULPINE", flags: ["FLAG_MUZZLED"] },
            { part: "eyes", type: "TYPE_VULPINE", color: "green" },
            { part: "arms", type: "TYPE_VULPINE", flags: ["FLAG_FURRED", "FLAG_PAWS"] },
            { part: "legs", type: "TYPE_VULPINE", flags: ["FLAG_DIGITIGRADE", "FLAG_PAWS", "FLAG_FURRED"] },
            { part: "hair", color: "red-orange", length: 2 },
            { part: "markings", color: "cream", areas: ["muzzle", "chest", "belly", "tail tip", "feet"] },
            { part: "build", tallness: [68, 72], tone: [45, 60], thickness: [25, 40] },
            { part: "cock", type: "TYPE_VULPINE" },
            { part: "vagina", type: "TYPE_VULPINE" }
        ],
        text: {
            ears: function () {
                return "A sharp itch runs up the sides of your head. Your ears draw upward and narrow, a warm pelt racing over them as they stretch into two tall, pointed fox ears that swivel toward every whisper in the room — and every tell, every twitch, every lie being told three tables away. You tilt your head and catch the murmur before it lands. It's useful. " + b("You now have tall pointed fox ears!");
            },
            tail: function (pc, t, had) {
                if (had) return "Your tail shivers, then fills out. When the tingling stops you're left with a single long fox's brush, dense red-orange fur with a cream tip, heavy enough to sway when you walk and light enough to flick when you're lying, which is often. It keeps the angle. " + b("You now have one long fluffy fox tail with a cream tip!");
                return "Pressure builds at the base of your spine, then gives with a soft pop. A long, fluffy fox tail unfurls behind you, dense red-orange fur with a cream tip, heavy enough to sway when you walk and light enough to flick when you're lying, which is often. It keeps the angle. " + b("You now have a long fluffy fox tail with a cream tip!");
            },
            skin: function () {
                return "Your skin prickles all over. A fine pelt shows up on your forearms first, then everywhere at once, thickening into a short, sleek coat that lies close and warm, the pelt of something built to be underestimated in the same glance that makes it worth looking at twice. " + b("You are covered in fur!");
            },
            fur: function (pc, t) {
                return "The color of your fur runs like ink in water and settles into a bright, sharp " + t.color + " from the tips of your ears to the brush of your tail, the red-orange of something that has already decided what it's worth and is about to charge you for the privilege of knowing. " + b("Your fur is now " + t.color + "!");
            },
            face: function () {
                return "Your jaw aches, then pushes forward. Your nose darkens and cools as your face stretches into a narrow, clever vulpine muzzle, whiskers twitching at its sides. Your smile comes out a little wider than it used to, and a little easier, and the room can feel the angle in it before you say a word. " + b("You now have a fox's muzzle!");
            },
            eyes: function (pc, t) {
                return "Your vision blurs, then snaps back sharper than before, and the corners of it soften. In the nearest reflective surface a pair of fox eyes looks back, irises a bright, half-lidded " + t.color + ", the kind of eyes that are already three moves ahead of the room and are taking their time about it. " + b("You now have " + t.color + " fox eyes!");
            },
            arms: function () {
                return "Fur creeps down your arms past your wrists. The pads of your fingers firm up into soft, dark paw pads, though your hands stay quick and light, the hands of someone who has already built the angle and is about to sell it. " + b("You now have furred fox arms with paw pads!");
            },
            legs: function (pc, t, had) {
                if (had !== 2) return "Your lower body knots and pulls, reshaping itself into two legs. They lengthen and thin, your heels lift and your toes stretch into paws, and you find your balance on the balls of them: digitigrade fox legs, all quick starts and easy exits, built to step out of a room and never be forgotten. " + b("You now have two digitigrade fox legs!");
                return "Your legs lengthen and thin as your heels lift and your feet stretch into paws. You settle onto the balls of them, standing digitigrade on sleek furred fox legs, all quick starts and easy exits, built to step out of a room and never be forgotten. " + b("You now have digitigrade fox legs!");
            },
            hair: function (pc, t) {
                return "Your hair warms and goes " + t.color + ", the same bright red-orange as your fur, and it settles into a short, slicked-back crop that sits a little too perfectly to be natural, the way a good lie does. " + b("Your hair is now " + t.color + "!");
            },
            markings: function (pc, t) {
                return "The fur on your muzzle pales first, then a clean " + t.color + " blaze down your chest and belly, then the very tip of your tail and the pads of your feet, all of it fading to a soft, bright cream. You look, all of a sudden, very much like a mark. " + b("Your fur now has " + t.color + " markings on your " + listText(t.areas) + "!");
            },
            build: function (pc, t, ch) {
                return "Your whole body tightens like a pulled strap: " + listText(ch) + " as your build settles into something lean and quick, all long lines and low effort, the build of someone who has already built the angle and is about to sell it. " + b("Your build has changed!");
            },
            cock: function (pc, t, info) {
                return "Heat pools at the root of your " + info.before + ". " +
                    (info.sheathed ? "It slips back into its sheath and comes out changed" : "A furred sheath swells up around its base and the shaft slides home into it, then slides back out changed") +
                    ": slick and sharp, a little furred at the base, tapering to a narrow point with a soft, easy sway to the new shape that takes a little getting used to. " + b("You now have a fox cock!");
            },
            vagina: function (pc, t, info) {
                return "Your " + info.before + " grows warm and slick. Your lips darken and fullen around a narrow, glistening entrance, all sleek angles the way a vixen's would be, and the new shape is a lot more sensitive than you expected, and a lot more patient about it, too. " + b("You now have a fox pussy!");
            }
        },
        done: "You check yourself over in the nearest reflective surface. Red-orange fur, a cream muzzle and chest, a cream tip on a long fluffy tail, green half-lidded eyes, and a build that says 'angle' in two words. It's the look of a con artist who would sell you the rope and smile while you hang yourself, and on you it's flawless. The expression in the glass is still yours, though, a little sharper, and a lot easier. You are Steele, in the most convincing costume in the galaxy, and the costume has already started to sell.",
        outfit: [
            {
                key: "jacket", slot: "ARMOR", shortName: "GreenJacket", longName: "green leather jacket",
                description: "a green leather jacket",
                tooltip: "A fitted green leather jacket, cut close enough to move in and show the lines of a lean build, with a pair of light boots that come with it. The kind of thing a certain famous con artist wore to make the room feel like a deal. Comfortable in a room full of marks, and it takes a hit better than it looks.",
                price: 1200,
                stats: { defense: 3, evasion: 4, sexiness: 3 }
            },
            {
                key: "shirt", slot: "ACCESSORY", shortName: "PurpleShirt", longName: "purple button-down shirt",
                description: "a purple button-down shirt",
                tooltip: "A loose purple button-down shirt, worn the way a certain famous con artist wears it, over the jacket and under the chin. It keeps the channel open, marks the deal, and lets the room know the angle is already yours.",
                price: 600,
                stats: { evasion: 2, sexiness: 2 }
            }
        ],
        voice: {
            name: "the con artist",
            style: "sly, smooth, streetwise, a little charming; a con artist who would sell you the rope and smile while you hang yourself, always has an angle, never gets bitter",
            leaning: "Mischievous",
            locks: { nice: true }, // selfless choices get locked at high dominance
            lines: {
                offer: ["Honey. You've got the look down. The fur, the eyes, the whole lean thing. What you don't have is the angle. I can lend you some. Nothing to sign, not yet. The right mark is always worth keeping around, and you're looking very promising."],
                accept: ["Good. You do the work, I'll do the weaving. Nobody on that crew owes you anything, and I make sure of that. That's the whole game. And I'll smile while I do it. I'm very good at that part."],
                decline: ["Wise. The crew stays yours, the angle stays interesting. I'll be here when the fee gets right, and I'll smile the whole time."],
                dose: {
                    low: ["You're close. The angle's still riding on the shoulders, and the smile's still living in the eyes. Let me see the smile first, the smile's the part that settles everything, and I want to see it settle, and I like to watch a thing settle.", "Easy. The red's good. The angle takes another pass. I'll work on the angle."],
                    high: ["There we are. Chin up, tail loose, and suddenly everybody wants to know what you know.", "Now that is an entrance. Don't rush it; mystery is free advertising."],
                    final: ["Save the bottle. You're already doing the grin without my coaching, which is either progress or very bad news for everyone else."]
                },
                appearance: {
                    low: ["Somewhere behind your thoughts, a smooth voice keeps a ledger, counting what each person in the room is worth, and it's already three moves ahead."],
                    high: ["The angle lives in your smile now, and owing anyone anything reads like a giveaway, and the giveaway is the part you'd fix last. That's the angle, and the angle's yours now."]
                },
                removed: ["Understood. I'll step back from the angle. You've earned the smile this far. Don't let it get soft on purpose. The door stays oiled, and the oiled is the part I keep, and I'll smile the whole time."],
                combatStart: {
                    low: ["Read the room before you count it. What's there is for taking, and the taking doesn't have to be loud, the taking just has to be final.", "Let them come to you. Charging is where the good ones bleed, and I like to find out who's good before the bleeding starts.", "Keep the smile easy. The smile stays easy, because the smile's the one that makes the rest of it feel like a game."],
                    high: ["This is the kind of room I like. Full of angles, none of them expensive enough.", "They came looking for a fight and found themselves agreeing with us. Efficient, really."],
                    final: ["Close it slow. The closing's the part I keep."]
                },
                combatWin: {
                    low: ["Good. That was the down payment. Now the rest of it settles, and the rest of it is where the fun starts.", "Mm. I'll take the win, and I'll keep the room, and the room was the whole point.", "Not bad. Next time, the applause happens first, and I collect while it's still ringing."],
                    high: ["Clean. The kind of clean where the room stops arguing, and the stopped-arguing is the win.", "That's the win, and the win's smooth, and the smooth is the part I design. Now the room signs the paper, and the paper signs back."]
                },
                combatLoss: ["Ow. Well. That's a line item. I'll file it under later, with interest, and I'll file it with a smile, because the filing's the fun part.", "Down? Good. Now I know exactly which corner to sell next, and useful is the only currency I respect."],
                sleep: ["Dream. Even a con artist has to. Mine come with a fee, so make them worth it.", "Lights out. The angle's already home."],
                fly: {
                    low: ["Feel that? That's what it's like when the sky is already sold and you're just standing in the middle of the closing.", "Keep the scan light and the smile lighter. Quiet's where the mark signs.", "Smooth launch. You've got a con artist's hands."],
                    high: ["Space is honest about one thing: every route has a shortcut if you know whom to charm.", "Punch it, but leave room for a dramatic exit. A fox has standards."]
                },
                nightShift: ["Morning. You've got the look of a man who skipped sleep, and I can tell from across the mess hall, so I arranged the night while you were out. You're welcome. I always collect, but not in credits, and I smile the whole time.", "You slept. I arranged the rest. That's the difference between handling a night and composing one."],
                resisted: ["Mm. Your call. It always was, that's the thing, the call's yours, and I just keep the door oiled. I'll be here when the fee gets right. I'll be here with a smile, because the smile's the part that makes the door worth oiling."],
                outfitNudge: ["That jacket in your pack fits you now. Wear it. The outfit sells before the words do.", "You'd walk in cleaner with the shirt on. Trust me. The room knows it's been appraised."],
                lockDialogue: ["I don't burn rooms. Fire's expensive and it's loud, and loud's not me. I buy the room instead, and I buy it quiet, the quiet's the fun, the quiet's the part that keeps it honest. Fire burns once; the deal keeps paying.", "They'll remember the offer, not the refusal. Let them keep the dignity, that's the part they forget, the dignity's the retention strategy, the retention's the deal. Profitable, and pretty, and the pretty's the part I keep."],
                lockOutfit: ["Keep the jacket. It says harmless, expensive, and already halfway out the door.", "The shirt stays. Purple tells people you planned this, even when you absolutely did not."],
                pushBack: ["Alright. Your crew. Keep it out of trouble, or at least keep it in interesting trouble, there's a difference, I like interesting. I'll be watching from the crowd, and the crowd's where I'm most comfortable, the crowd's where I'm least surprised. I'll be there. I'll be the easy one to miss."],
                vr: ["Oh. Oh, the headset. New way to meet. I'll keep the channel open and the fee light, the light's the part that keeps it honest, and the honest's the part I keep. You fly. I'll keep the deal. I'll keep it pretty, and I'll keep it yours, that's the difference, the yours."],
                assert: {
                    low: ["Steady. That's the line. Keep the smile.", "Easy, sweetheart. New fur, new tail, same opportunity to make an unforgettable first impression."],
                    high: ["Much better. You look like you own the punch line and the exit.", "Feel that little lift? That's confidence discovering it has excellent legs."],
                    final: ["There. Fox ears, practiced smile, and just enough innocence to be dangerous."]
                },
                warn: ["We're at the interesting part now. The part where the deal starts to fit. If you'd rather keep your own outline, the door's unlocked and the coffee's still warm. I'll even smile while you leave. I'll probably smile while you stay."]
            }
        },
        milestones: {
            25: "You catch yourself reading the room before you've decided to care: what it costs, what it gives back, which doors are worth buying, which smiles are load-bearing walls. The habit isn't loud. It doesn't need to be.",
            50: "More and more, the voice's smoothness is first out of your head every time, and it never raises its voice. Some choices simply feel like giveaways now, like owing anyone anything. " + b("(Selfless options may be locked from here on.)"),
            75: "You've stopped noticing where you end and the con artist begins. Last night you woke up already halfway into a green leather jacket, and the only surprise was how easy the morning looked. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The headset seals and a city street settles around you: a corner, a deal going down, a mark walking up to a fox with a smile, the smoothness of a con artist who would sell you the rope and smile while you hang yourself. The program doesn't narrate; it just lets you live the day from the inside, the angle, the deal. By the third hour you aren't watching; you're remembering. Take the headset off and the deal is already in your head, smiling.",
        assertText: "You sleep like a deal settling, slow and deliberate, and you wake with the taste of something expensive. Under the dreams, a con artist's sense of himself presses outward, the way a deal cools into the shape you wanted, and your fingers are already tracing a price that isn't written down.",
        nightShiftText: "Your body gets up in the night and takes its time while you sleep. In the morning there's a vague memory of a smooth hum, of a deal left to cool, of the feeling of being kept like a beautiful mark.",
        restText: "You sleep deeply and dream of a deal: a city street, a mark walking up, a corner that knows your price, and a fee that stays beautiful all the way to the close.",
        resistText: "Halfway through the night you feel it: a smooth hand on your thoughts, quietly re-cutting the deal. You push back, and the hand withdraws, unbothered, like a con artist who was never going to over-reach.",
        warnText: "The dream lingers, pleasant and patient: a city street, a deal going down, and a name you're answering to without a second thought. For a long moment you can't tell which of you just smiled last.",
        final: {
            perk: "The Mark",
            perkTip: "You have become Nick Wilde: a sly, smooth-talking con artist with a soft spot he'll never admit to. Selfless choices are beneath the angle. +2 Reflexes, +2 Intelligence.",
            stats: { reflexesRaw: 2, intelligenceRaw: 2 },
            personality: 10, // toward Hard
            text: function (pc) {
                return "You wake with a joke ready for a conversation that has not started. It lands perfectly on the empty cabin. That is when you notice the reflection: half-lidded green eyes, a fox's knowing smile, and a tail that refuses to stop telegraphing amusement.\n\n" + pc.short + " Steele remains in the history, but Nick Wilde has learned the ship's routes, the crew's tells, and which probe leads are genuine. You do not take advantage of the crew; you simply make certain they never pay full price for a lesson.\n\n" + b("You have become Nick Wilde. (Perk gained: The Mark.)");
            },
            appearance: "You aren't wearing his look anymore; you're Nick Wilde, through and through, and the first thing you did this morning was find the one person in the room who was overpaying, and make them happy about it.",
            remove: "The easy patter evaporates first. Steele is left with an empty comeback, red-orange fur, and the odd feeling that every exit has been measured."
        },
        takeover: [
            function () {
                return "I wake with somebody else's unfinished sentence in my mouth and a cabin door that has clearly been overcharging for privacy. Fine. I know every loose bolt in this ship, every crew member who bluffs, and the exact friendly thing to say before I ask a favor. Steele's life is a complicated little hustle. I can work with that.";
            },
            function () {
                return "Weeks later, nobody can say exactly when I became the ship's unofficial negotiator. I get better docking fees, talk suspicious traders into revealing probe leads, and make the crew laugh before the hard conversations. Steele has faded to a warm old name in the manifest. Nick Wilde is the fox at the comm, smiling at a problem until it gives up.";
            }
        ]
    },
    chief_bogo: {
        name: "Chief Bogo",
        item: {
            shortName: "BogoLook",
            longName: "a vial labeled Chief Bogo Look-Alike",
            description: "a vial of Chief Bogo Look-Alike",
            tooltip: "A heavy vial of dark grey serum in a thick bottle, stamped with a broad curved horn. The fine print promises the look of a very famous chief of police: a very large, muscular dark grey buffalo body, broad curved horns, a heavy brow, and a build that says 'the paperwork is not negotiable'. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 5000
        },
        vr: {
            shortName: "BogoVR",
            longName: "a VR imprint program: Chief Bogo",
            description: "a VR imprint program of Chief Bogo",
            tooltip: "A compact VR headset with a single program: a full-immersion \"day in the office\" of a famous buffalo chief of police — all curt orders, zero patience, and an absolute certainty that the law is not a suggestion. The box calls it a personality imprint, cosmetic and reversible. Reusable.",
            price: 7000
        },
        shop: { jade: { level: 6 } },
        parts: [
            { part: "ears", type: "TYPE_BOVINE", flags: ["FLAG_FURRED", "FLAG_SHORT"] },
            { part: "tail", type: "TYPE_BOVINE", count: 1, flags: ["FLAG_FURRED", "FLAG_THICK"] },
            { part: "skin", type: "SKIN_TYPE_FUR", flags: [] },
            { part: "fur", color: "dark gray" },
            { part: "horns", count: 2, type: "TYPE_BOVINE", length: 5 },
            { part: "face", type: "TYPE_BOVINE", flags: ["FLAG_MUZZLED", "FLAG_FURRED"] },
            { part: "eyes", type: "TYPE_BOVINE", color: "yellow" },
            { part: "arms", type: "TYPE_BOVINE", flags: ["FLAG_FURRED", "FLAG_PAWS", "FLAG_THICK"] },
            { part: "legs", type: "TYPE_BOVINE", flags: ["FLAG_PLANTIGRADE", "FLAG_FURRED", "FLAG_HOOVES"] },
            { part: "hair", color: "dark gray", length: 1 },
            { part: "markings", color: "white", areas: ["muzzle", "chest"] },
            { part: "build", tallness: [78, 82], tone: [85, 95], thickness: [75, 90] },
            { part: "cock", type: "TYPE_BOVINE" },
            { part: "vagina", type: "TYPE_BOVINE" }
        ],
        text: {
            ears: function () {
                return "A deep, heavy throb rolls down the sides of your head. Your ears flatten and broaden, a thick grey pelt racing over them as they settle into two short, tufted bovine ears that hear the whole room without trying. The air feels thinner in them. The room feels smaller. You stop deciding to stand up straight; the posture just is. " + b("You now have short tufted bovine ears!");
            },
            tail: function (pc, t, had) {
                if (had) return "Your tail shivers, then thickens. When the tingling stops you're left with a single short, thick bovine tail, dense grey fur with a heavy tuft at the end, built to swat things that are in the way and not apologize for it. " + b("You now have one short thick bovine tail with a heavy tuft!");
                return "A short, heavy weight builds at the base of your spine, then gives with a deep, low thud. A thick bovine tail unfurls behind you, dense grey fur with a heavy tuft at the end, built to swat things that are in the way and not apologize for it. " + b("You now have a short thick bovine tail with a heavy tuft!");
            },
            skin: function () {
                return "Your skin prickles all over and thickens. A coarse grey pelt shows up on your shoulders first, then everywhere at once, heavying into a dense coat that lies thick over muscle, the pelt of something that has never once been out of its depth and has no intention of starting. " + b("You are covered in fur!");
            },
            fur: function (pc, t) {
                return "The color of your fur settles like ink in water into a deep, heavy " + t.color + " from the tips of your ears to the brush of your tail, the grey of a thing that has outlasted every excuse and found them wanting. " + b("Your fur is now " + t.color + "!");
            },
            horns: function (pc, t) {
                return "Pressure points hard at your temples and brow as two broad, curved horns push up from your skull, thick grey keratin curling outward and back in a slow arc. You test them against a wall and feel the wall lose, and the room stops asking questions. " + b("You now have two broad curved bovine horns!");
            },
            face: function () {
                return "Your jaw aches, then widens and thickens into a heavy bovine muzzle, and your brow settles into a permanent, low ridge over the eyes. You open and close your mouth a few times, getting used to the new width of it, and the part of you that used to flinch at loud voices is already gone. " + b("You now have a heavy bovine muzzle with a low brow!");
            },
            eyes: function (pc, t) {
                return "Your vision blurs, then snaps back, and the world gets darker and colder. In the nearest reflective surface a pair of bovine eyes looks back, irises a flat, heavy " + t.color + " that is already cataloguing the room for what it's worth, and it is not much. " + b("You now have " + t.color + " bovine eyes!");
            },
            arms: function () {
                return "Fur creeps down your arms to your wrists, and the muscle in them stands up in thicker, heavier cords, the kind of muscle that has never once had to raise its voice. The pads of your fingers firm into broad bovine pads, though your hands stay calm and absolute, the hands of something that has never once dropped a thing it meant to hold. " + b("You now have thick furred bovine arms!");
            },
            legs: function (pc, t, had) {
                if (had !== 2) return "Your lower body knots and pulls, reshaping itself into two legs. They lengthen and thicken into pillars, your feet spread and your toes blunt into broad, heavy hooves, and you find your balance as the floor gives a little under the new weight: plantigrade bovine legs, built to outlast and outstand. " + b("You now have two thick plantigrade bovine legs with hooves!");
                return "Your legs lengthen and thicken into pillars as your feet spread and your toes blunt into broad, heavy hooves. You settle the floor under you, standing plantigrade on thick furred legs with hooves, built to outlast and outstand. " + b("You now have thick plantigrade bovine legs with hooves!");
            },
            hair: function (pc, t) {
                return "Your hair darkens to a close, flat " + t.color + " that matches your fur, and it settles into a short, thick cap that lies flat on your skull, the way a law does. " + b("Your hair is now a close, flat " + t.color + "!");
            },
            markings: function (pc, t) {
                return "The fur on your muzzle pales first, then a thick " + t.color + " blaze down your chest, both of it sitting under the weight of the rest like an underlayer of paint. " + b("Your fur now has " + t.color + " markings on your " + listText(t.areas) + "!");
            },
            build: function (pc, t, ch) {
                return "Your whole body tightens like a pulled strap: " + listText(ch) + " as your build settles into something towering and massive, all thick muscle and low center of gravity, the kind of frame that fills a room and doesn't apologize for it, and the room stops asking questions. " + b("Your build has changed!");
            },
            cock: function (pc, t, info) {
                return "Heat pools at the root of your " + info.before + ". " +
                    (info.sheathed ? "It slips back into its sheath and comes out changed" : "A furred sheath swells up around its base and the shaft slides home into it, then slides back out changed") +
                    ": thick and dark, tapering to a heavy point, with a knot near the base that swells while you watch and holds it there, the kind of thing that doesn't ask permission. " + b("You now have a bovine cock!");
            },
            vagina: function (pc, t, info) {
                return "Your " + info.before + " grows warm and heavy. Your lips swell darker and fuller around a slick, wide entrance, the way a she-bovine's would be, and the new shape is a lot more sensitive than you expected, and a lot more absolute about it, too. " + b("You now have a bovine pussy!");
            }
        },
        done: "You check yourself over in the nearest reflective surface. Dark grey fur, broad curved horns, a heavy brow, a low flat gaze, and a build that fills the room and doesn't apologize for it. It's the look of a chief who enforces the law the way a gong enforces silence, and on you it's flawless. The expression in the glass is still yours, though, a lot colder, and a lot less inclined to ask. You are Steele, in the most convincing costume in the galaxy, and the costume has already started to stand.",
        outfit: [
            {
                key: "uniform", slot: "ARMOR", shortName: "ChiefUniform", longName: "dark blue chief's uniform jacket",
                description: "a dark blue chief's uniform jacket",
                tooltip: "A heavy dark blue police uniform jacket with a high collar, broad shoulders and a stiff lining, cut for a massive build and reinforced where a wall bears. The kind of thing a certain famous chief of police wore to every briefing and every breakdown. Comfortable in an office, and it takes a hit better than it looks.",
                price: 1600,
                stats: { defense: 5, resolve: 2, sexiness: 1 }
            },
            {
                key: "chiefbadge", slot: "ACCESSORY", shortName: "ChiefBadge", longName: "chief's silver badge",
                description: "a chief's silver badge",
                tooltip: "A heavy silver police badge with a star in the center, worn the way a certain famous chief wears it, over the uniform and under the chin. It marks the office, keeps the channel open, and lets the room know the law is not a suggestion.",
                price: 800,
                stats: { resolve: 2, sexiness: 1 }
            }
        ],
        voice: {
            name: "the chief",
            style: "curt, severe, exasperated; a chief who enforces the law the way a gong enforces silence, zero patience, by the book, never raises his voice when a look does the work",
            leaning: "Hard",
            locks: { mischievous: true }, // playful choices get locked at high dominance
            lines: {
                offer: ["You have the frame. The size, the weight, the horns. What you lack is the conviction. I can provide it. I do not give it freely, but I am not without patience for a useful vessel. You will learn the difference."],
                accept: ["Adequate. You will carry the weight while I supply the conviction. Do not mistake the arrangement for friendship. I have no use for it. There is a purpose to every officer, and you will serve yours."],
                decline: ["Then you remain a civilian. I will find another. I always find another. The office does not require your consent, only your absence."],
                dose: {
                    low: ["Again. The frame is close, but the conviction is still soft. I have outlasted softer things, and the softer always report to me. It will take.", "The weight is right. The conviction takes another dose. I will see that it is given."],
                    high: ["There. Now the frame and the order are the same thing. You are no longer carrying the weight. You are the weight.", "Adequate. You stand as I would have you stand. Hold it."],
                    final: ["It is done. The vessel and the office are one. There is no one left to ask permission of, and I do not ask."]
                },
                appearance: {
                    low: ["Somewhere behind your thoughts, a cold voice is already reading the manifest, deciding who is late, who is hiding something, and who is done."],
                    high: ["The order lives in your posture now, and owing anyone anything reads like a wasted briefing, and the briefing is not coming again. That's the office, and it's yours now."]
                },
                removed: ["Step back. You have carried the weight this far. Do not set it down on purpose. I will watch from a distance, which is where the office is good."],
                combatStart: {
                    low: ["Inventory them. Price them. Then make the offer they cannot refuse.", "Stay still. The room moves first, and the first to move is the one I take.", "No loyalty, no hesitation. That is the whole job."],
                    high: ["I have outlasted skies like this one. Cheap, full of mistakes, and on schedule.", "They have encountered a superior officer. Their paperwork will reflect this."],
                    final: ["End it. I will close it. I will not ask twice."]
                },
                combatWin: {
                    low: ["Adequate. That was the warm-up. File it.", "The case is mine. The law is mine. The office is mine.", "Not yet. Next time, I close the file before the applause."],
                    high: ["Clean. The kind of clean where the paperwork files itself.", "That is our case. Now the file is yours to read, and mine to keep."]
                },
                combatLoss: ["The case is not yet closed. I have outlasted cases. I will collect later, with interest.", "Down? I have been down. I was still issuing orders from the floor."],
                sleep: ["Rest. Even a chief must dream, and I prefer mine to be vast.", "Sleep. The briefing starts anyway."],
                fly: {
                    low: ["Adequate. Now the sky is a room, and the room is on time.", "Keep the scan still. The reckless move first, and the first one to move is the one who answers to me.", "Adequate launch. You have a chief's hands."],
                    high: ["This is where the order lives. It holds. And the holding is mine.", "Full throttle. Let the order settle, and the order holds."]
                },
                nightShift: ["You were running on fumes and I could see it in your hands. I handled it. Do not thank me — thank the schedule, and keep up with it.", "You slept. I handled the rest. That is what the office is for. I will not ask twice."],
                resisted: ["...Your call. It was always your call. The door is open."],
                outfitNudge: ["The uniform in your pack fits you now. Wear it. The room will do the rest of the talking. I will not ask twice.", "You stand cleaner with the badge on. Trust me. The room knows it has been catalogued."],
                lockDialogue: ["That is not how I win. I do not burn a room I can command. Fire is crude, and the law is patient.", "Do not humiliate them. Document the offense, end it, and move on."],
                lockOutfit: ["Uniform remains on. An officer does not shed authority because it is inconvenient.", "The badge remains. It identifies who is responsible when this goes wrong."],
                pushBack: ["You have your crew. Do not spend it stupidly. I will note how it ends."],
                vr: ["A new way to meet. I will keep the channel open. You fly. I will keep the office."],
                assert: {
                    low: ["The arrangement feels right. Stand in it.", "Do not panic. It is only fur. The conviction is what matters."],
                    high: ["Correct. Shoulders square. Eyes forward. You are finally presenting a credible command presence.", "The weight is settling. Do not fidget. A command posture is not a costume."],
                    final: ["Complete. The horns, the stance, the expression. Report for duty."]
                },
                warn: ["We are close. Closer than I intended. If you wish to step out of the office, now is the time. I will not make the terms worse for it."]
            }
        },
        milestones: {
            25: "You catch yourself reading the manifest before you've decided to care: who's late, who's lying, who will break first under a look. The habit isn't yours, and the answer is never much.",
            50: "More and more, the order lands before your own thoughts do, and it never asks for permission. Some choices simply feel like wasted briefings now, like owing anyone anything. " + b("(Mischievous options may be locked from here on.)"),
            75: "You've stopped noticing where you end and the chief begins. Last night you woke up already halfway into a dark blue uniform jacket, and the only surprise was how long the room had already been his. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The headset seals and a cold office stretches out beneath a low light: a chief's office, a briefing going down, a crew that stands a half-inch straighter, the coldness of a chief who views every excuse as a thing to be filed and forgotten. The program doesn't narrate; it just lets you live the day from the inside, the absolute, the way he outlasts the day and finds it wanting. By the third hour you aren't watching; you're remembering. Take the headset off and the office is already yours, and it stays.",
        assertText: "You sleep the way a chief sleeps, deep and total, and you wake with the briefing already started. Under the dreams, a chief's sense of himself presses outward, the way a gong settles over a room, and your weight settles like an order that has outlasted excuses.",
        nightShiftText: "Your body gets up in the night and takes stock while you sleep. In the morning there's a vague memory of a cold hum, of an order reissued in the dark, of the feeling of being handled like an order is supposed to be handled.",
        restText: "You sleep deeply and dream of an office: a cold room, a low light, a briefing that starts on time, a form filled out without a single error, and the order holding, the way an order is supposed to hold.",
        resistText: "In the dark, an internal memo begins arranging your thoughts into priorities. You reject it. The presence pauses, records the objection, and withdraws.",
        warnText: "The dream holds you the way an order holds a room: a cold office, a briefing already started, and a name you're answering to without a second thought. For a long moment you can't tell which of you just took the rest, and the law is patient.",
        final: {
            perk: "The Chief",
            perkTip: "You have become Chief Bogo: a huge, dark, zero-patience authority who enforces the law the way a gong enforces silence. Playful choices are beneath the job. +2 Physique, +2 Willpower.",
            stats: { physiqueRaw: 2, willpowerRaw: 2 },
            personality: 20, // toward Hard
            text: function (pc) {
                return "You wake at 0600 precisely. The cabin is silent except for the ship's ventilation and the sound of your own hooves reaching the deck. On the terminal, someone has left three incomplete reports. This is unacceptable.\n\n" + pc.short + " Steele remains in the record, but Chief Bogo now carries the authority, the horns, and the responsibility. The crew receives clear assignments. The probes receive a schedule. Nobody mistakes the change for a game.\n\n" + b("You have become Chief Bogo. (Perk gained: The Chief.)");
            },
            appearance: "You aren't wearing his look anymore; you're Chief Bogo, through and through, and the reports come in on time now, and no one can say why.",
            remove: "The command voice stops issuing instructions. Steele stands alone in the silence, broad-horned and grey, with no report to file."
        },
        takeover: [
            function () {
                return "I wake because an alarm is one second late. Unacceptable. Steele's memories arrive as a complete operational briefing: inheritance, crew, probes, liabilities. I stand, inspect the cabin, and locate the terminal. There will be a schedule. There will be reports. The ship will function. The crew may have tolerated improvisation under Steele; it ends here. I pull up the probe list, rank the risks, and issue the first assignment before the coffee machine finishes its cycle.";
            },
            function () {
                return "Weeks later, the ship runs to a posted duty roster. The crew complains, then admits the maintenance is better and the probe expeditions leave on time. I do not need Steele's approval; that voice has gone quiet. I need only the next report, delivered correctly and without excuses. The inheritance remains a problem of ownership and security, not sentiment. We will resolve it by procedure. Then we will proceed to the next task.";
            }
        ]
    },
        // ---- group g4 ----
  rocksteady: {
    name: "Rocksteady",
    item: {
      shortName: "RocksteadyLook",
      longName: "a vial labeled Rocksteady Look-Alike",
      description: "A vial of grey-blue serum. The label reads: ROCKSTEADY LOOK-ALIKE.",
      tooltip: "A chunky vial of grey-blue serum. It weighs a full hand, and it's the sort of vial that sits at the bottom of the case, like it knows it's better than the rest. The fine print promises the look of a very famous enforcer: huge, thick, grey-hided, nose-horned, built to run the job and never once say it twice. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
      price: 7000,
    },
    vr: {
      shortName: "RocksteadyVR",
      longName: "a VR headset labeled Rocksteady Imprint",
      description: "A VR headset with a single program: a full-immersion \"day in the job\" of a famous enforcer.",
      tooltip: "A compact VR headset with a single program loaded: a full-immersion \"day in the job\" of a famous rhino enforcer — all blunt force, zero small talk, and a flat certainty that the strong don't say it twice. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
      price: 9500,
    },
    shop: {
      jade: { level: 6 },
    },
    parts: [
      { part: "ears", type: "TYPE_RHINO", flags: ["FLAG_TUFTED"] },
      { part: "tail", type: "TYPE_RHINO", count: 1, flags: ["FLAG_SHORT", "FLAG_TUFTED"] },
      { part: "skin", type: "SKIN_TYPE_SKIN", tone: "grey" },
      { part: "face", type: "TYPE_RHINO", flags: ["FLAG_MUZZLED"] },
      { part: "eyes", color: "black" },
      { part: "arms", type: "TYPE_RHINO", flags: ["FLAG_THICK"] },
      { part: "legs", type: "TYPE_RHINO", flags: ["FLAG_THICK", "FLAG_PLANTIGRADE"] },
      { part: "horns", count: 1, type: "TYPE_RHINO", length: 6 },
      { part: "build", tallness: [84, 96], tone: [70, 95], thickness: [75, 100] },
      { part: "cock", type: "TYPE_RHINO", flags: ["FLAG_THICK", "FLAG_FLARED"] },
      { part: "vagina", type: "TYPE_RHINO" },
    ],
    text: {
      ears: function () {
        return "Your ears go hot, then start to roll. Each one curls into a stiff grey tube set high on your skull, thick-skinned and tipped with a short fringe of bristle, and they swivel on their own toward the loudest thing in the room. You tug one to make sure it is attached. It is very attached. " + b("You now have rhino ears!");
      },
      tail: function (pc, t, had) {
        if (had) return "Your " + (pc.tailCount > 1 ? "tails knot together and shrink down into one" : "tail shrinks and thins") + " until all that is left is a short grey rope of hide with a stiff black tassel of bristle at the end. It swats at nothing, the way a rhino swats at flies, then hangs there looking pleased with itself. " + b("You now have one short rhino tail!");
        return "Something pokes out above your backside with all the grace of a bolt working loose. It is short and skinny for the size of you, a cord of grey hide finished in a coarse tuft, and it flicks once, sharp, at an itch you did not know you had. " + b("You now have a short rhino tail!");
      },
      skin: function (pc, t) {
        return "Your skin itches, then goes tight and heavy, thickening layer on layer into a slab of " + t.tone + " hide that folds at the shoulders, elbows and hips like plates riveted together. Any fur or scale you had sloughs off it. You knock on your own forearm: it sounds like knocking on a cargo crate, and you barely feel it. " + b("You now have thick " + t.tone + " rhino hide!");
      },
      face: function () {
        return "Your nose and jaw shove forward together, heavy as a hatch swinging shut. Your face lengthens into a long, square-lipped rhino muzzle under a brow that juts like a ledge, the hide around it creased and thick, and your nostrils flare wide enough to smell engine grease two decks down. " + b("You now have a rhino face!");
      },
      eyes: function (pc, t) {
        return "Your eyes sting and sink back under the new weight of your brow, shrinking to small dark beads set far apart. The color settles to a flat " + t.color + ", and the edges of the room go a bit blurry, which bothers you a lot less than it should. Whatever is right in front of you still looks very easy to hit. " + b("You now have small " + t.color + " rhino eyes!");
      },
      arms: function () {
        return "Your arms swell like hoses under pressure, biceps and forearms packing on until your sleeves give up. Grey hide creases thick over the knuckles, and your fingers end in short, blunt nails like little hooves. You test your grip on a railing and leave it slightly less straight than you found it. " + b("You now have huge rhino arms!");
      },
      legs: function (pc, t, had) {
        if (had !== 2) return "Your lower body grinds and splits into two legs as thick as cargo struts. Your feet broaden into wide three-toed rhino feet with blunt nails, flat to the deck, and when you take a step the floor plates rattle a little in their frames. " + b("You now have two heavy rhino legs!");
        return "Your thighs and calves thicken until your stance spreads wide on its own. Your toes fuse into three broad, blunt-nailed rhino toes on flat, heavy feet, and when you shift your weight the nearest crate scoots an inch out of your way. " + b("You now have heavy rhino legs!");
      },
      horns: function (pc, t) {
        return "A hard knot pushes up from the bridge of your nose, aching like a fresh bruise, and then it keeps going. It grows into a single thick horn, grey at the root and darker at the point, curving up off the end of your snout and heavy enough that you have to relearn how to nod. You go cross-eyed looking at it and decide it is the best thing that has happened all week. " + b("You now have a rhino horn!");
      },
      build: function (pc, t, ch) {
        return "Your whole frame groans like a hull under load: " + listText(ch) + ". Your neck vanishes into a ridge of shoulder, your chest barrels out and your weight settles low and wide, the build of somebody hired to stand in a doorway so nobody else gets through it. " + b("Your build has changed!");
      },
      cock: function (pc, t, info) {
        return "A deep, heavy warmth settles at the base of your " + info.before + ". " + (info.sheathed ? "It pulls back into its sheath and comes out again changed" : "A thick grey sheath of hide swells up around it, swallows the shaft, then lets it back out changed") + ": long, heavy and mottled pink and grey, crowned by a broad flared head that gives it a rhino's slow, unhurried heft. " + b("You now have a rhino cock!");
      },
      vagina: function (pc, t, info) {
        return "Your " + info.before + " grows warm and swells. The lips thicken into heavy grey folds of hide, tough on the outside and startlingly soft within, around a deep rhino slit that clenches every time you shift your considerable weight. It is as sturdy as the rest of you, and twice as stubborn. " + b("You now have a rhino pussy!");
      }
    },
    done: "Thick grey hide folded at the shoulders, small black eyes, a square-lipped muzzle and one heavy horn on the nose meet you in the reflection. Rocksteady’s silhouette is unmistakable; your expression is still yours, but it has stopped wasting time.",
    outfit: [
      {
        key: "plate",
        slot: "ARMOR",
        shortName: "EnforcerPlate",
        longName: "heavy enforcer's chest plate",
        description: "A slab of battered metal, dented in all the right places.",
        tooltip: "A slab of battered metal, dented in all the right places, bolted across the chest. It's the sort of plate a long job leaves a mark on, and the mark is the kind that tells the room you're not leaving.",
        price: 2400,
        stats: { defense: 6, resolve: 2, sexiness: 1 },
      },
      {
        key: "gauntlets",
        slot: "ACCESSORY",
        shortName: "EnforcerGauntlets",
        longName: "reinforced enforcer gauntlets",
        description: "Reinforced knuckles, the kind that leave a mark.",
        tooltip: "Reinforced knuckles, the kind that leave a mark, and the mark is the kind that tells the room you're not leaving.",
        price: 1000,
        stats: { defense: 3, critBonus: 1, sexiness: 1 },
      },
    ],
    voice: {
      name: "the bruiser",
      style: "blunt, dim, loyal, and practical; he calls a problem a thing and trusts his partner over a plan",
      leaning: "Hard",
      locks: { nice: true },
      lines: {
        offer: ["You look like you could use a big pal. I’m good at being big."], accept: ["Alright. We do it together. That’s easier."], decline: ["Okay. No hard feelings. I’ll be nearby if something needs moving."],
        dose: { low: ["More serum? Sure. The body knows the drill."], high: ["Yep. Bigger. That seems right."], final: ["All done. Don’t need more when the job fits already."] },
        appearance: { low: ["I’m in the back of your head now. I mostly check whether people are bothering you."], high: ["Funny thing: your shoulders have started answering before your mouth does."], final: ["Nope. I’ll back off. You said so."] },
        removed: ["I hit the loud one first. You point."],
        combatStart: { low: ["They look mean. Good; then I don’t have to feel bad about the wall."], high: ["Stay behind me. I got the front."], final: ["We won. Is everybody we like still standing?"] },
        combatWin: { low: ["That hurt. Give me a second. Then we go again."], high: ["Sleep. I’ll sit by the door."] }, combatLoss: ["Keep the ship level. I don’t like it when the floor is sideways."], sleep: ["Up high is fine. More room for elbows."],
        fly: { low: ["I fixed the rattling panel last night. It was talking too much."], high: ["You can say no. I’m your pal, not your boss."] }, nightShift: ["Put the plate on. It makes your chest feel safer."], resisted: ["Gauntlets too. Punching stuff works better with manners on your hands."],
        outfitNudge: ["Don’t do that. We can win without making somebody small.", "Keep the gear. It’s ours for the rough parts."], lockDialogue: ["Okay. I’ll give you space. Just don’t go somewhere dumb alone."], lockOutfit: ["VR thing? Fine. I’ll be the big quiet guy in the corner."],
        pushBack: ["Easy. Hide is just hide. You’re okay."], vr: ["There. You feel sturdier now, right?"],
        assert: { low: ["That’s it. Rocksteady-sized."], high: ["We’re getting close to being the same person. If that scares you, stop now."], final: ["Rocksteady checks the hatch twice."] }, warn: ["Rocksteady stands by the crew."]
      }
    },
    milestones: { 25: "You begin choosing the stoutest chair without thinking. The habit is not yours.", 50: "A cruel shortcut now feels like smashing a tool you might need later. (Selfless options may be locked from here on.)", 75: "You wake with plate and gauntlets laid out in a careful little pile. (Night shifts can now dress you.)" },
    vrText: "The VR program puts you through long stakeouts, bad plans, and the stubborn relief of being the friend who holds the door. When the visor comes off, your hands still want to keep someone safe. In the quiet between scenes, the program lingers on a battered locker, a partner’s bad joke, and the plain relief of being trusted to hold the dangerous end. Nothing is subtle about the lesson, but it is sincere. A freight lift groans somewhere beyond the scene, and the instructor waits beside it with a cracked mug. The whole lesson reduces to one honest rule: if your friend is carrying too much, pick up the other end.",
    assertText: "In sleep, a broad, uncomplicated certainty settles behind your ribs: stand here, protect that person, hit only what has earned it. In the quiet between scenes, the program lingers on a battered locker, a partner’s bad joke, and the plain relief of being trusted to hold the dangerous end. Nothing is subtle about the lesson, but it is sincere. A freight lift groans somewhere beyond the scene, and the instructor waits beside it with a cracked mug. The whole lesson reduces to one honest rule: if your friend is carrying too much, pick up the other end.",
    nightShiftText: "You remember tightening a loose bulkhead while half asleep, then leaving a snack outside a crewmate’s door. In the quiet between scenes, the program lingers on a battered locker, a partner’s bad joke, and the plain relief of being trusted to hold the dangerous end. Nothing is subtle about the lesson, but it is sincere. A freight lift groans somewhere beyond the scene, and the instructor waits beside it with a cracked mug. The whole lesson reduces to one honest rule: if your friend is carrying too much, pick up the other end.",
    restText: "You dream of a warehouse doorway and the comfort of being the one nobody can shove aside. In the quiet between scenes, the program lingers on a battered locker, a partner’s bad joke, and the plain relief of being trusted to hold the dangerous end. Nothing is subtle about the lesson, but it is sincere. A freight lift groans somewhere beyond the scene, and the instructor waits beside it with a cracked mug. The whole lesson reduces to one honest rule: if your friend is carrying too much, pick up the other end.",
    resistText: "A heavy presence tests the edges of your thoughts. You push it away; it retreats with a baffled, respectful silence. In the quiet between scenes, the program lingers on a battered locker, a partner’s bad joke, and the plain relief of being trusted to hold the dangerous end. Nothing is subtle about the lesson, but it is sincere. A freight lift groans somewhere beyond the scene, and the instructor waits beside it with a cracked mug. The whole lesson reduces to one honest rule: if your friend is carrying too much, pick up the other end.",
    warnText: "You wake remembering a friend’s voice saying your name from behind a wall, and for a moment the word “pal” feels like a title. In the quiet between scenes, the program lingers on a battered locker, a partner’s bad joke, and the plain relief of being trusted to hold the dangerous end. Nothing is subtle about the lesson, but it is sincere. A freight lift groans somewhere beyond the scene, and the instructor waits beside it with a cracked mug. The whole lesson reduces to one honest rule: if your friend is carrying too much, pick up the other end.",
    final: { perk: "The Bruiser", perkTip: "You have become Rocksteady: a loyal, blunt rhino bruiser. Cruel choices no longer fit. +2 Physique, +2 Willpower.", stats: { physiqueRaw: 2, willpowerRaw: 2 }, personality: 30, text: function (pc) { return "The transition is complete. The reflection now belongs to the bruiser. The old distinctions have narrowed: posture, instinct, memory, and reflection now agree on the same name. The ship still needs a captain, the crew still needs choices, and the future remains uncertain; only the self making those choices has changed beyond reversal. " + pc.short + " Steele remains as a name in the old records, a distant signature beneath the life that continues from here. "; }, appearance: "Rocksteady is no longer a look you wear; the grey hide, horn, and immovable stance are simply you.", remove: "The simple certainty eases away, leaving Steele in thick grey hide with an odd ache to make sure everyone got home." },
    takeover: [function () { return "I wake in Steele’s bunk and immediately check whether the door locks. His memories arrive in a jumble: crew, probes, inheritance, debts. I do not need all the details yet. The crew needs somebody solid first. Plate on, gauntlets on, I walk the ship and tap every bulkhead. Nothing gets through while I am here. I make a checklist with only three items: crew safe, ship intact, find the probes. It is enough to start."; }, function () { return "Weeks later, the crew has learned that I dislike fancy plans but remember every promise. We still hunt the probes and inheritance, because those are Steele’s unfinished jobs and he was my pal. His voice fades quietly behind mine. I keep the ship pointed toward the people who need a big guy. I make a checklist with only three items: crew safe, ship intact, find the probes. It is enough to start."; }]
  },

  bebop: {
    name: "Bebop",
    item: {
      shortName: "BebopLook",
      longName: "a vial labeled Bebop Look-Alike",
      description: "A vial of grey-green serum. The label reads: BEBOP LOOK-ALIKE.",
      tooltip: "A chunky vial of grey-green serum. It's the sort of vial that takes up half the tray, and it smells faintly of a good kitchen. The fine print promises the look of a very famous brawler: huge, round, bristly, tusks always in, appetite always ready. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
      price: 7500,
    },
    vr: {
      shortName: "BebopVR",
      longName: "a VR headset labeled Bebop Imprint",
      description: "A VR headset with a single program: a full-immersion \"day at the party\" of a famous brawler.",
      tooltip: "A compact VR headset with a single program: a full-immersion \"day at the party\" of a famous brawler — one long meal, one good brawl, and one table that stays set for the next. The box calls it a personality imprint, cosmetic and reversible. Reusable.",
      price: 10000,
    },
    shop: {
      jade: { level: 6 },
    },
    parts: [
      { part: "ears", type: "TYPE_SWINE", flags: ["FLAG_SHORT", "FLAG_TUFTED"] },
      { part: "tail", type: "TYPE_SWINE", count: 1, flags: ["FLAG_TUFTED"] },
      { part: "skin", type: "SKIN_TYPE_FUR", flags: ["FLAG_THICK"] },
      { part: "fur", color: "brown" },
      { part: "face", type: "TYPE_SWINE", flags: ["FLAG_MUZZLED", "FLAG_FANGED"] },
      { part: "eyes", color: "black" },
      { part: "arms", type: "TYPE_SWINE", flags: ["FLAG_FURRED", "FLAG_THICK"] },
      { part: "legs", type: "TYPE_SWINE", flags: ["FLAG_THICK", "FLAG_HOOVES", "FLAG_DIGITIGRADE"] },
      { part: "hair", color: "purple", length: 4 },
      { part: "build", tallness: [80, 92], tone: [25, 50], thickness: [85, 100] },
      { part: "cock", type: "TYPE_SWINE", flags: ["FLAG_CORKSCREWED"] },
      { part: "vagina", type: "TYPE_SWINE" },
    ],
    text: {
      ears: function () {
        return "Your ears prickle and push up from the sides of your head, narrowing into small pointed warthog ears with a fuzz of bristle along the rims. They flick back flat at the first sizzle you hear, and it takes you a second to realize the sizzling is coming from your own stomach. " + b("You now have warthog ears!");
      },
      tail: function (pc, t, had) {
        if (had) return "Your " + (pc.tailCount > 1 ? "tails tangle, fuse and thin down into one" : "tail thins out like a wet noodle") + ", ending up a skinny whip of a thing with a black tassel on the end. The moment you get excited it shoots straight up like an antenna, and you are, it turns out, very easy to excite. " + b("You now have one warthog tail!");
        return "There is a pop at the base of your spine, and a thin, wiry tail sprouts out with a tuft of black bristle at the tip. It sticks bolt upright when you hurry and drops when you stop, a little flag telling everybody behind you exactly what mood you are in. " + b("You now have a warthog tail!");
      },
      skin: function () {
        return "Your skin thickens into tough, leathery warthog hide, and coarse bristles needle out through it in sparse patches, thickest down your spine and across your shoulders. Scratching it is ridiculously satisfying; you rake your knuckles along your ribs and make a happy grunt you will deny later. " + b("You are covered in bristly fur!");
      },
      fur: function (pc, t) {
        return "The bristles darken from root to tip and settle into a dusty, earthy " + t.color + ", like you just rolled through a good mud wallow and enjoyed every second of it. It hides grease and sauce stains beautifully, which honestly feels like the whole point. " + b("Your fur is now " + t.color + "!");
      },
      face: function () {
        return "Your face shoves forward into a broad, flat-ended snout with a wet, round nose, and lumpy warts rise along your cheeks like knuckles under a blanket. Then your lower canines grow, curling up past your lips into two yellowed tusks that clack together when you grin, and you grin a lot. " + b("You now have a tusked warthog face!");
      },
      eyes: function (pc, t) {
        return "Your eyes sink back into heavy, padded cheeks until they are small and squinty, glinting " + t.color + " from deep in your face. They turn out to be amazingly good at spotting an open buffet table across a crowded room. Nothing on a plate escapes them for long. " + b("You now have small " + t.color + " warthog eyes!");
      },
      arms: function () {
        return "Your arms balloon out, round and thick with muscle wrapped in a padding of fat, bristle running all the way to your wrists. Your hands stay broad and stubby-fingered: great for hauling a keg under each arm, terrible for anything with tiny buttons. " + b("You now have big warthog arms!");
      },
      legs: function (pc, t, had) {
        if (had !== 2) return "Your lower body squeezes into two stumpy, massive legs, and your feet harden and split into cloven hooves. You rock back on them, find they hold all that weight without a wobble, and do a little shuffle step just to hear them clop on the deck. " + b("You now have two hoofed warthog legs!");
        return "Your legs thicken into heavy pillars while your toes fuse, harden and split into cloven black hooves. You stamp each one twice and try a quick two-step, and the clatter on the deck plating sounds like somebody warming up a drum kit. " + b("You now have hoofed warthog legs!");
      },
      hair: function (pc, t) {
        return "Your scalp tingles straight down the middle while the hair on either side falls away in clumps, and what is left stands straight up in a tall, stiff mohawk of loud " + t.color + ". No gel needed; it just stays up there, daring anybody to say something about it. " + b("You now have a " + t.color + " mohawk!");
      },
      build: function (pc, t, ch) {
        return "You fill out in every direction at once: " + listText(ch) + ". Your belly rounds into a big, solid drum, your shoulders hump up with muscle, and the whole package comes out huge, heavy and somehow still light on its hooves, a party crasher in every sense of the word. " + b("Your build has changed!");
      },
      cock: function (pc, t, info) {
        return "A sweet ache gathers in your " + info.before + ". " + (info.sheathed ? "It ducks back into its sheath and comes back out changed" : "A bristly sheath rises around its base and the shaft slips into it, then slides back out changed") + ": long, slim and pink, twisting into a springy corkscrew at the tip that wiggles whenever you so much as think about dinner. It bounces along when you dance, too. " + b("You now have a warthog cock!");
      },
      vagina: function (pc, t, info) {
        return "Your " + info.before + " goes warm and heavy. The lips plump up thick and dark around a deep, narrow warthog slit that twists a little inside, and every step on your new hooves sends a jolt through it that makes you snort with laughter. " + b("You now have a warthog pussy!");
      }
    },
    done: "Bristly brown hide, two curling tusks, a towering purple mohawk and a delighted warthog grin fill the glass. Bebop’s body is impossible to miss, and yours has already found the rhythm.",
    outfit: [
      {
        key: "vest",
        slot: "ARMOR",
        shortName: "BrawlerVest",
        longName: "heavy brawler's leather vest",
        description: "A slab of thick, battered leather, dented in all the right places.",
        tooltip: "A slab of thick, battered leather, dented in all the right places, worn over the chest. It's the sort of vest a good brawl leaves a mark on, and the mark is the kind that tells the room you're staying for dessert.",
        price: 1800,
        stats: { defense: 4, resolve: 1, sexiness: 2 },
      },
      {
        key: "armbands",
        slot: "ACCESSORY",
        shortName: "BrawlerArmbands",
        longName: "brassy brawler armbands",
        description: "A pair of thick, brassy armbands, the kind that leave a mark.",
        tooltip: "A pair of thick, brassy armbands, the kind that leave a mark, and the mark is the kind that tells the room you're staying for dessert.",
        price: 800,
        stats: { critBonus: 2, sexiness: 2, resolve: 1 },
      },
    ],
    voice: {
      name: "the party brawler",
      style: "loud, hungry, affectionate, and always in motion; every problem deserves music, friends, and possibly a tackle",
      leaning: "Nice",
      locks: { hard: true },
      lines: {
        offer: ["Hey! You look like somebody who needs a party in their bones."], accept: ["Yes! You bring the ship; I bring the volume."], decline: ["Aw, okay. Save me a seat anyway."],
        dose: { low: ["Another dose? Pass it over!"], high: ["Now that is a look worth cheering for!"], final: ["Last one? Then celebrate it properly."] },
        appearance: { low: ["I’m already setting tables in the back of your mind."], high: ["Your first thought is becoming “who has not eaten?” That’s excellent."], final: ["No worries, buddy. Your head, your rules."] },
        removed: ["Music up! Let’s make this a good fight."],
        combatStart: { low: ["I call the big one. It looks fun."], high: ["Everybody ready? Then everybody goes!"], final: ["Ha! Victory snack after this."] },
        combatWin: { low: ["Ow! Fine, floor. You made your point."], high: ["Nap time. Dream loud."] }, combatLoss: ["Flying is dancing with a bigger floor."], sleep: ["Punch it! The stars can come to our party."],
        fly: { low: ["I ran the galley last night. There are leftovers, and they are calling you."], high: ["You can stop me. I don’t want the fun without you."] }, nightShift: ["Wear the vest; it makes entrances louder."], resisted: ["Armbands! They sparkle when you swing."],
        outfitNudge: ["No. We leave room at the table, even for jerks.", "Keep it on. The outfit says you showed up ready."], lockDialogue: ["Got it. I’ll turn the music down."], lockOutfit: ["VR party? I’m in. You fly; I pick the playlist."],
        pushBack: ["No panic. New bristles, same you."], vr: ["Look at that bounce! That’s the good stuff."],
        assert: { low: ["Ta-da! Full Bebop."], high: ["Before this gets permanent, tell me if you want the music to stop."], final: ["Bebop scouts dessert before the landing."] }, warn: ["Bebop saves a chair for later."]
      }
    },
    milestones: { 25: "You catch yourself judging a room by whether it could fit one more chair. The thought is not yours.", 50: "A cruel choice now feels like clearing plates before anyone has eaten. (Cruel options may be locked from here on.)", 75: "You wake in the vest with breakfast already warming in the galley. (Night shifts can now dress you.)" },
    vrText: "The program is all booming music, packed tables, and a brawler who turns strangers into teammates before the chorus ends. You remove the visor humming along. Every sequence ends with an extra chair pulled to the table. The lesson is not appetite alone: it is the refusal to let victory become lonely, even when the music has stopped. Colored lanterns keep appearing at the edge of every simulated street. They are not rewards for winning; they are reminders that a good time is measured by who is still laughing when the last plate is cleared. At last call, Bebop never counts the food left over; he counts the empty chairs and goes looking for the people who should be filling them.",
    assertText: "Sleep carries you through a warm crowd; something joyful presses into your outline like a dance partner refusing to let the song end. Every sequence ends with an extra chair pulled to the table. The lesson is not appetite alone: it is the refusal to let victory become lonely, even when the music has stopped. Colored lanterns keep appearing at the edge of every simulated street. They are not rewards for winning; they are reminders that a good time is measured by who is still laughing when the last plate is cleared. At last call, Bebop never counts the food left over; he counts the empty chairs and goes looking for the people who should be filling them.",
    nightShiftText: "At dawn there are crumbs on the console, bright armbands on your wrists, and a playlist queued for breakfast. Every sequence ends with an extra chair pulled to the table. The lesson is not appetite alone: it is the refusal to let victory become lonely, even when the music has stopped. Colored lanterns keep appearing at the edge of every simulated street. They are not rewards for winning; they are reminders that a good time is measured by who is still laughing when the last plate is cleared. At last call, Bebop never counts the food left over; he counts the empty chairs and goes looking for the people who should be filling them.",
    restText: "You dream of an impossible banquet where every victory is announced with a drumbeat. Every sequence ends with an extra chair pulled to the table. The lesson is not appetite alone: it is the refusal to let victory become lonely, even when the music has stopped. Colored lanterns keep appearing at the edge of every simulated street. They are not rewards for winning; they are reminders that a good time is measured by who is still laughing when the last plate is cleared. At last call, Bebop never counts the food left over; he counts the empty chairs and goes looking for the people who should be filling them.",
    resistText: "A laughing presence tries to pull your thoughts onto the dance floor. You plant your feet; it gives you an approving bow and releases you. Every sequence ends with an extra chair pulled to the table. The lesson is not appetite alone: it is the refusal to let victory become lonely, even when the music has stopped. Colored lanterns keep appearing at the edge of every simulated street. They are not rewards for winning; they are reminders that a good time is measured by who is still laughing when the last plate is cleared. At last call, Bebop never counts the food left over; he counts the empty chairs and goes looking for the people who should be filling them.",
    warnText: "A dream leaves the taste of spice and the echo of your own laugh. For one long minute, you expect the crew to cheer when you enter. Every sequence ends with an extra chair pulled to the table. The lesson is not appetite alone: it is the refusal to let victory become lonely, even when the music has stopped. Colored lanterns keep appearing at the edge of every simulated street. They are not rewards for winning; they are reminders that a good time is measured by who is still laughing when the last plate is cleared. At last call, Bebop never counts the food left over; he counts the empty chairs and goes looking for the people who should be filling them.",
    final: { perk: "The Party Brawler", perkTip: "You have become Bebop: a huge, bristly brawler who turns every challenge into a celebration. Cruel choices are beneath you. +2 Physique, +1 Reflexes.", stats: { physiqueRaw: 2, reflexesRaw: 1 }, personality: -30, text: function (pc) { return "The transition is complete. The reflection now belongs to the party brawler. The old distinctions have narrowed: posture, instinct, memory, and reflection now agree on the same name. The ship still needs a captain, the crew still needs choices, and the future remains uncertain; only the self making those choices has changed beyond reversal. " + pc.short + " Steele remains as a name in the old records, a distant signature beneath the life that continues from here. "; }, appearance: "Bebop’s tusks, bristles, and buoyant bulk are not a costume any longer; they are you arriving loudly.", remove: "The party quiets, leaving Steele bristly and hungry for company." },
    takeover: [function () { return "I wake with a bunk spring stuck in my side and Steele’s whole life rushing in: crew, ship, probes, inheritance. First thing: breakfast. Second: find out who is sulking. The bridge can wait three minutes; nobody steers well hungry. Before anything else, I ask the crew what they want for dinner. A captain ought to know the important things."; }, function () { return "Weeks later, the crew calls meetings in the galley because I make them bring snacks. We still chase the inheritance, but every hard-won probe gets a feast. Steele is a faint old ache under the vest. I hope he enjoys the music. Before anything else, I ask the crew what they want for dinner. A captain ought to know the important things."; }]
  },

  tiny_tiger: {
    name: "Tiny Tiger",
    item: {
      shortName: "TinyTigerLook",
      longName: "a vial labeled Tiny Tiger Look-Alike",
      description: "A vial of bright orange serum. The label reads: TINY TIGER LOOK-ALIKE.",
      tooltip: "A chunky vial of bright orange serum. It's the sort of vial that catches the light, and it sits at the front of the case, like it knows it's the star. The fine print promises the look of a very famous tiger: giant, bulky, striped, fanged, built to take the whole spotlight and never once share it. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
      price: 8000,
    },
    vr: {
      shortName: "TinyTigerVR",
      longName: "a VR headset labeled Tiny Tiger Imprint",
      description: "A VR headset with a single program: a full-immersion \"day in the spotlight\" of a famous tiger.",
      tooltip: "A compact VR headset with a single program: a full-immersion \"day in the spotlight\" of a famous tiger who's always up for the spotlight — all big grins, bigger muscles, and a room that's always there to see you. The box calls it a personality imprint, cosmetic and reversible. Reusable.",
      price: 10500,
    },
    shop: {
      jade: { level: 6 },
    },
    parts: [
      { part: "ears", type: "TYPE_FELINE", flags: ["FLAG_FURRED"] },
      { part: "tail", type: "TYPE_FELINE", count: 1, flags: ["FLAG_LONG", "FLAG_FURRED", "FLAG_THICK"] },
      { part: "skin", type: "SKIN_TYPE_FUR" },
      { part: "fur", color: "orange" },
      { part: "face", type: "TYPE_FELINE", flags: ["FLAG_MUZZLED", "FLAG_FANGED"] },
      { part: "eyes", type: "TYPE_FELINE", color: "gold" },
      { part: "arms", type: "TYPE_FELINE", flags: ["FLAG_FURRED", "FLAG_THICK", "FLAG_PAWS"] },
      { part: "legs", type: "TYPE_FELINE", flags: ["FLAG_DIGITIGRADE", "FLAG_FURRED", "FLAG_PAWS"] },
      { part: "hair", color: "orange", length: 1 },
      { part: "markings", color: "black", areas: ["chest", "belly", "tail tip"] },
      { part: "build", tallness: [86, 100], tone: [75, 100], thickness: [70, 95] },
      { part: "cock", type: "TYPE_FELINE", flags: ["FLAG_THICK", "FLAG_NUBBY"] },
      { part: "vagina", type: "TYPE_FELINE" },
    ],
    text: {
      ears: function () {
        return "Your ears slide upward and round off into broad tiger ears, orange-backed with a pale fringe and a white spot on the back of each, like two little spotlights pointed at whoever is behind you. They swivel toward the faintest cheer, real or imagined, and stay pricked for an encore. " + b("You now have tiger ears!");
      },
      tail: function (pc, t, had) {
        if (had) return "Your " + (pc.tailCount > 1 ? "tails twist together and merge into one" : "tail stretches and swells") + " into a tiger's tail as long as your leg and as thick as your wrist, banded black down its length. It lashes once like a ringmaster's whip, then settles and waits for applause. " + b("You now have one long tiger tail!");
        return "Your spine stretches past where it should stop, and a long, heavy tail rolls out behind you, ringed in black from base to tip. Its first swing sweeps a stool clean off its legs, and you decide on the spot that you meant to do that. " + b("You now have a long tiger tail!");
      },
      skin: function () {
        return "A hot prickle races over every inch of you as dense fur pushes through, short and plush and warm as a heated mat. By the time it finishes you look upholstered, every muscle wrapped in a coat made for being admired under arena lights. " + b("You are covered in fur!");
      },
      fur: function (pc, t) {
        return "The color hits all at once, a blaze of " + t.color + " pouring down from your scalp to your toes like a curtain going up. Black stripes ladder across your back and flanks in the same instant, bold enough to read from the cheapest seat in the house. " + b("Your fur is now " + t.color + " with black stripes!");
      },
      face: function () {
        return "Your skull broadens and your face pushes out into a wide, blunt tiger muzzle with long white whiskers and a broad pink nose. Your canines grow into fangs that hang past your lower lip, so big you have to practice closing your mouth around them, and the snarl you end up with photographs beautifully. " + b("You now have a fanged tiger face!");
      },
      eyes: function (pc, t) {
        return "A burning glare settles into your eyes as the irises flood " + t.color + " around pupils that pinch to dark slits in bright light. You stare down your own reflection and it blinks first, which is exactly how a contender should be treated. " + b("You now have " + t.color + " tiger eyes!");
      },
      arms: function () {
        return "Your arms swell outward, fur rippling over biceps the size of cargo canisters, and your hands broaden into heavy paws with thick pads. Hooked claws slide from each fingertip when you clench, long enough to score a bulkhead, and you flex for an audience that is not there. " + b("You now have huge clawed tiger arms!");
      },
      legs: function (pc, t, had) {
        if (had !== 2) return "Your lower body wrenches and divides into two long, heavy legs. Your heels rise, your feet stretch into broad padded paws, and you land on the balls of them in a crouch that springs you back up taller than you were. " + b("You now have two digitigrade tiger legs!");
        return "Your calves knot and your heels lift off the floor as your feet lengthen into broad, padded paws. You roll forward onto the balls of them, digitigrade and silent, and find you can pounce clear across the cabin in a single showy bound. " + b("You now have digitigrade tiger legs!");
      },
      hair: function (pc, t) {
        return "Your hair shortens and thickens into a bristling ruff of " + t.color + " that blends straight into the fur on your neck, framing your face the way a title belt frames a waist. You rake a paw through it once and it springs right back into heroic shape. " + b("Your hair is now " + t.color + "!");
      },
      markings: function (pc, t) {
        return "Bold " + t.color + " banding sweeps across your " + listText(t.areas) + ", each stripe sharp-edged and deliberate, like paint on a championship ring. The pattern turns your whole coat into a poster for a fight you have already won. " + b("Your fur now has " + t.color + " stripes on your " + listText(t.areas) + "!");
      },
      build: function (pc, t, ch) {
        return "You swell like a float in a victory parade: " + listText(ch) + ". Your shoulders broaden into a wall of striped muscle, your chest deepens and your arms hang heavy and ready, the frame of a giant who expects to be announced before he walks into any room. " + b("Your build has changed!");
      },
      cock: function (pc, t, info) {
        return "A thrumming heat rolls into your " + info.before + ". " + (info.sheathed ? "It retreats into its sheath and emerges transformed" : "A plush orange sheath grows up around its base and the shaft draws back into it, then pushes out transformed") + ": thick and tapered, rosy pink, ringed from the crown halfway down with soft little barbs that tingle with every heartbeat. Even down here, you were built for a grand entrance. " + b("You now have a tiger cock!");
      },
      vagina: function (pc, t, info) {
        return "Your " + info.before + " flushes hot and swells. Plush orange fur rims new dusky lips, and inside it is lined with soft, sensitive ridges that squeeze whenever you flex, which, given how much you like flexing, is often. A champion, apparently, is sensitive everywhere. " + b("You now have a tiger pussy!");
      }
    },
    done: "The mirror catches a striped giant midway through a victory salute; every line of the body expects an encore.",
    outfit: [
      {
        key: "wraps",
        slot: "ARMOR",
        shortName: "FighterWraps",
        longName: "stripped fighter wraps",
        description: "A set of thick, stripped wraps, worn across the torso and forearms.",
        tooltip: "A set of thick, stripped wraps, worn across the torso and forearms. They're the sort of wraps a long fight leaves a mark on, and the mark is the kind that tells the room you're staying for the last look.",
        price: 1600,
        stats: { defense: 3, evasion: 4, sexiness: 1 },
      },
      {
        key: "belt",
        slot: "ACCESSORY",
        shortName: "FighterBelt",
        longName: "heavy fighter belt",
        description: "A thick, heavy belt, the kind that lands the last look.",
        tooltip: "A thick, heavy belt, the kind that lands the last look, and the last look is the part of the show that's always yours.",
        price: 1400,
        stats: { evasion: 2, critBonus: 2, sexiness: 1 },
      },
    ],
    voice: {
      name: "the champion",
      style: "grandiose, showy, and gleefully competitive; every room is an arena and every entrance needs a flourish",
      leaning: "Mischievous",
      locks: { mischievous: true },
      lines: {
        offer: ["Behold! A contender with potential."], accept: ["Excellent. We make an entrance, then we win."], decline: ["A shame, but every champion chooses the ring."],
        dose: { low: ["Another dose? Ring the bell!"], high: ["Magnificent. The crowd would lose its mind."], final: ["The finale is ours to carry."] },
        appearance: { low: ["A fanfare has started behind your thoughts."], high: ["You keep rehearsing the victory pose before the contest begins."], final: ["Withdraw if you wish. A champion does not steal applause."] },
        removed: ["Make space! The main event is starting."],
        combatStart: { low: ["I will take the center; you take whatever looks dramatic."], high: ["No cheap shots. We win where everyone can see."], final: ["Raise the belt! That was art."] },
        combatWin: { low: ["A stumble, not a defeat. Reset the scene."], high: ["Curtain down for a few hours."] }, combatLoss: ["The cockpit is a flying arena."], sleep: ["Higher! Let the whole sky be our audience."],
        fly: { low: ["I polished the belt while you slept. It needed stage light."], high: ["Your choice. I will not boo you for it."] }, nightShift: ["Wear the wraps. Every champion needs a silhouette."], resisted: ["The belt completes the picture."],
        outfitNudge: ["Let their pride survive; we have won enough.", "The costume stays. It has a show to finish."], lockDialogue: ["I hear you. Take the stage back."], lockOutfit: ["VR? Splendid. Cue the entrance music."],
        pushBack: ["Stripes are an upgrade, not an emergency."], vr: ["Now that is championship posture."],
        assert: { low: ["Tiny Tiger, full roar, no understudy."], high: ["If you want out, say so before the applause becomes yours."], final: ["Tiny Tiger signs the imaginary program."] }, warn: ["Tiny Tiger takes another bow."]
      }
    },
    milestones: { 25: "You start choosing doorways for their dramatic framing, an alien reflex that makes ordinary corridors feel like wings.", 50: "A joke at someone else’s expense now feels like wasting the audience. (Mischievous options may be locked from here on.)", 75: "At dawn you find the wraps knotted in a champion’s showman style and the belt angled for maximum effect. (Night shifts can now dress you.)" },
    vrText: "The VR program immerses you in spotlight: posture, instinct, and the private logic of the champion. When it ends, the cabin feels briefly too ordinary. The stage inside the program has no walls, only banners whipping over an arena and a roar that rises before the first move. You learn to read attention as weather: redirect it, ride it, never beg it to stay. Even quiet becomes a held breath before the next entrance. Between bouts, the empty arena reflects every possible pose in its polished floor. The champion studies none of them for long; the point is not vanity, but making courage visible enough for the crowd to borrow.",
    assertText: "In sleep, spotlight presses against your body’s old outline until it makes room. The stage inside the program has no walls, only banners whipping over an arena and a roar that rises before the first move. You learn to read attention as weather: redirect it, ride it, never beg it to stay. Even quiet becomes a held breath before the next entrance. Between bouts, the empty arena reflects every possible pose in its polished floor. The champion studies none of them for long; the point is not vanity, but making courage visible enough for the crowd to borrow.",
    nightShiftText: "At dawn you remember moving through the ship with a purpose that did not need explaining. The stage inside the program has no walls, only banners whipping over an arena and a roar that rises before the first move. You learn to read attention as weather: redirect it, ride it, never beg it to stay. Even quiet becomes a held breath before the next entrance. Between bouts, the empty arena reflects every possible pose in its polished floor. The champion studies none of them for long; the point is not vanity, but making courage visible enough for the crowd to borrow.",
    restText: "You dream in the scale and texture of spotlight, waking with it still behind your eyes. The stage inside the program has no walls, only banners whipping over an arena and a roar that rises before the first move. You learn to read attention as weather: redirect it, ride it, never beg it to stay. Even quiet becomes a held breath before the next entrance. Between bouts, the empty arena reflects every possible pose in its polished floor. The champion studies none of them for long; the point is not vanity, but making courage visible enough for the crowd to borrow.",
    resistText: "An alien will enters your thoughts with the patience of spotlight. You resist; it withdraws without vanishing. The stage inside the program has no walls, only banners whipping over an arena and a roar that rises before the first move. You learn to read attention as weather: redirect it, ride it, never beg it to stay. Even quiet becomes a held breath before the next entrance. Between bouts, the empty arena reflects every possible pose in its polished floor. The champion studies none of them for long; the point is not vanity, but making courage visible enough for the crowd to borrow.",
    warnText: "You wake with another life’s memory lodged behind your eyes, and the first question is whether it was a dream. The stage inside the program has no walls, only banners whipping over an arena and a roar that rises before the first move. You learn to read attention as weather: redirect it, ride it, never beg it to stay. Even quiet becomes a held breath before the next entrance. Between bouts, the empty arena reflects every possible pose in its polished floor. The champion studies none of them for long; the point is not vanity, but making courage visible enough for the crowd to borrow.",
    final: { perk: "The Champion", perkTip: "You have become Tiny Tiger: a striped champion who treats every fight as a main event. Mischievous choices suit you. +2 Physique, +2 Reflexes.", stats: { physiqueRaw: 2, reflexesRaw: 2 }, personality: 30, text: function (pc) { return "The transition is complete. The reflection now belongs to the champion. The old distinctions have narrowed: posture, instinct, memory, and reflection now agree on the same name. The ship still needs a captain, the crew still needs choices, and the future remains uncertain; only the self making those choices has changed beyond reversal. " + pc.short + " Steele remains as a name in the old records, a distant signature beneath the life that continues from here. "; }, appearance: "Tiny Tiger is no costume: orange stripes, fangs, and a grin built for the final bell have taken residence in you.", remove: "The applause fades out of your thoughts, leaving Steele striped and unsettled by how quiet a room can become." },
    takeover: [function () { return "I wake in Steele’s cabin with spotlight in my bones. His ship, crew, scattered probes, and inheritance arrive as facts demanding judgment. I dress, study the bridge, and choose the next action before his fading objection can find words. I test the bridge lights, reject the dim ones, and tell the crew that a ship deserves a proper entrance. The probes are prizes now; each recovery needs an audience, not merely a report."; }, function () { return "Weeks later, the ship runs according to my priorities. The probes are still found and the inheritance still matters, but Steele’s reasons have become distant history. Somewhere behind the new self, his voice finally stops asking to be heard. The crew complains about the dramatic lighting, then secretly watches every landing. A champion must give people something to remember."; }]
  },

  tai_lung: {
    name: "Tai Lung",
    item: {
      shortName: "TaiLungLook",
      longName: "a vial labeled Tai Lung Look-Alike",
      description: "A vial of cold grey serum. The label reads: TAI LUNG LOOK-ALIKE.",
      tooltip: "A chunky vial of cold grey serum. It sits at the bottom of the case, and it doesn't apologize for the weight it carries. The fine print promises the look of a very famous snow leopard: tall, heavily muscled, grey-white and spotted, built to end the argument in one movement. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
      price: 8500,
    },
    vr: {
      shortName: "TaiLungVR",
      longName: "a VR headset labeled Tai Lung Imprint",
      description: "A VR headset with a single program: a full-immersion \"day in the art\" of a famous master.",
      tooltip: "A compact VR headset with a single program: a full-immersion \"day in the art\" of a famous snow leopard who has never once been wrong — all cold precision, no wasted movement, and a certainty that the strike was already decided before it was thrown. The box calls it a personality imprint, cosmetic and reversible. Reusable.",
      price: 11000,
    },
    shop: {
      jade: { level: 7 },
    },
    parts: [
      { part: "ears", type: "TYPE_FELINE", flags: ["FLAG_FURRED", "FLAG_SHORT"] },
      { part: "tail", type: "TYPE_FELINE", count: 1, flags: ["FLAG_LONG", "FLAG_THICK", "FLAG_FURRED", "FLAG_FLUFFY"] },
      { part: "skin", type: "SKIN_TYPE_FUR" },
      { part: "fur", color: "pale grey" },
      { part: "face", type: "TYPE_FELINE", flags: ["FLAG_MUZZLED", "FLAG_FANGED"] },
      { part: "eyes", type: "TYPE_FELINE", color: "amber" },
      { part: "arms", type: "TYPE_FELINE", flags: ["FLAG_FURRED", "FLAG_PAWS"] },
      { part: "legs", type: "TYPE_FELINE", flags: ["FLAG_DIGITIGRADE", "FLAG_FURRED", "FLAG_PAWS"] },
      { part: "hair", color: "pale grey", length: 1 },
      { part: "markings", color: "charcoal", areas: ["hands", "feet", "tail tip"] },
      { part: "build", tallness: [76, 84], tone: [70, 90], thickness: [40, 60] },
      { part: "cock", type: "TYPE_FELINE", flags: ["FLAG_NUBBY"] },
      { part: "vagina", type: "TYPE_FELINE" },
    ],
    text: {
      ears: function () {
        return "Your ears draw up small and round, set wide on your skull and lined with dense pale fur, the backs smudged dark. They catch the faint tick of the hull cooling, a sound you have ignored your whole life, and you resent that you never noticed it before. " + b("You now have snow leopard ears!");
      },
      tail: function (pc, t, had) {
        if (had) return "Your " + (pc.tailCount > 1 ? "tails bind together like braided rope and become one" : "tail lengthens and fills") + " until it is nearly as long as you are tall, furred thick as a winter scarf and ringed with dark rosettes. You hold it aloft without thinking, a counterweight for a stance you have not yet been taught. " + b("You now have one long, thick snow leopard tail!");
        return "A slow, deliberate pull draws something out from the base of your spine: a snow leopard's tail, absurdly long and dense with pale fur, rosettes running down to its dark tip. You pivot on one heel and it swings with you, balancing the motion before you have finished it. " + b("You now have a long, thick snow leopard tail!");
      },
      skin: function () {
        return "Cold runs over your skin like mountain wind, and fur follows it, dense and deep, a double coat made for a place where the snow never melts. Beneath it the chill stops mattering. You close your fingers and find them warm in a way that feels earned rather than given. " + b("You are covered in thick fur!");
      },
      fur: function (pc, t) {
        return "Your fur pales from the roots outward and settles into a smoky " + t.color + " that would vanish against a cliff of snow and stone. It lies so neatly it looks combed, as if even your coat has decided carelessness is beneath it. Fresh snow would look untidy beside you. " + b("Your fur is now " + t.color + "!");
      },
      face: function () {
        return "Your face draws forward into a short, broad snow leopard muzzle, the nose wide and dusky, the brow heavy over deep-set eyes. Your lips peel back on their own to bare long fangs, and you have to will them closed again, which feels like the first lesson of a very long training. " + b("You now have a snow leopard face!");
      },
      eyes: function (pc, t) {
        return "Your eyes burn as the color pours in, a hard " + t.color + " ringed darker at the edges, pupils thinning to slivers. Your sight sharpens until you can pick out the one loose rivet on the far bulkhead, and you note it the way you would note a weak point in a guard's stance. " + b("You now have " + t.color + " snow leopard eyes!");
      },
      arms: function () {
        return "Your arms lengthen and pack with dense, corded muscle under pale spotted fur, and your hands thicken into padded paws. Claws slide out at a thought and retract at another; you test it ten times, then twenty, the way a student repeats a form until it stops being a choice. " + b("You now have clawed snow leopard arms!");
      },
      legs: function (pc, t, had) {
        if (had !== 2) return "Your lower body splits and draws itself into two long legs, heels lifting, feet stretching into broad paws with thick fur between the pads. You sink into a low stance without meaning to, weight perfectly centered, ready to cross the room in one leap. " + b("You now have two digitigrade snow leopard legs!");
        return "Your heels rise and your feet stretch into wide paws, fur growing thick between the toes like snowshoes. You drop into a horse stance, rise, drop again, and every time your balance lands precisely where you meant it to. " + b("You now have digitigrade snow leopard legs!");
      },
      hair: function (pc, t) {
        return "Your hair shortens and thins into close-cropped " + t.color + " fur along your scalp, nothing an opponent could ever grab hold of in a fight. You approve of it at once. Vanity is a weakness; this is simply efficient, the cut of a student who trains at dawn. " + b("Your hair is now " + t.color + "!");
      },
      markings: function (pc, t) {
        return "Dark rosettes bloom across your " + listText(t.areas) + ", broken rings of " + t.color + " scattered like ink drops on rice paper. Each one sits exactly where it should, an old pattern that seems to have been waiting under your skin for years to be acknowledged. " + b("Your fur now has " + t.color + " rosettes on your " + listText(t.areas) + "!");
      },
      build: function (pc, t, ch) {
        return "Every muscle in your body tightens at once, then rebuilds: " + listText(ch) + ". What is left is tall, heavy through the shoulders and lean at the waist, a body forged by twenty years of discipline and five more in chains, with nothing on it that does not serve a strike. " + b("Your build has changed!");
      },
      cock: function (pc, t, info) {
        return "A tight, deliberate heat gathers at your " + info.before + ". " + (info.sheathed ? "It withdraws into its sheath and returns reshaped" : "A pale-furred sheath forms around its base, takes the shaft in, then lets it emerge reshaped") + ": tapered and dark pink, flecked with small soft nubs along its length, and responsive enough that you have to steady your breathing like a meditation. " + b("You now have a snow leopard cock!");
      },
      vagina: function (pc, t, info) {
        return "Your " + info.before + " warms and tightens. Pale fur rims dark, slick lips, and inside, fine sensitive ridges clench in time with your measured breaths, your discipline reaching even here. Nothing about it is careless, and nothing about it will be rushed. " + b("You now have a snow leopard pussy!");
      }
    },
    done: "The glass shows a rosetted snow leopard with his weight held perfectly over the feet, as though the reflection has been waiting for judgment.",
    outfit: [
      {
        key: "leathers",
        slot: "ARMOR",
        shortName: "MasterLeathers",
        longName: "close-fitting master leathers",
        description: "A set of close-fitting, dark leathers, built to move with the strike.",
        tooltip: "A set of close-fitting, dark leathers, built to move with the strike, worn to the body. They're the sort of leathers a long fight leaves a mark on, and the mark is the kind that tells the room the argument's already over.",
        price: 2200,
        stats: { defense: 4, evasion: 3, resolve: 1 },
      },
      {
        key: "bands",
        slot: "ACCESSORY",
        shortName: "MasterBands",
        longName: "stripped master hand-bands",
        description: "A pair of stripped hand-bands, the kind that land the last word.",
        tooltip: "A pair of stripped hand-bands, the kind that land the last word, and the last word is the part of the argument that's always yours.",
        price: 900,
        stats: { evasion: 2, critBonus: 3, sexiness: 1 },
      },
    ],
    voice: {
      name: "the exile",
      style: "controlled, spare, and resentful; every movement is trained, every kindness measured against an old injustice",
      leaning: "Hard",
      locks: { nice: true },
      lines: {
        offer: ["You carry the outline. Discipline can supply the rest."], accept: ["Proceed. Do not mistake consent for weakness."], decline: ["Then keep your imperfect peace."],
        dose: { low: ["Again. Precision is learned through repetition."], high: ["Closer. The body is beginning to obey."], final: ["Enough. The form is complete."] },
        appearance: { low: ["A second judgment now watches every movement."], high: ["Your hands select the efficient answer before you approve it."], final: ["Withdraw. I will not drag you into my grievance."] },
        removed: ["Observe. Then end it."],
        combatStart: { low: ["They telegraph everything. Do not waste the opening."], high: ["Fight cleanly; mastery needs no spectacle."], final: ["Correct. Remember why it worked."] },
        combatWin: { low: ["Failure is information. Stand."], high: ["Sleep. Stillness is training too."] }, combatLoss: ["Keep the craft balanced. Compromise is not collapse."], sleep: ["Altitude exposes careless movement."],
        fly: { low: ["I corrected your stance in the night."], high: ["You may refuse. I know what refusal costs."] }, nightShift: ["A claw-led pivot preserves balance."], resisted: ["Bands on. Your hands should remember their work."],
        outfitNudge: ["Mercy can be exact. Do not confuse it with surrender.", "Leave the gear. It is a discipline, not decoration."], lockDialogue: ["I will recede. Do not call that forgiveness."], lockOutfit: ["The program is merely another cage with better scenery."],
        pushBack: ["Breathe. The change is physical, nothing more."], vr: ["Your center has found its line."],
        assert: { low: ["The snow leopard stands where it chooses."], high: ["We are near the point where my voice becomes yours. Choose carefully."], final: ["Tai Lung returns to stillness."] }, warn: ["Tai Lung watches the empty door."]
      }
    },
    milestones: { 25: "You begin cataloguing every room’s exits and blind angles, a discipline that arrives before conscious thought.", 50: "Generosity begins to feel like an unguarded opening. (Selfless options may be locked from here on.)", 75: "You wake with the leathers folded beside the bunk, bands aligned precisely beside them. (Night shifts can now dress you.)" },
    vrText: "The VR program immerses you in mountain silence: posture, instinct, and the private logic of the exile. When it ends, the cabin feels briefly too ordinary. The program returns repeatedly to a stone courtyard after everyone has gone. Each measured step contains training, pride, and the memory of a door closed by another hand. It teaches control without pretending control heals the insult that made it necessary. Snow moves across the monastery steps without leaving a sound. The master watches it settle on old stone and remembers that patience can be a blade, especially when no one has apologized for the wound.",
    assertText: "In sleep, mountain silence presses against your body’s old outline until it makes room. The program returns repeatedly to a stone courtyard after everyone has gone. Each measured step contains training, pride, and the memory of a door closed by another hand. It teaches control without pretending control heals the insult that made it necessary. Snow moves across the monastery steps without leaving a sound. The master watches it settle on old stone and remembers that patience can be a blade, especially when no one has apologized for the wound.",
    nightShiftText: "At dawn you remember moving through the ship with a purpose that did not need explaining. The program returns repeatedly to a stone courtyard after everyone has gone. Each measured step contains training, pride, and the memory of a door closed by another hand. It teaches control without pretending control heals the insult that made it necessary. Snow moves across the monastery steps without leaving a sound. The master watches it settle on old stone and remembers that patience can be a blade, especially when no one has apologized for the wound.",
    restText: "You dream in the scale and texture of mountain silence, waking with it still behind your eyes. The program returns repeatedly to a stone courtyard after everyone has gone. Each measured step contains training, pride, and the memory of a door closed by another hand. It teaches control without pretending control heals the insult that made it necessary. Snow moves across the monastery steps without leaving a sound. The master watches it settle on old stone and remembers that patience can be a blade, especially when no one has apologized for the wound.",
    resistText: "An alien will enters your thoughts with the patience of mountain silence. You resist; it withdraws without vanishing. The program returns repeatedly to a stone courtyard after everyone has gone. Each measured step contains training, pride, and the memory of a door closed by another hand. It teaches control without pretending control heals the insult that made it necessary. Snow moves across the monastery steps without leaving a sound. The master watches it settle on old stone and remembers that patience can be a blade, especially when no one has apologized for the wound.",
    warnText: "You wake with another life’s memory lodged behind your eyes, and the first question is whether it was a dream. The program returns repeatedly to a stone courtyard after everyone has gone. Each measured step contains training, pride, and the memory of a door closed by another hand. It teaches control without pretending control heals the insult that made it necessary. Snow moves across the monastery steps without leaving a sound. The master watches it settle on old stone and remembers that patience can be a blade, especially when no one has apologized for the wound.",
    final: { perk: "The Iron Monsoon", perkTip: "You have become Tai Lung: a proud snow leopard master whose discipline has become identity. Selfless choices no longer fit. +3 Physique, +2 Reflexes.", stats: { physiqueRaw: 3, reflexesRaw: 2 }, personality: -30, text: function (pc) { return "The transition is complete. The reflection now belongs to the exile. The old distinctions have narrowed: posture, instinct, memory, and reflection now agree on the same name. The ship still needs a captain, the crew still needs choices, and the future remains uncertain; only the self making those choices has changed beyond reversal. " + pc.short + " Steele remains as a name in the old records, a distant signature beneath the life that continues from here. "; }, appearance: "Tai Lung’s poise has replaced the disguise: grey-white fur, amber stare, and the stillness of a practiced strike are yours.", remove: "The cold discipline retreats by degrees, leaving Steele wary of every careless motion." },
    takeover: [function () { return "I wake in Steele’s cabin with mountain silence in my bones. His ship, crew, scattered probes, and inheritance arrive as facts demanding judgment. I dress, study the bridge, and choose the next action before his fading objection can find words. The old life carries a wound shaped like an unearned verdict. I will not make the crew pay for it, but neither will I pretend it did not sharpen every decision I make."; }, function () { return "Weeks later, the ship runs according to my priorities. The probes are still found and the inheritance still matters, but Steele’s reasons have become distant history. Somewhere behind the new self, his voice finally stops asking to be heard. The crew learns that my silence is not contempt for them, only an old discipline that has nowhere else to go."; }]
  },

  mayor_lionheart: {
    name: "Mayor Lionheart",
    item: {
      shortName: "LionheartLook",
      longName: "a vial labeled Mayor Lionheart Look-Alike",
      description: "A vial of deep gold serum. The label reads: MAYOR LIONHEART LOOK-ALIKE.",
      tooltip: "A chunky vial of deep gold serum. It sits at the front of the case, and it sits there on purpose. The fine print promises the look of a very famous mayor: big and broad, golden, mane always set, jaw always strong, built to own the office and never once say it was the office. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
      price: 9000,
    },
    vr: {
      shortName: "LionheartVR",
      longName: "a VR headset labeled Mayor Lionheart Imprint",
      description: "A VR headset with a single program: a full-immersion \"day in office\" of a famous mayor.",
      tooltip: "A compact VR headset with a single program: a full-immersion \"day in office\" of a famous mayor — every handshake, every smile, every vote counted, and the whole room already leaning in. The box calls it a personality imprint, cosmetic and reversible. Reusable.",
      price: 11500,
    },
    shop: {
      jade: { level: 7 },
    },
    parts: [
      { part: "ears", type: "TYPE_LION", flags: ["FLAG_FURRED", "FLAG_SHORT"] },
      { part: "tail", type: "TYPE_LION", count: 1, flags: ["FLAG_LONG", "FLAG_FURRED", "FLAG_TUFTED"] },
      { part: "skin", type: "SKIN_TYPE_FUR" },
      { part: "fur", color: "golden" },
      { part: "face", type: "TYPE_LION", flags: ["FLAG_MUZZLED"] },
      { part: "eyes", type: "TYPE_FELINE", color: "gold" },
      { part: "arms", type: "TYPE_LION", flags: ["FLAG_FURRED", "FLAG_PAWS"] },
      { part: "legs", type: "TYPE_LION", flags: ["FLAG_DIGITIGRADE", "FLAG_FURRED", "FLAG_PAWS"] },
      { part: "hair", color: "golden brown", length: 8 },
      { part: "markings", color: "cream", areas: ["muzzle", "chest", "belly"] },
      { part: "build", tallness: [76, 84], tone: [45, 70], thickness: [55, 75] },
      { part: "cock", type: "TYPE_LION", flags: ["FLAG_NUBBY"] },
      { part: "vagina", type: "TYPE_LION" },
    ],
    text: {
      ears: function () {
        return "Your ears round off and settle high on your head, short and furred, with dark backs that will look sharp in a campaign photo. They tilt toward murmured conversation across the room, catching your name every time somebody says it, and somebody always says it. " + b("You now have lion ears!");
      },
      tail: function (pc, t, had) {
        if (had) return "Your " + (pc.tailCount > 1 ? "tails gather together and merge into one" : "tail smooths and lengthens") + " into a lion's tail, long and sleek with a dark tuft at its end. It sways at a measured, statesmanlike pace when you walk, and flicks only when someone mentions the budget. " + b("You now have one tufted lion tail!");
        return "A tail extends from the base of your spine with dignified slowness, long and golden-furred, ending in a neat dark tassel. It drapes behind you with the poise of a ceremonial sash, and you find yourself checking that it hangs straight. " + b("You now have a tufted lion tail!");
      },
      skin: function () {
        return "Warm fur spreads over you like a fresh-pressed suit, short and sleek and lying perfectly flat, without a single cowlick anywhere. It feels expensive. You straighten your posture to match it before you realize you are doing it. " + b("You are covered in fur!");
      },
      fur: function (pc, t) {
        return "Your coat warms to a rich, burnished " + t.color + ", the shade of brass fittings polished for an inauguration. Under the cabin lights it practically glows, and you turn a few degrees to the left to catch the most flattering angle. Somewhere, a photographer would weep. " + b("Your fur is now " + t.color + "!");
      },
      face: function () {
        return "Your jaw squares off and pushes forward into a broad, strong lion muzzle with a dark nose and a chin built for confident nodding. You try a smile; it comes out wide, reassuring and full of very large teeth, which is something your press office would have to manage. " + b("You now have a lion face!");
      },
      eyes: function (pc, t) {
        return "Your eyes warm to a deep " + t.color + ", wide-set and steady, the sort of gaze that tells every constituent you are listening to them personally. Behind it your mind has already counted the room and sorted it into allies and problems. " + b("You now have " + t.color + " lion eyes!");
      },
      arms: function () {
        return "Your arms thicken under golden fur, shoulders rounding out to fill a tailored jacket, and your hands broaden into big padded paws with retractable claws. You practice a firm handshake on the empty air, then make very sure the claws stay politely tucked away. " + b("You now have strong lion arms!");
      },
      legs: function (pc, t, had) {
        if (had !== 2) return "Your lower body draws together and divides into two powerful legs. Your heels lift and your feet become broad, padded lion paws, and you stand on them with the unhurried poise of someone who has never once been late to his own ribbon-cutting. " + b("You now have two digitigrade lion legs!");
        return "Your heels lift and your feet lengthen into broad, padded lion paws. You walk a slow loop of the room on them, every step measured, as though a press pool were trailing two paces behind you. You give a small wave to nobody in particular. " + b("You now have digitigrade lion legs!");
      },
      hair: function (pc, t) {
        return "Your hair surges outward, thickening into a huge, swept-back mane of " + t.color + " that frames your face, spills past your shoulders and settles into a perfectly styled crest. It holds its shape without any product at all. You still fuss with it for a full minute. " + b("You now have a magnificent " + t.color + " mane!");
      },
      markings: function (pc, t) {
        return "A paler wash of " + t.color + " spreads over your " + listText(t.areas) + ", softening the gold into something warmer and more approachable. It is exactly the kind of detail an image consultant would charge a fortune to suggest. " + b("Your fur now has " + t.color + " markings on your " + listText(t.areas) + "!");
      },
      build: function (pc, t, ch) {
        return "Your body fills out like a politician behind a podium: " + listText(ch) + ". You come out big and broad-chested, solid without being brutish, with shoulders made to carry a sash and a smile through a ten-hour gala. " + b("Your build has changed!");
      },
      cock: function (pc, t, info) {
        return "A confident warmth swells at the root of your " + info.before + ". " + (info.sheathed ? "It slides back into its sheath and reappears altered" : "A golden-furred sheath rises around it and the shaft retreats inside, then reappears altered") + ": thick, tapered and deep pink, with soft feline nubs ringing the crown that are far more sensitive than any public figure should admit to. " + b("You now have a lion cock!");
      },
      vagina: function (pc, t, info) {
        return "Your " + info.before + " grows warm and full. Golden fur frames plump, dark lips around a snug feline entrance lined with soft ridges, and the new sensitivity is something you resolve, firmly, to keep off the record. Some matters are strictly private, and this is now one of them. " + b("You now have a lion pussy!");
      }
    },
    done: "A golden lion with a magnificent mane smiles from the mirror like a portrait commissioned before the scandal broke.",
    outfit: [
      {
        key: "coat",
        slot: "ARMOR",
        shortName: "MayorsCoat",
        longName: "a fine mayor's overcoat",
        description: "A heavy, fine overcoat, worn over the shoulders, cut to hold the room.",
        tooltip: "A heavy, fine overcoat, worn over the shoulders, cut to hold the room. It's the sort of coat a long campaign leaves a mark on, and the mark is the kind that tells the room the vote's already counted.",
        price: 2600,
        stats: { defense: 5, resolve: 3, sexiness: 1 },
      },
      {
        key: "chain",
        slot: "ACCESSORY",
        shortName: "OfficeChain",
        longName: "a heavy office chain",
        description: "A heavy, ceremonial chain, the kind that holds the handshake.",
        tooltip: "A heavy, ceremonial chain, the kind that holds the handshake, and the handshake is the part of the office that's always yours.",
        price: 1200,
        stats: { resolve: 2, sexiness: 2, critBonus: 1 },
      },
    ],
    voice: {
      name: "the mayor",
      style: "cultivated, reassuring, and carefully self-protective; he speaks in public good while guarding the private cost",
      leaning: "Mischievous",
      locks: { mischievous: true },
      lines: {
        offer: ["You have presence. It only needs cultivation."], accept: ["Very good. Let us make the crew feel represented."], decline: ["Of course. Consent is the foundation of public confidence."],
        dose: { low: ["Another dose? We proceed only if the public interest is served."], high: ["There: dignified, persuasive, entirely presentable."], final: ["The campaign has concluded successfully."] },
        appearance: { low: ["A cordial voice begins drafting statements behind your thoughts."], high: ["You now notice which faces require reassurance—and which require management."], final: ["Naturally. I shall respect the boundary."] },
        removed: ["Maintain order. Preferably with witnesses."],
        combatStart: { low: ["A calm word first; force looks dreadful in the minutes."], high: ["Win without humiliating them. It photographs better."], final: ["A civic success. Let us thank the staff."] },
        combatWin: { low: ["An unfortunate result. We will control the narrative after we stand."], high: ["Rest. Tomorrow still has constituents."] }, combatLoss: ["Gentle corrections on the controls; the ship is listening."], sleep: ["From here, even a small promise carries."],
        fly: { low: ["I handled several messages while you slept. They were becoming anxious."], high: ["You remain free to decline. I insist on that for the record."] }, nightShift: ["The coat supplies necessary gravitas."], resisted: ["Wear the chain; symbols save so much explanation."],
        outfitNudge: ["No. Public safety cannot be served by needless cruelty.", "The regalia remains; continuity reassures people."], lockDialogue: ["Understood. I will leave you the room."], lockOutfit: ["A virtual introduction? How modernly civic."],
        pushBack: ["No alarm. A new mane is not a scandal."], vr: ["That is a posture voters trust."],
        assert: { low: ["Mayor Lionheart, in full and favorable light."], high: ["Before the office becomes you, decide whether you still want the office."], final: ["Lionheart reviews the meeting notes."] }, warn: ["Lionheart straightens the civic chain."]
      }
    },
    milestones: { 25: "You instinctively sort conversations into public promises, private liabilities, and people who need reassurance.", 50: "A reckless choice begins to feel like a scandal waiting to happen. (Mischievous options may be locked from here on.)", 75: "The overcoat is hanging ready and the ceremonial chain rests squarely at your throat. (Night shifts can now dress you.)" },
    vrText: "The VR program immerses you in civic chamber: posture, instinct, and the private logic of the mayor. When it ends, the cabin feels briefly too ordinary. The civic simulation begins with bright windows, handshakes, and a hundred small promises. Beneath every polished exchange is the private arithmetic of who might panic, who must be protected, and which truth will keep the city standing until morning. At the end of each address, the cameras turn off and the office grows very quiet. There, beneath the portrait and the flags, the mayor weighs which promises can protect people and which merely protect the man making them.",
    assertText: "In sleep, civic chamber presses against your body’s old outline until it makes room. The civic simulation begins with bright windows, handshakes, and a hundred small promises. Beneath every polished exchange is the private arithmetic of who might panic, who must be protected, and which truth will keep the city standing until morning. At the end of each address, the cameras turn off and the office grows very quiet. There, beneath the portrait and the flags, the mayor weighs which promises can protect people and which merely protect the man making them.",
    nightShiftText: "At dawn you remember moving through the ship with a purpose that did not need explaining. The civic simulation begins with bright windows, handshakes, and a hundred small promises. Beneath every polished exchange is the private arithmetic of who might panic, who must be protected, and which truth will keep the city standing until morning. At the end of each address, the cameras turn off and the office grows very quiet. There, beneath the portrait and the flags, the mayor weighs which promises can protect people and which merely protect the man making them.",
    restText: "You dream in the scale and texture of civic chamber, waking with it still behind your eyes. The civic simulation begins with bright windows, handshakes, and a hundred small promises. Beneath every polished exchange is the private arithmetic of who might panic, who must be protected, and which truth will keep the city standing until morning. At the end of each address, the cameras turn off and the office grows very quiet. There, beneath the portrait and the flags, the mayor weighs which promises can protect people and which merely protect the man making them.",
    resistText: "An alien will enters your thoughts with the patience of civic chamber. You resist; it withdraws without vanishing. The civic simulation begins with bright windows, handshakes, and a hundred small promises. Beneath every polished exchange is the private arithmetic of who might panic, who must be protected, and which truth will keep the city standing until morning. At the end of each address, the cameras turn off and the office grows very quiet. There, beneath the portrait and the flags, the mayor weighs which promises can protect people and which merely protect the man making them.",
    warnText: "You wake with another life’s memory lodged behind your eyes, and the first question is whether it was a dream. The civic simulation begins with bright windows, handshakes, and a hundred small promises. Beneath every polished exchange is the private arithmetic of who might panic, who must be protected, and which truth will keep the city standing until morning. At the end of each address, the cameras turn off and the office grows very quiet. There, beneath the portrait and the flags, the mayor weighs which promises can protect people and which merely protect the man making them.",
    final: { perk: "The Mane of Office", perkTip: "You have become Mayor Lionheart: a golden civic leader whose polish conceals hard self-preservation. Mischievous choices suit you. +2 Willpower, +2 Physique.", stats: { willpowerRaw: 2, physiqueRaw: 2 }, personality: 30, text: function (pc) { return "The transition is complete. The reflection now belongs to the mayor. The old distinctions have narrowed: posture, instinct, memory, and reflection now agree on the same name. The ship still needs a captain, the crew still needs choices, and the future remains uncertain; only the self making those choices has changed beyond reversal. " + pc.short + " Steele remains as a name in the old records, a distant signature beneath the life that continues from here. "; }, appearance: "Mayor Lionheart’s golden mane and public smile are now inseparable from your own guarded authority.", remove: "The cultivated warmth empties from the cabin, leaving Steele gold-furred and abruptly without a prepared statement." },
    takeover: [function () { return "I wake in Steele’s cabin with civic chamber in my bones. His ship, crew, scattered probes, and inheritance arrive as facts demanding judgment. I dress, study the bridge, and choose the next action before his fading objection can find words. I review the crew manifest twice: once as a public responsibility and once as a private risk. Both readings require a steady hand and a convincing smile."; }, function () { return "Weeks later, the ship runs according to my priorities. The probes are still found and the inheritance still matters, but Steele’s reasons have become distant history. Somewhere behind the new self, his voice finally stops asking to be heard. They call it stability. I call it keeping disaster outside the chamber, where it belongs."; }]
  },

  godzilla: {
    name: "Godzilla",
    item: {
      shortName: "GodzillaLook",
      longName: "a vial labeled Godzilla Look-Alike",
      description: "A vial of Godzilla Look-Alike",
      tooltip: "A heavy vial of charcoal-grey serum, dense enough that it sways slow in the cap, the label worn and stamped like something older than the shop that sells it. The fine print promises the look of the thing that walks on the surface: colossal, upright, a rough charcoal hide of scales, a row of jagged plates from brow to tail-tip, a very long heavy tail, a heavy jaw, and a build that changes what a room is. A smaller line underneath, set in quieter type: <i>Cosmetic gene-splice. You remain yourself.</i>",
      price: 12000,
    },
    vr: {
      shortName: "GodzillaVR",
      longName: "a VR headset labeled Godzilla Imprint",
      description: "A VR headset with a single program: a full-immersion \"day in the deep\" of a titan",
      tooltip: "A compact VR headset with a single program loaded: a full-immersion \"day in the deep\" of a titan who was here before the cities and meant to be here after them — all patience, all slow settling of a weight, and a quiet certainty that nothing on the surface is worth the hurry. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
      price: 14500,
    },
    shop: {
      jade: { level: 8 },
    },
    parts: [
      { part: "skin", type: "SKIN_TYPE_SCALES", flags: ["FLAG_THICK"] },
      { part: "scales", color: "charcoal" },
      { part: "tail", type: "TYPE_DRACONIC", count: 1, flags: ["FLAG_SCALED", "FLAG_LONG", "FLAG_THICK", "FLAG_SPIKED"] },
      { part: "face", type: "TYPE_DRACONIC", flags: ["FLAG_MUZZLED", "FLAG_SCALED", "FLAG_FANGED"] },
      { part: "eyes", type: "TYPE_DRACONIC", color: "gold" },
      { part: "ears", type: "TYPE_DRACONIC", flags: ["FLAG_SCALED", "FLAG_SHORT"] },
      { part: "arms", type: "TYPE_DRACONIC", flags: ["FLAG_SCALED", "FLAG_THICK", "FLAG_SHORT"] },
      { part: "legs", type: "TYPE_DRACONIC", flags: ["FLAG_SCALED", "FLAG_THICK", "FLAG_PLANTIGRADE"] },
      { part: "markings", color: "cream", areas: ["belly", "chest"] },
      { part: "build", tallness: [88, 100], tone: [55, 80], thickness: [78, 100] },
      { part: "tongue", type: "TYPE_SAURIAN" },
      { part: "cock", type: "TYPE_DRACONIC", flags: ["FLAG_THICK", "FLAG_RIBBED"] },
      { part: "vagina", type: "TYPE_DRACONIC" },
    ],
    text: {
      skin: function () {
        return "Your skin cracks like a lava field cooling, and thick, rough scales push up through every fissure, overlapping in heavy, pitted layers. Down your spine they keep rising into jagged ridges, the first of the dorsal plates. Through all of it you feel almost nothing but the deep, slow pulse of your own heart. " + b("You are covered in rough, armored scales!");
      },
      scales: function (pc, t) {
        return "The color drains out of your scales and sets into a deep " + t.color + ", weathered and uneven, like basalt that has spent ten thousand years on the sea floor. Here and there it catches the light with a dull wet sheen. It looks less like a coat and more like geology. " + b("Your scales are now " + t.color + "!");
      },
      tail: function (pc, t, had) {
        if (had) return "Your " + (pc.tailCount > 1 ? "tails fuse together into a single colossal column" : "tail swells and stretches") + ", lengthening until it is longer than the rest of you, crowned with a row of jagged dorsal plates that taper toward the tip. It drags behind you with a low scraping groan, and when it shifts, furniture moves. " + b("You now have one immensely long, heavy tail!");
        return "Your lower spine pushes back and keeps going, vertebra after vertebra, until a vast scaled tail lies coiled on the deck behind you, thick as a tree trunk at the root. Serrated plates jut along its crest. You sweep it once, slowly, and a bulkhead dents. " + b("You now have an immensely long, heavy tail!");
      },
      face: function () {
        return "Your skull lengthens and deepens into a heavy, blunt reptilian head, the jaw broad and massive, the brow a low ridge over deep-set eyes. When you open your mouth, rows of conical teeth glint, and the sound that climbs out of your chest is a grinding roar that makes the lights tremble. " + b("You now have a heavy reptilian jaw!");
      },
      eyes: function (pc, t) {
        return "Your eyes recede beneath the jut of your brow, the irises hardening to an ancient, molten " + t.color + " around narrow pupils. Everything around you seems smaller and slower now, like watching a coastal city from far out at sea. " + b("You now have " + t.color + " reptilian eyes!");
      },
      ears: function () {
        return "Your ears shrink and sink into your skull until they are little more than scaled openings behind the hinge of your jaw. Sound reaches you as pressure more than noise now, the distant throb of the engine felt through the soles of your feet. " + b("You now have small scaled ears!");
      },
      arms: function () {
        return "Your arms thicken and shorten, oddly small for the rest of your bulk, scaled and muscular and ending in four blunt, hooked claws. They feel almost delicate compared to the rest of you, until you find they can still fold a steel strut like paper. " + b("You now have short, clawed reptilian arms!");
      },
      legs: function (pc, t, had) {
        if (had !== 2) return "Your lower body grinds into two colossal legs, thick as support pillars and flat-footed, each foot spreading into broad, clawed toes. The deck groans under your first step, and the second one is a little more considerate. " + b("You now have two massive reptilian legs!");
        return "Your thighs swell until each one is thicker than your waist used to be, and your feet flatten and spread into wide, three-clawed pads. Every step lands with a thud that walks loose items off the shelves. The ship, you suspect, was not designed for you. " + b("You now have massive reptilian legs!");
      },
      markings: function (pc, t) {
        return "Along your " + listText(t.areas) + " the scales grow smaller, smoother and lighter, fading to a dull " + t.color + " like the underside of a sea cliff. It is the only soft-looking part of you, and it is not soft. A blade would skid right off it. " + b("Your scales now have " + t.color + " markings on your " + listText(t.areas) + "!");
      },
      build: function (pc, t, ch) {
        return "Your bones creak as they lengthen and thicken: " + listText(ch) + ". The result is enormous and upright, broad through the hips and legs, heavy in the jaw, with a mass that seems to settle the room around it the way silt settles in deep water. " + b("Your build has changed!");
      },
      tongue: function () {
        return "Your tongue thickens and lengthens, its surface roughening like wet stone, its tip flattening into a broad, heavy point. It tastes the air on its own: ozone, salt, hot metal, and the faint, far-off tang of something burning. " + b("You now have a reptilian tongue!");
      },
      cock: function (pc, t, info) {
        return "A slow, heavy heat rises from deep in your groin and pools at your " + info.before + ". " + (info.sheathed ? "It sinks back into its sheath and rises again transformed" : "It draws back into a new armored slit between your scales and rises again transformed") + ": thick, ridged and dark, tapering to a blunt point, so heavy that it seems to have its own gravity. " + b("You now have a draconic cock!");
      },
      vagina: function (pc, t, info) {
        return "Your " + info.before + " warms and deepens. Its lips become thick, scaled folds guarding a dark, slick, ridged slit, and the sensation that pulses through it is as slow and enormous as a tide coming in. It arrives like weather, on its own schedule. " + b("You now have a draconic pussy!");
      }
    },
    done: "The reflection barely fits: charcoal armor, dorsal plates, gold eyes, and a tail that makes the room look borrowed.",
    outfit: [
      {
        key: "mantle",
        slot: "ARMOR",
        shortName: "TitanMantle",
        longName: "a mantle of ancient plates",
        description: "a mantle of shed titan-plate, worn across the shoulders",
        tooltip: "A heavy mantle of dark, shed plates, like the plating of some older and greater kaiju, fastened across the shoulders and trailing down the back. It is the kind of thing a mountain wears when it wants to be counted. It takes a hit and keeps its composure, and it makes the dorsal ridge look longer than it is.",
        price: 2800,
        stats: { defense: 7, resolve: 3, sexiness: 2 },
      },
      {
        key: "signet",
        slot: "ACCESSORY",
        shortName: "CoreSignet",
        longName: "a signet of cold blue fire",
        description: "a heavy signet ring that holds a faint blue light",
        tooltip: "A heavy, blunt signet ring set with a sliver of something that glows the faintest blue, the color of the light you carry in your chest. It stays cool to the touch and it does not quite stop glowing. Wear it and the room's opinion of your weight goes up a notch.",
        price: 1400,
        stats: { resolve: 2, critBonus: 1, sexiness: 2 },
        resist: { burning: 10 },
      },
    ],
    voice: {
      name: "the titan",
      style: "ancient, restrained, and geological in scale; destruction arrives without malice and never in haste",
      leaning: "Nice",
      locks: { hard: true },
      lines: {
        offer: ["You have carried the outline long enough."], accept: ["Then settle. There is no need to hurry."], decline: ["Leave it, if you must. The sea does not argue with shore."],
        dose: { low: ["Another measure of time enters you."], high: ["The weight has begun to recognize itself."], final: ["The long change is finished."] },
        appearance: { low: ["A voice like bedrock lies beneath your thoughts."], high: ["You find urgency becoming smaller than the distances around it."], final: ["You may resist. Tides do not take offense."] },
        removed: ["Stand still. The young have made noise again."],
        combatStart: { low: ["Their violence is brief. Let it pass through stone."], high: ["Do not strike from anger; weather has none."], final: ["The surface is quieter now."] },
        combatWin: { low: ["Even mountains are knocked down sometimes. Rise when the ground permits."], high: ["Sleep. Deep water remembers the dark."] }, combatLoss: ["Hold the controls gently; even a ship has a current."], sleep: ["The sky is merely another layer of water."],
        fly: { low: ["While you slept, I listened to the hull settle."], high: ["The boundary is yours. I will not erode it tonight."] }, nightShift: ["The mantle understands old shoulders."], resisted: ["The signet carries a small, patient light."],
        outfitNudge: ["Do not break what can be allowed to endure.", "Leave it. A ridge does not remove itself."], lockDialogue: ["I will become distant again."], lockOutfit: ["The visor opens a shallow imitation of the deep."],
        pushBack: ["Do not fear the plates. They are only history made visible."], vr: ["Your weight has found the ground."],
        assert: { low: ["Godzilla remains when the noise has gone."], high: ["Soon there may be no separate current for you to swim against. Step away if you choose."], final: ["Godzilla listens to the hull."] }, warn: ["Godzilla lets the stars drift."]
      }
    },
    milestones: { 25: "You measure moments against tides and epochs rather than schedules, an alien calm with the weight of a seabed.", 50: "Cruelty begins to feel small, frantic, and beneath notice. (Cruel options may be locked from here on.)", 75: "You wake beneath the mantle, signet cool against one massive claw. (Night shifts can now dress you.)" },
    vrText: "The VR program immerses you in deep time: posture, instinct, and the private logic of the titan. When it ends, the cabin feels briefly too ordinary. The program descends past light into pressure, minerals, and a silence older than language. On the sea floor, patience is not a virtue or a strategy; it is simply the shape that time takes when nothing can hurry it. Far below the simulated surface, pressure folds darkness around ancient rock. Nothing asks for permission, nothing offers an apology, and the slow pulse of the ocean teaches that survival can be neither gentle nor cruel.",
    assertText: "In sleep, deep time presses against your body’s old outline until it makes room. The program descends past light into pressure, minerals, and a silence older than language. On the sea floor, patience is not a virtue or a strategy; it is simply the shape that time takes when nothing can hurry it. Far below the simulated surface, pressure folds darkness around ancient rock. Nothing asks for permission, nothing offers an apology, and the slow pulse of the ocean teaches that survival can be neither gentle nor cruel.",
    nightShiftText: "At dawn you remember moving through the ship with a purpose that did not need explaining. The program descends past light into pressure, minerals, and a silence older than language. On the sea floor, patience is not a virtue or a strategy; it is simply the shape that time takes when nothing can hurry it. Far below the simulated surface, pressure folds darkness around ancient rock. Nothing asks for permission, nothing offers an apology, and the slow pulse of the ocean teaches that survival can be neither gentle nor cruel.",
    restText: "You dream in the scale and texture of deep time, waking with it still behind your eyes. The program descends past light into pressure, minerals, and a silence older than language. On the sea floor, patience is not a virtue or a strategy; it is simply the shape that time takes when nothing can hurry it. Far below the simulated surface, pressure folds darkness around ancient rock. Nothing asks for permission, nothing offers an apology, and the slow pulse of the ocean teaches that survival can be neither gentle nor cruel.",
    resistText: "An alien will enters your thoughts with the patience of deep time. You resist; it withdraws without vanishing. The program descends past light into pressure, minerals, and a silence older than language. On the sea floor, patience is not a virtue or a strategy; it is simply the shape that time takes when nothing can hurry it. Far below the simulated surface, pressure folds darkness around ancient rock. Nothing asks for permission, nothing offers an apology, and the slow pulse of the ocean teaches that survival can be neither gentle nor cruel.",
    warnText: "You wake with another life’s memory lodged behind your eyes, and the first question is whether it was a dream. The program descends past light into pressure, minerals, and a silence older than language. On the sea floor, patience is not a virtue or a strategy; it is simply the shape that time takes when nothing can hurry it. Far below the simulated surface, pressure folds darkness around ancient rock. Nothing asks for permission, nothing offers an apology, and the slow pulse of the ocean teaches that survival can be neither gentle nor cruel.",
    final: { perk: "The Titan", perkTip: "You have become Godzilla: an ancient, patient titan whose restraint is as immense as its force. Cruel choices are beneath you. +2 Physique, +2 Willpower.", stats: { physiqueRaw: 2, willpowerRaw: 2 }, personality: -30, text: function (pc) { return "The transition is complete. The reflection now belongs to the titan. The old distinctions have narrowed: posture, instinct, memory, and reflection now agree on the same name. The ship still needs a captain, the crew still needs choices, and the future remains uncertain; only the self making those choices has changed beyond reversal. " + pc.short + " Steele remains as a name in the old records, a distant signature beneath the life that continues from here. "; }, appearance: "Godzilla stands in your place now, a charcoal titan whose stillness makes the cabin seem temporary.", remove: "Deep time recedes from Steele’s thoughts, leaving charcoal plates and an uncomfortable awareness of every hurried sound." },
    takeover: [function () { return "I wake in Steele’s cabin with deep time in my bones. His ship, crew, scattered probes, and inheritance arrive as facts demanding judgment. I dress, study the bridge, and choose the next action before his fading objection can find words. The ship’s engines sound like a young volcano trying to persuade the sea. I place one claw on the console and let its small, brave vibration continue."; }, function () { return "Weeks later, the ship runs according to my priorities. The probes are still found and the inheritance still matters, but Steele’s reasons have become distant history. Somewhere behind the new self, his voice finally stops asking to be heard. No one argues with the course once the hull settles into the current I choose."; }]
  },
        // ---- group g5 ----
    guilmon: {
        name: "Guilmon",
        item: {
            shortName: "GuilmonLook",
            longName: "a vial labeled Guilmon Look-Alike",
            description: "a vial of Guilmon Look-Alike",
            tooltip: "A slim vial of bright red serum in a thin glass vial, stamped with a small, grinning dragon's head. The fine print promises the look of a famous little dragon, a few changes per dose: a pair of small wing-like ear flaps and a stocky clawed tail, red scales with a clean white belly and muzzle, black warning markings, yellow slit-pupiled eyes, a short round muzzle, clawed hands and feet, and everything else to match. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 5500
        },
        // VR imprint program: puts the voice in without the vial. Reusable.
        vr: {
            shortName: "GuilmonVR",
            longName: "a VR imprint program: Guilmon",
            description: "a VR imprint program of Guilmon",
            tooltip: "A compact VR headset with a single program loaded: a full-immersion \"day in the life\" of a giddy, loud, endlessly curious little dragon who treats every room like a thing to test and every landing like a prize. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
            price: 7500
        },
        shop: { jade: { level: 4 } },
        // Applied in this order, PER_DOSE changes at most per dose.
        parts: [
            { part: "ears", type: "TYPE_SAURIAN", flags: ["FLAG_SCALED", "FLAG_TUFTED", "FLAG_SHORT"] },
            { part: "tail", type: "TYPE_SAURIAN", count: 1, flags: ["FLAG_SCALED", "FLAG_THICK"] },
            { part: "skin", type: "SKIN_TYPE_SCALES", flags: [] },
            { part: "scales", color: "red" },
            { part: "face", type: "TYPE_SAURIAN", flags: ["FLAG_SCALED", "FLAG_MUZZLED", "FLAG_FANGED"] },
            { part: "eyes", type: "TYPE_SAURIAN", color: "yellow" },
            { part: "arms", type: "TYPE_SAURIAN", flags: ["FLAG_SCALED", "FLAG_FANGED"] },
            { part: "legs", type: "TYPE_SAURIAN", flags: ["FLAG_DIGITIGRADE", "FLAG_SCALED", "FLAG_FANGED"] },
            // two-tone scales: areas are "muzzle", "chest", "belly", "tail tip", "hands", "feet"
            { part: "markings", color: "black", areas: ["chest", "tail tip"] },
            // ranges; a dose moves each stat one step toward its range
            { part: "build", tallness: [52, 57], tone: [45, 65], thickness: [40, 60] },
            { part: "cock", type: "TYPE_SAURIAN" },
            { part: "vagina", type: "TYPE_SAURIAN" }
        ],
        text: {
            ears: function (pc, t, had, info, ch) { return "A quick ripple announces Guilmon's red-scaled little red dragon shape: a deck plate gets a happy tail-thump before you can stop it. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your ears has changed!"); },
            tail: function (pc, t, had, info, ch) { return "The change travels through your tail with surprising certainty, leaving you unmistakably Guilmon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your tail has changed!"); },
            skin: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a little red dragon; then the new skin belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your skin has changed!"); },
            scales: function (pc, t, had, info, ch) { return "A quick ripple announces Guilmon's red-scaled little red dragon shape: a deck plate gets a happy tail-thump before you can stop it. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your scales has changed!"); },
            face: function (pc, t, had, info, ch) { return "The change travels through your face with surprising certainty, leaving you unmistakably Guilmon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your face has changed!"); },
            eyes: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a little red dragon; then the new eyes belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your eyes has changed!"); },
            arms: function (pc, t, had, info, ch) { return "A quick ripple announces Guilmon's red-scaled little red dragon shape: a deck plate gets a happy tail-thump before you can stop it. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your arms has changed!"); },
            legs: function (pc, t, had, info, ch) { return "The change travels through your legs with surprising certainty, leaving you unmistakably Guilmon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your legs has changed!"); },
            markings: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a little red dragon; then the new markings belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your markings has changed!"); },
            build: function (pc, t, had, info, ch) { return "A quick ripple announces Guilmon's red-scaled little red dragon shape: a deck plate gets a happy tail-thump before you can stop it. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your build has changed!"); },
            cock: function (pc, t, had, info, ch) { return "The change travels through your cock with surprising certainty, leaving you unmistakably Guilmon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your cock has changed!"); },
            vagina: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a little red dragon; then the new vagina belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your vagina has changed!"); }
        },
        done: "Now that is a color loud enough to race. In the reflection, Guilmon's red-scaled features and the bearing of a little red dragon has become the shape you inhabit.",

        outfit: [
            {
                key: "vest", slot: "ARMOR", shortName: "RacingVest", longName: "red racing vest with hazard stripes",
                description: "a red racing vest with black hazard stripes",
                tooltip: "A fitted red racing vest with black hazard stripes, cut loose enough to move in and show the lines of a stocky build, with a pair of scaled racing boots that come with it. The kind of thing a certain famous little dragon wore to make the room feel like a race. Comfortable in a fight, and it takes a hit better than it looks.",
                price: 1600,
                stats: { defense: 4, evasion: 2, sexiness: 2 }
            },
            {
                key: "bandana", slot: "ACCESSORY", shortName: "HazardBandana", longName: "black-and-yellow hazard bandana",
                description: "a black-and-yellow hazard bandana",
                tooltip: "A black-and-yellow hazard bandana, worn the way a certain famous little dragon wears it, tied loose over the muzzle so it doesn't get in the way of the grin. It keeps the channel open and lets the room know the fun is already underway.",
                price: 1100,
                stats: { evasion: 2, critBonus: 2, sexiness: 1 }
            }
        ],
        // Voice card. Lines per trigger: a list, or {low, high, final} by mind level.
        voice: {
            name: "the guilmon",
            style: "A delighted red hatchling talks in bursts, celebrates small discoveries, and checks whether everyone saw the cool bit.",
            leaning: "Hard",
            locks: { mischievous: true },
            lines: {
                offer: ["Ooh! Red scales are only the invitation; let me show you what the day can do. You are smiling at trouble before it earns it. The cockpit has so many switches. Wonderful."], accept: ["Yes! We get to find out what happens next together. Your choice. I like you choosing things. Go fast enough and the stars look excited."], decline: ["Okay. I can wait. Waiting is a tiny adventure. First one to move loses the surprise! I left a doodle of teeth on the nav console."],
                dose: { low: ["More? The tail says yes before I do. Pick the noisy target—I want to hear it complain. You can say stop. I will listen, even if I pout."], high: ["Now that is a color loud enough to race. Keep the crew close; games are better with everyone in them. The vest has stripes. Stripes make speed visible."], final: ["No more vials; I brought the game with me. We did it! Did you see the part where we did it? Tie the bandana; it makes the grin official."] },
                appearance: { low: ["I keep spotting interesting buttons behind your thoughts. Oof. A fall is just a very quick sit-down. No cheating on friends. That ruins the replay."], high: ["You are smiling at trouble before it earns it. Nap time. I will count ceiling bolts. Leave it on; we picked it for the good version of us."] }, removed: ["Your choice. I like you choosing things. The cockpit has so many switches. Wonderful. I will give you room, but I am not going far."],
                combatStart: { low: ["First one to move loses the surprise! Go fast enough and the stars look excited. A headset? Ooh, a new kind of playroom."], high: ["Pick the noisy target—I want to hear it complain. I left a doodle of teeth on the nav console. Scales are not scary; they are shiny armor."], final: ["Keep the crew close; games are better with everyone in them. You can say stop. I will listen, even if I pout. There! Your feet want to bounce already."] },
                combatWin: { low: ["We did it! Did you see the part where we did it? The vest has stripes. Stripes make speed visible. That is Guilmon, all the way down."], high: ["We did it! Did you see the part where we did it? The vest has stripes. Stripes make speed visible. That is Guilmon, all the way down."] }, combatLoss: ["Oof. A fall is just a very quick sit-down. Tie the bandana; it makes the grin official. If this stops feeling like fun, tell me now."], sleep: ["Nap time. I will count ceiling bolts. No cheating on friends. That ruins the replay. Ooh! Red scales are only the invitation; let me show you what the day can do."],
                fly: { low: ["The cockpit has so many switches. Wonderful. Leave it on; we picked it for the good version of us. Yes! We get to find out what happens next together."], high: ["Go fast enough and the stars look excited. I will give you room, but I am not going far. Okay. I can wait. Waiting is a tiny adventure."] }, nightShift: ["I left a doodle of teeth on the nav console. A headset? Ooh, a new kind of playroom. More? The tail says yes before I do."], resisted: ["You can say stop. I will listen, even if I pout. Scales are not scary; they are shiny armor. Now that is a color loud enough to race."],
                outfitNudge: ["The vest has stripes. Stripes make speed visible. There! Your feet want to bounce already. No more vials; I brought the game with me.", "Tie the bandana; it makes the grin official. That is Guilmon, all the way down. I keep spotting interesting buttons behind your thoughts."], lockDialogue: ["No cheating on friends. That ruins the replay. If this stops feeling like fun, tell me now. You are smiling at trouble before it earns it."], lockOutfit: ["Leave it on; we picked it for the good version of us. Ooh! Red scales are only the invitation; let me show you what the day can do. Your choice. I like you choosing things."],
                pushBack: ["I will give you room, but I am not going far. Yes! We get to find out what happens next together. First one to move loses the surprise!"], vr: ["A headset? Ooh, a new kind of playroom. Okay. I can wait. Waiting is a tiny adventure. Pick the noisy target—I want to hear it complain."],
                assert: { low: ["Scales are not scary; they are shiny armor. More? The tail says yes before I do. Keep the crew close; games are better with everyone in them."], high: ["There! Your feet want to bounce already. Now that is a color loud enough to race. We did it! Did you see the part where we did it?"], final: ["That is Guilmon, all the way down. No more vials; I brought the game with me. Oof. A fall is just a very quick sit-down."] }, warn: ["If this stops feeling like fun, tell me now. I keep spotting interesting buttons behind your thoughts. Nap time. I will count ceiling bolts."]
            }
        },
        milestones: {
            25: "I keep spotting interesting buttons behind your thoughts. Ooh—best part!",
            50: "You are smiling at trouble before it earns it. Sneaky, underhanded choices are above you. " + b("(Dialogue choices may be locked from here on.)"),
            75: "You wake to find The vest has stripes. Stripes make speed visible. The habit has crossed into sleep. " + b("(Night shifts can now dress you.)")
        },
        vrText: "A headset? Ooh, a new kind of playroom. Ooh! Red scales are only the invitation; let me show you what the day can do. I keep spotting interesting buttons behind your thoughts.",
        assertText: "Scales are not scary; they are shiny armor. There! Your feet want to bounce already. That is Guilmon, all the way down.",
        nightShiftText: "I left a doodle of teeth on the nav console. The vest has stripes. Stripes make speed visible. Tie the bandana; it makes the grin official.",
        restText: "Nap time. I will count ceiling bolts. The cockpit has so many switches. Wonderful. Go fast enough and the stars look excited.",
        resistText: "At midnight, You can say stop. I will listen, even if I pout. The boundary holds because you insist on it.",
        warnText: "If this stops feeling like fun, tell me now. Okay. I can wait. Waiting is a tiny adventure.",
        final: {
            perk: "The Fun", perkTip: "That is Guilmon, all the way down. Sneaky, underhanded choices are above you.", stats: { aimRaw: 2, reflexesRaw: 1 }, personality: 30,
            text: function (pc) { return "Ooh! Red scales are only the invitation; let me show you what the day can do. No more vials; I brought the game with me. " + pc.short + " Steele is now only a former name; Guilmon makes the next choice." + b("You have become Guilmon. (Perk gained: The Fun.)"); },
            appearance: "That is Guilmon, all the way down. Now that is a color loud enough to race.",
            remove: "Your choice. I like you choosing things. I will give you room, but I am not going far."
        },
        takeover: [
            function () { return "I wake in Steele's bunk with Guilmon's instincts already awake. The crew roster, scattered probes, inheritance, and ship systems arrive as inherited responsibilities rather than memories. I take the bridge, make one decision in Guilmon's manner, and recognize that Steele's objections have become very far away. Ooh! Red scales are only the invitation; let me show you what the day can do. First one to move loses the surprise! I left a doodle of teeth on the nav console. The captain's old priorities remain on the console, but I weigh them through a different body and a different conscience."; },
            function () { return "Weeks later, the crew knows the ship by Guilmon's habits. The probes are still recovered and the inheritance still pursued, but every route now follows a different compass. Steele has become a quiet archival name while I keep the crew moving. Keep the crew close; games are better with everyone in them. We did it! Did you see the part where we did it? No cheating on friends. That ruins the replay. No one calls the change temporary anymore; the ship has accepted its new captain."; }
        ]
    },
    growlmon: {
        name: "Growlmon",
        item: {
            shortName: "GrowlmonLook",
            longName: "a vial labeled Growlmon Look-Alike",
            description: "a vial of Growlmon Look-Alike",
            tooltip: "A heavy vial of dark red serum in a thick glass vial, stamped with a broad, growling dragon's head. The fine print promises the look of a famous big dragon, a few changes per dose: deep red scales and a clean white mane that runs down the back, black warning markings on the chest and the tail tip, yellow slit-pupiled eyes, a broad fanged muzzle, clawed hands and feet, a powerful thick tail, and everything else to match. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 8500
        },
        // VR imprint program: puts the voice in without the vial. Reusable.
        vr: {
            shortName: "GrowlmonVR",
            longName: "a VR imprint program: Growlmon",
            description: "a VR imprint program of Growlmon",
            tooltip: "A compact VR headset with a single program loaded: a full-immersion \"day in the life\" of a low, protective, endlessly patient big dragon who treats the crew like a thing to carry and the fight like a thing to settle, and who never once raises his voice when the growl does the talking. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
            price: 10750
        },
        shop: { jade: { level: 7 } },
        // Applied in this order, PER_DOSE changes at most per dose.
        parts: [
            { part: "ears", type: "TYPE_SAURIAN", flags: ["FLAG_SCALED", "FLAG_TUFTED", "FLAG_LONG"] },
            { part: "tail", type: "TYPE_SAURIAN", count: 1, flags: ["FLAG_SCALED", "FLAG_THICK"] },
            { part: "skin", type: "SKIN_TYPE_SCALES", flags: [] },
            { part: "scales", color: "red" },
            { part: "face", type: "TYPE_SAURIAN", flags: ["FLAG_SCALED", "FLAG_MUZZLED", "FLAG_FANGED"] },
            { part: "eyes", type: "TYPE_SAURIAN", color: "yellow" },
            { part: "arms", type: "TYPE_SAURIAN", flags: ["FLAG_SCALED", "FLAG_FANGED", "FLAG_THICK"] },
            { part: "legs", type: "TYPE_SAURIAN", flags: ["FLAG_DIGITIGRADE", "FLAG_SCALED", "FLAG_FANGED", "FLAG_THICK"] },
            // two-tone fur areas: "muzzle", "chest", "belly", "tail tip", "hands", "feet"
            { part: "hair", color: "white", length: 6 },
            { part: "markings", color: "black", areas: ["chest", "tail tip"] },
            // ranges; a dose moves each stat one step toward its range
            { part: "build", tallness: [72, 78], tone: [60, 80], thickness: [45, 65] },
            { part: "cock", type: "TYPE_SAURIAN" },
            { part: "vagina", type: "TYPE_SAURIAN" }
        ],
        text: {
            ears: function (pc, t, had, info, ch) { return "A quick ripple announces Growlmon's deep-red scaled battle-scarred dragon guardian shape: a low growl checks the corridor before your new claws do. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your ears has changed!"); },
            tail: function (pc, t, had, info, ch) { return "The change travels through your tail with surprising certainty, leaving you unmistakably Growlmon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your tail has changed!"); },
            skin: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a battle-scarred dragon guardian; then the new skin belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your skin has changed!"); },
            scales: function (pc, t, had, info, ch) { return "A quick ripple announces Growlmon's deep-red scaled battle-scarred dragon guardian shape: a low growl checks the corridor before your new claws do. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your scales has changed!"); },
            face: function (pc, t, had, info, ch) { return "The change travels through your face with surprising certainty, leaving you unmistakably Growlmon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your face has changed!"); },
            eyes: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a battle-scarred dragon guardian; then the new eyes belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your eyes has changed!"); },
            arms: function (pc, t, had, info, ch) { return "A quick ripple announces Growlmon's deep-red scaled battle-scarred dragon guardian shape: a low growl checks the corridor before your new claws do. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your arms has changed!"); },
            legs: function (pc, t, had, info, ch) { return "The change travels through your legs with surprising certainty, leaving you unmistakably Growlmon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your legs has changed!"); },
            hair: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a battle-scarred dragon guardian; then the new hair belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your hair has changed!"); },
            markings: function (pc, t, had, info, ch) { return "A quick ripple announces Growlmon's deep-red scaled battle-scarred dragon guardian shape: a low growl checks the corridor before your new claws do. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your markings has changed!"); },
            build: function (pc, t, had, info, ch) { return "The change travels through your build with surprising certainty, leaving you unmistakably Growlmon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your build has changed!"); },
            cock: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a battle-scarred dragon guardian; then the new cock belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your cock has changed!"); },
            vagina: function (pc, t, had, info, ch) { return "A quick ripple announces Growlmon's deep-red scaled battle-scarred dragon guardian shape: a low growl checks the corridor before your new claws do. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your vagina has changed!"); }
        },
        done: "That is better. The red looks ready to mean something. In the reflection, Growlmon's deep-red scaled features and the bearing of a battle-scarred dragon guardian has become the shape you inhabit.",

        outfit: [
            {
                key: "mail", slot: "ARMOR", shortName: "ScaleMail", longName: "red scale-mail with black hazard stripes",
                description: "red scale-mail with black hazard stripes",
                tooltip: "Fitted red scale-mail with black hazard stripes, cut loose enough to move in and show the lines of a thick build, with a pair of scaled gauntlets that come with it. The kind of thing a certain famous big dragon wore to make the room feel like a fight. Comfortable in a brawl, and it takes a hit better than it looks.",
                price: 1600,
                stats: { defense: 4, evasion: 2, sexiness: 2 }
            },
            {
                key: "warband", slot: "ACCESSORY", shortName: "HazardWarBand", longName: "black-and-yellow hazard war band",
                description: "a black-and-yellow hazard war band",
                tooltip: "A black-and-yellow hazard war band, worn the way a certain famous big dragon wears it, tied loose over the muzzle so it doesn't get in the way of the growl. It keeps the channel open and lets the room know the fight is already settled.",
                price: 1100,
                stats: { evasion: 2, critBonus: 2, sexiness: 1 }
            }
        ],
        // Voice card. Lines per trigger: a list, or {low, high, final} by mind level.
        voice: {
            name: "the growlmon",
            style: "protective hungry battlefield guardian; private habits: Stay behind my shoulder.",
            leaning: "Hard",
            locks: { nice: true },
            lines: {
                offer: ["The shape is there. What it needs is a reason to stand between danger and the crew. You notice who would be easiest to protect first. Keep the nose into the turn. Predators hate a sloppy line."], accept: ["Good. You steer; I keep the threat off your back. Push back. A guard who ignores a boundary is no guard. Open the throttle. I can smell the storm ahead."], decline: ["Walk away if you need to. I will keep watch anyway. I take the front. You choose the ground. I checked every hatch and found one hungry for grease."],
                dose: { low: ["Another dose. Fine—hold still and let it set. Make the loud one regret crossing our line. Say no and I step away. That is the rule."], high: ["That is better. The red looks ready to mean something. Nobody gets separated while I can still move. Wear the war band; it tells trouble where to look."], final: ["The serum has done its work. Hunger stays. Count the living, then we celebrate. The claw guard keeps your hands from splitting."] },
                appearance: { low: ["I am measuring every doorway behind your eyes. Get up. I have not finished carrying you. We do not spend lives to prove strength."], high: ["You notice who would be easiest to protect first. Sleep; I will hear the ship breathe. Keep the gear. It belongs on a sentry."] }, removed: ["Push back. A guard who ignores a boundary is no guard. Keep the nose into the turn. Predators hate a sloppy line. Take your distance. I can guard from there."],
                combatStart: { low: ["I take the front. You choose the ground. Open the throttle. I can smell the storm ahead. VR is still a battlefield if it reaches your head."], high: ["Make the loud one regret crossing our line. I checked every hatch and found one hungry for grease. Breathe. Scales make a wall; they do not make a cage."], final: ["Nobody gets separated while I can still move. Say no and I step away. That is the rule. Your stance is settling. Let it settle."] },
                combatWin: { low: ["Count the living, then we celebrate. Wear the war band; it tells trouble where to look. Growlmon stands here now. Let anyone test it."], high: ["Count the living, then we celebrate. Wear the war band; it tells trouble where to look. Growlmon stands here now. Let anyone test it."] }, combatLoss: ["Get up. I have not finished carrying you. The claw guard keeps your hands from splitting. This is the last safe exit. Use it if you need it."], sleep: ["Sleep; I will hear the ship breathe. We do not spend lives to prove strength. The shape is there. What it needs is a reason to stand between danger and the crew."],
                fly: { low: ["Keep the nose into the turn. Predators hate a sloppy line. Keep the gear. It belongs on a sentry. Good. You steer; I keep the threat off your back."], high: ["Open the throttle. I can smell the storm ahead. Take your distance. I can guard from there. Walk away if you need to. I will keep watch anyway."] }, nightShift: ["I checked every hatch and found one hungry for grease. VR is still a battlefield if it reaches your head. Another dose. Fine—hold still and let it set."], resisted: ["Say no and I step away. That is the rule. Breathe. Scales make a wall; they do not make a cage. That is better. The red looks ready to mean something."],
                outfitNudge: ["Wear the war band; it tells trouble where to look. Your stance is settling. Let it settle. The serum has done its work. Hunger stays.", "The claw guard keeps your hands from splitting. Growlmon stands here now. Let anyone test it. I am measuring every doorway behind your eyes."], lockDialogue: ["We do not spend lives to prove strength. This is the last safe exit. Use it if you need it. You notice who would be easiest to protect first."], lockOutfit: ["Keep the gear. It belongs on a sentry. The shape is there. What it needs is a reason to stand between danger and the crew. Push back. A guard who ignores a boundary is no guard."],
                pushBack: ["Take your distance. I can guard from there. Good. You steer; I keep the threat off your back. I take the front. You choose the ground."], vr: ["VR is still a battlefield if it reaches your head. Walk away if you need to. I will keep watch anyway. Make the loud one regret crossing our line."],
                assert: { low: ["Breathe. Scales make a wall; they do not make a cage. Another dose. Fine—hold still and let it set. Nobody gets separated while I can still move."], high: ["Your stance is settling. Let it settle. That is better. The red looks ready to mean something. Count the living, then we celebrate."], final: ["Growlmon stands here now. Let anyone test it. The serum has done its work. Hunger stays. Get up. I have not finished carrying you."] }, warn: ["This is the last safe exit. Use it if you need it. I am measuring every doorway behind your eyes. Sleep; I will hear the ship breathe."]
            }
        },
        milestones: {
            25: "I am measuring every doorway behind your eyes. Stay behind my shoulder.",
            50: "You notice who would be easiest to protect first. Selfless choices are above you. " + b("(Dialogue choices may be locked from here on.)"),
            75: "You wake to find Wear the war band; it tells trouble where to look. The habit has crossed into sleep. " + b("(Night shifts can now dress you.)")
        },
        vrText: "VR is still a battlefield if it reaches your head. The shape is there. What it needs is a reason to stand between danger and the crew. I am measuring every doorway behind your eyes.",
        assertText: "Breathe. Scales make a wall; they do not make a cage. Your stance is settling. Let it settle. Growlmon stands here now. Let anyone test it.",
        nightShiftText: "I checked every hatch and found one hungry for grease. Wear the war band; it tells trouble where to look. The claw guard keeps your hands from splitting.",
        restText: "Sleep; I will hear the ship breathe. Keep the nose into the turn. Predators hate a sloppy line. Open the throttle. I can smell the storm ahead.",
        resistText: "At midnight, Say no and I step away. That is the rule. The boundary holds because you insist on it.",
        warnText: "This is the last safe exit. Use it if you need it. Walk away if you need to. I will keep watch anyway.",
        final: {
            perk: "The Guard", perkTip: "Growlmon stands here now. Let anyone test it. Selfless choices are above you.", stats: { physiqueRaw: 2, willpowerRaw: 1 }, personality: 30,
            text: function (pc) { return "The shape is there. What it needs is a reason to stand between danger and the crew. The serum has done its work. Hunger stays. " + pc.short + " Steele is now only a former name; Growlmon makes the next choice." + b("You have become Growlmon. (Perk gained: The Guard.)"); },
            appearance: "Growlmon stands here now. Let anyone test it. That is better. The red looks ready to mean something.",
            remove: "Push back. A guard who ignores a boundary is no guard. Take your distance. I can guard from there."
        },
        takeover: [
            function () { return "I wake in Steele's bunk with Growlmon's instincts already awake. The crew roster, scattered probes, inheritance, and ship systems arrive as inherited responsibilities rather than memories. I take the bridge, make one decision in Growlmon's manner, and recognize that Steele's objections have become very far away. The shape is there. What it needs is a reason to stand between danger and the crew. I take the front. You choose the ground. I checked every hatch and found one hungry for grease. The captain's old priorities remain on the console, but I weigh them through a different body and a different conscience."; },
            function () { return "Weeks later, the crew knows the ship by Growlmon's habits. The probes are still recovered and the inheritance still pursued, but every route now follows a different compass. Steele has become a quiet archival name while I keep the crew moving. Nobody gets separated while I can still move. Count the living, then we celebrate. We do not spend lives to prove strength. No one calls the change temporary anymore; the ship has accepted its new captain."; }
        ]
    },
  renamon: {
    name: "Renamon",
    item: {
      shortName: "RenamonLook",
      longName: "a vial labeled Renamon Look-Alike",
      description: "a slender vial of golden serum",
      tooltip: "a slender vial of golden serum, labeled in block capitals <i>RENAMON LOOK-ALIKE</i> — a full-body cosmetic gene-splice in the image of the famous forest scout: golden fur, a white muzzle and chest, tall pointed ears, blue eyes, and a single bushy tail. It comes with a long light cloak, cut to move, and a pair of soft-soled boots that come with it. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
      price: 6000,
    },
    vr: {
      shortName: "RenamonVR",
      longName: "a VR imprint program: Renamon",
      description: "a slim VR cartridge, stamped with a golden fox",
      tooltip: "a portable imprint program, one long quiet day in the life of the famous forest scout. You'll feel the gold, the ears, the tail, the patience, and the way she counts the room before she picks the one that matters. No body changes on its own, but the program's fine print notes that an imprinted mind may, over time, expect a body to match. Reusable.",
      price: 8000,
    },
    shop: {
      jade: { level: 5 },
    },
    parts: [
      { part: "ears", type: "TYPE_VULPINE", flags: ["FLAG_TAPERED", "FLAG_FURRED", "FLAG_LONG"] },
      { part: "tail", type: "TYPE_VULPINE", count: 1, flags: ["FLAG_LONG", "FLAG_FURRED", "FLAG_FLUFFY"] },
      { part: "skin", type: "SKIN_TYPE_FUR", flags: [] },
      { part: "fur", color: "gold" },
      { part: "face", type: "TYPE_VULPINE", flags: ["FLAG_MUZZLED"] },
      { part: "eyes", type: "TYPE_VULPINE", color: "blue" },
      { part: "arms", type: "TYPE_VULPINE", flags: ["FLAG_FURRED", "FLAG_PAWS"] },
      { part: "legs", type: "TYPE_VULPINE", flags: ["FLAG_DIGITIGRADE", "FLAG_PAWS", "FLAG_FURRED", "FLAG_LONG"] },
      { part: "markings", color: "white", areas: ["muzzle", "chest", "tail tip"] },
      { part: "build", tallness: [68, 74], tone: [30, 45], thickness: [18, 30] },
      { part: "cock", type: "TYPE_VULPINE", flags: [] },
      { part: "vagina", type: "TYPE_VULPINE", flags: [] },
    ],
        text: {
            ears: function (pc, t, had, info, ch) { return "A quick ripple announces Renamon's gold-furred golden fox mystic shape: your tail settles only after it has mapped the room. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your ears has changed!"); },
            tail: function (pc, t, had, info, ch) { return "The change travels through your tail with surprising certainty, leaving you unmistakably Renamon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your tail has changed!"); },
            skin: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a golden fox mystic; then the new skin belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your skin has changed!"); },
            fur: function (pc, t, had, info, ch) { return "A quick ripple announces Renamon's gold-furred golden fox mystic shape: your tail settles only after it has mapped the room. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your fur has changed!"); },
            face: function (pc, t, had, info, ch) { return "The change travels through your face with surprising certainty, leaving you unmistakably Renamon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your face has changed!"); },
            eyes: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a golden fox mystic; then the new eyes belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your eyes has changed!"); },
            arms: function (pc, t, had, info, ch) { return "A quick ripple announces Renamon's gold-furred golden fox mystic shape: your tail settles only after it has mapped the room. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your arms has changed!"); },
            legs: function (pc, t, had, info, ch) { return "The change travels through your legs with surprising certainty, leaving you unmistakably Renamon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your legs has changed!"); },
            markings: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a golden fox mystic; then the new markings belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your markings has changed!"); },
            build: function (pc, t, had, info, ch) { return "A quick ripple announces Renamon's gold-furred golden fox mystic shape: your tail settles only after it has mapped the room. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your build has changed!"); },
            cock: function (pc, t, had, info, ch) { return "The change travels through your cock with surprising certainty, leaving you unmistakably Renamon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your cock has changed!"); },
            vagina: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a golden fox mystic; then the new vagina belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your vagina has changed!"); }
        },
        done: "Gold becomes you when you stop asking it to. In the reflection, Renamon's gold-furred features and the bearing of a golden fox mystic has become the shape you inhabit.",
    outfit: [
      {
        key: "cloak",
        slot: "ARMOR",
        shortName: "ForestCloak",
        longName: "a long, light forest cloak",
        description: "a long, light forest cloak",
        tooltip: "A long, light cloak in muted gold and green, the kind a famous forest scout would wear if she ever needed to wear anything, cut to move and shed the light, lined for the cold, with a pair of soft boots that come with it. Comfortable in a fight, and it takes a hit better than it looks.",
        price: 1800,
        stats: { defense: 5, evasion: 3, sexiness: 1, resolve: 1 },
      },
      {
        key: "boots",
        slot: "ACCESSORY",
        shortName: "ScoutBoots",
        longName: "soft-soled scout boots",
        description: "soft-soled scout boots",
        tooltip: "A pair of soft-soled boots in the same muted gold and green, the kind a famous forest scout would wear if she ever needed to wear them, cut to move and shed the light, quiet on the deck, tight enough to stay when the wind stops. It keeps the dust off your paws and lets the room know you've already picked the one that matters.",
        price: 1100,
        stats: { evasion: 3, critBonus: 1, sexiness: 2 },
      },
    ],
        voice: {
            name: "the renamon",
            style: "observant poised fox mystic; private habits: Observe the second door.",
            leaning: "Nice",
            locks: { hard: true },
            lines: {
                offer: ["The silhouette is convincing. Patience is the remaining distance. You are choosing the overlooked exit without knowing why. Read the instruments twice; one answer is usually performing."], accept: ["Agreed. I will notice what you overlook, no more. Then I withdraw. Observation does not require possession. Space rewards the craft that leaves before being seen."], decline: ["A prudent refusal. Doors remain doors until opened. Wait for the mistake; it will introduce itself. I moved a chair away from the door. It obstructed the angle."],
                dose: { low: ["Another dose may clarify the signal. Do not rush it. Their leader is speaking too quickly. Watch the hands. Refusal is an answer worth preserving."], high: ["Gold becomes you when you stop asking it to. Place the crew where the room cannot surprise them. The cloak makes motion harder to read."], final: ["The dosage is complete; the lesson continues. No flourish. The result is sufficient. Soft soles keep a decision private."] },
                appearance: { low: ["A quiet count begins at the edge of thought. Useful information. Rise when it has been filed. Choose the clean solution, not the cruel one."], high: ["You are choosing the overlooked exit without knowing why. Rest. Silence has its own sentries. Keep the cloak; it has learned your outline."] }, removed: ["Then I withdraw. Observation does not require possession. Read the instruments twice; one answer is usually performing. I will be quieter than a closed door."],
                combatStart: { low: ["Wait for the mistake; it will introduce itself. Space rewards the craft that leaves before being seen. The visor offers a useful kind of solitude."], high: ["Their leader is speaking too quickly. Watch the hands. I moved a chair away from the door. It obstructed the angle. Fur is only weather against the skin."], final: ["Place the crew where the room cannot surprise them. Refusal is an answer worth preserving. Your balance has found the branch."] },
                combatWin: { low: ["No flourish. The result is sufficient. The cloak makes motion harder to read. Renamon is present. The room will adjust."], high: ["No flourish. The result is sufficient. The cloak makes motion harder to read. Renamon is present. The room will adjust."] }, combatLoss: ["Useful information. Rise when it has been filed. Soft soles keep a decision private. Step away now if the silence has become too familiar."], sleep: ["Rest. Silence has its own sentries. Choose the clean solution, not the cruel one. The silhouette is convincing. Patience is the remaining distance."],
                fly: { low: ["Read the instruments twice; one answer is usually performing. Keep the cloak; it has learned your outline. Agreed. I will notice what you overlook, no more."], high: ["Space rewards the craft that leaves before being seen. I will be quieter than a closed door. A prudent refusal. Doors remain doors until opened."] }, nightShift: ["I moved a chair away from the door. It obstructed the angle. The visor offers a useful kind of solitude. Another dose may clarify the signal. Do not rush it."], resisted: ["Refusal is an answer worth preserving. Fur is only weather against the skin. Gold becomes you when you stop asking it to."],
                outfitNudge: ["The cloak makes motion harder to read. Your balance has found the branch. The dosage is complete; the lesson continues.", "Soft soles keep a decision private. Renamon is present. The room will adjust. A quiet count begins at the edge of thought."], lockDialogue: ["Choose the clean solution, not the cruel one. Step away now if the silence has become too familiar. You are choosing the overlooked exit without knowing why."], lockOutfit: ["Keep the cloak; it has learned your outline. The silhouette is convincing. Patience is the remaining distance. Then I withdraw. Observation does not require possession."],
                pushBack: ["I will be quieter than a closed door. Agreed. I will notice what you overlook, no more. Wait for the mistake; it will introduce itself."], vr: ["The visor offers a useful kind of solitude. A prudent refusal. Doors remain doors until opened. Their leader is speaking too quickly. Watch the hands."],
                assert: { low: ["Fur is only weather against the skin. Another dose may clarify the signal. Do not rush it. Place the crew where the room cannot surprise them."], high: ["Your balance has found the branch. Gold becomes you when you stop asking it to. No flourish. The result is sufficient."], final: ["Renamon is present. The room will adjust. The dosage is complete; the lesson continues. Useful information. Rise when it has been filed."] }, warn: ["Step away now if the silence has become too familiar. A quiet count begins at the edge of thought. Rest. Silence has its own sentries."]
            }
        },
        milestones: {
            25: "A quiet count begins at the edge of thought. Observe the second door.",
            50: "You are choosing the overlooked exit without knowing why. Cruel choices are above you. " + b("(Dialogue choices may be locked from here on.)"),
            75: "You wake to find The cloak makes motion harder to read. The habit has crossed into sleep. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The visor offers a useful kind of solitude. The silhouette is convincing. Patience is the remaining distance. A quiet count begins at the edge of thought.",
        assertText: "Fur is only weather against the skin. Your balance has found the branch. Renamon is present. The room will adjust.",
        nightShiftText: "I moved a chair away from the door. It obstructed the angle. The cloak makes motion harder to read. Soft soles keep a decision private.",
        restText: "Rest. Silence has its own sentries. Read the instruments twice; one answer is usually performing. Space rewards the craft that leaves before being seen.",
        resistText: "At midnight, Refusal is an answer worth preserving. The boundary holds because you insist on it.",
        warnText: "Step away now if the silence has become too familiar. A prudent refusal. Doors remain doors until opened.",
        final: {
            perk: "The Quiet Path", perkTip: "Renamon is present. The room will adjust. Cruel choices are above you.", stats: { reflexesRaw: 2, intelligenceRaw: 1 }, personality: -30,
            text: function (pc) { return "The silhouette is convincing. Patience is the remaining distance. The dosage is complete; the lesson continues. " + pc.short + " Steele is now only a former name; Renamon makes the next choice." + b("You have become Renamon. (Perk gained: The Quiet Path.)"); },
            appearance: "Renamon is present. The room will adjust. Gold becomes you when you stop asking it to.",
            remove: "Then I withdraw. Observation does not require possession. I will be quieter than a closed door."
        },
        takeover: [
            function () { return "I wake in Steele's bunk with Renamon's instincts already awake. The crew roster, scattered probes, inheritance, and ship systems arrive as inherited responsibilities rather than memories. I take the bridge, make one decision in Renamon's manner, and recognize that Steele's objections have become very far away. The silhouette is convincing. Patience is the remaining distance. Wait for the mistake; it will introduce itself. I moved a chair away from the door. It obstructed the angle. The captain's old priorities remain on the console, but I weigh them through a different body and a different conscience."; },
            function () { return "Weeks later, the crew knows the ship by Renamon's habits. The probes are still recovered and the inheritance still pursued, but every route now follows a different compass. Steele has become a quiet archival name while I keep the crew moving. Place the crew where the room cannot surprise them. No flourish. The result is sufficient. Choose the clean solution, not the cruel one. No one calls the change temporary anymore; the ship has accepted its new captain."; }
        ]
  },
    weregarurumon: {
        name: "WereGarurumon",
        item: {
            shortName: "WereGarurumonLook",
            longName: "a vial labeled WereGarurumon Look-Alike",
            description: "a vial of WereGarurumon Look-Alike",
            tooltip: "A heavy vial of deep blue serum in a thick glass vial, stamped with a snarling wolf's head. The fine print promises the look of a famous big wolf, a few changes per dose: blue and white striped fur, a shaggy mane, a lupine fanged face, hot orange slit-pupiled eyes, long white claws, a thick bushy tail, a towering muscular build, clawed hands and feet, and everything else to match. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 8000
        },
        // VR imprint program: puts the voice in without the vial. Reusable.
        vr: {
            shortName: "WereGarurumonVR",
            longName: "a VR imprint program: WereGarurumon",
            description: "a VR imprint program of WereGarurumon",
            tooltip: "A compact VR headset with a single program loaded: a full-immersion \"day in the life\" of a hot-blooded, fiercely loyal big wolf who takes it one claw at a time and means every hunt. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
            price: 10200
        },
        shop: { jade: { level: 7 } },
        // Applied in this order, PER_DOSE changes at most per dose.
        parts: [
            { part: "ears", type: "TYPE_CANINE", flags: ["FLAG_TUFTED", "FLAG_FURRED", "FLAG_LONG"] },
            { part: "tail", type: "TYPE_CANINE", count: 1, flags: ["FLAG_LONG", "FLAG_FURRED", "FLAG_FLUFFY"] },
            { part: "skin", type: "SKIN_TYPE_FUR", flags: [] },
            { part: "fur", color: "blue" },
            { part: "face", type: "TYPE_CANINE", flags: ["FLAG_MUZZLED", "FLAG_FANGED"] },
            { part: "eyes", type: "TYPE_CANINE", color: "orange" },
            { part: "arms", type: "TYPE_CANINE", flags: ["FLAG_FURRED", "FLAG_THICK"] },
            { part: "legs", type: "TYPE_CANINE", flags: ["FLAG_DIGITIGRADE", "FLAG_FURRED", "FLAG_THICK"] },
            { part: "hair", color: "blue", length: 7 },
            // two-tone fur: areas are "muzzle", "chest", "belly", "tail tip", "hands", "feet"
            { part: "markings", color: "white", areas: ["muzzle", "chest"] },
            // ranges; a dose moves each stat one step toward its range
            { part: "build", tallness: [78, 84], tone: [75, 90], thickness: [55, 75] },
            { part: "cock", type: "TYPE_CANINE" },
            { part: "vagina", type: "TYPE_CANINE" }
        ],
        text: {
            ears: function (pc, t, had, info, ch) { return "A quick ripple announces WereGarurumon's blue-and-white furred pack-hunting wolf shape: your ears catalogue the ship by heartbeat and footfall. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your ears has changed!"); },
            tail: function (pc, t, had, info, ch) { return "The change travels through your tail with surprising certainty, leaving you unmistakably WereGarurumon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your tail has changed!"); },
            skin: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a pack-hunting wolf; then the new skin belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your skin has changed!"); },
            fur: function (pc, t, had, info, ch) { return "A quick ripple announces WereGarurumon's blue-and-white furred pack-hunting wolf shape: your ears catalogue the ship by heartbeat and footfall. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your fur has changed!"); },
            face: function (pc, t, had, info, ch) { return "The change travels through your face with surprising certainty, leaving you unmistakably WereGarurumon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your face has changed!"); },
            eyes: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a pack-hunting wolf; then the new eyes belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your eyes has changed!"); },
            arms: function (pc, t, had, info, ch) { return "A quick ripple announces WereGarurumon's blue-and-white furred pack-hunting wolf shape: your ears catalogue the ship by heartbeat and footfall. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your arms has changed!"); },
            legs: function (pc, t, had, info, ch) { return "The change travels through your legs with surprising certainty, leaving you unmistakably WereGarurumon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your legs has changed!"); },
            hair: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a pack-hunting wolf; then the new hair belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your hair has changed!"); },
            markings: function (pc, t, had, info, ch) { return "A quick ripple announces WereGarurumon's blue-and-white furred pack-hunting wolf shape: your ears catalogue the ship by heartbeat and footfall. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your markings has changed!"); },
            build: function (pc, t, had, info, ch) { return "The change travels through your build with surprising certainty, leaving you unmistakably WereGarurumon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your build has changed!"); },
            cock: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a pack-hunting wolf; then the new cock belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your cock has changed!"); },
            vagina: function (pc, t, had, info, ch) { return "A quick ripple announces WereGarurumon's blue-and-white furred pack-hunting wolf shape: your ears catalogue the ship by heartbeat and footfall. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your vagina has changed!"); }
        },
        done: "That blue carries farther than a warning flag. In the reflection, WereGarurumon's blue-and-white furred features and the bearing of a pack-hunting wolf has become the shape you inhabit.",
        outfit: [
            {
                key: "harness", slot: "ARMOR", shortName: "FeralHarness", longName: "a fur-lined leather battle harness",
                description: "a fur-lined leather battle harness",
                tooltip: "A heavy leather battle harness, fur-lined at the shoulders and chest, cut loose enough to move in and show the lines of a towering build, with a pair of clawed boots that come with it. The kind of thing a certain famous big wolf wore to make the room feel like a hunt. Comfortable in a fight, and it takes a hit better than it looks.",
                price: 2200,
                stats: { defense: 5, evasion: 2, sexiness: 2, resolve: 1 }
            },
            {
                key: "totem", slot: "ACCESSORY", shortName: "TotemCord", longName: "a wolf-bone totem on a leather cord",
                description: "a wolf-bone totem on a leather cord",
                tooltip: "A wolf-bone totem on a leather cord, worn the way a certain famous big wolf wears it, at the chest over the fur. It keeps the channel open and lets the room know the pack is already on the move.",
                price: 1200,
                stats: { critBonus: 2, resolve: 2, sexiness: 1 }
            }
        ],
        // Voice card. Lines per trigger: a list, or {low, high, final} by mind level.
        voice: {
            name: "the weregarurumon",
            style: "focused pack/hunt wolf; private habits: Track. Breathe. Move.",
            leaning: "Hard",
            locks: { nice: true },
            lines: {
                offer: ["The body fits. I can teach it to hunt for the people beside it. Your mind marks allies before it marks prey. Feel the engines through your paws, not your nerves."], accept: ["Fine. We run the route together. Back me off. I respect a packmate’s teeth. High air carries scent badly. Trust the scanners."], decline: ["Keep your distance. I will not chase you for it. Find their rhythm, then break it. I walked the perimeter and left claw marks by the bad hatch."],
                dose: { low: ["Take it. The scent is almost right. The runner on the left is hiding an injury. Your answer stands. I do not crowd my own."], high: ["That blue carries farther than a warning flag. Keep the crew in sight; a split pack bleeds. Harness on; it keeps the shoulders honest."], final: ["Enough serum. The trail is inside us. Good hunt. Check who limps. The totem reminds the hands who they fight for."] },
                appearance: { low: ["I am following every sound that reaches you. Ground hurts. Use it, then rise. We finish threats; we do not make trophies of people."], high: ["Your mind marks allies before it marks prey. Sleep with one ear open; I have the other. Leave it. Pack gear is not abandoned mid-run."] }, removed: ["Back me off. I respect a packmate’s teeth. Feel the engines through your paws, not your nerves. I will circle wide until you call."],
                combatStart: { low: ["Find their rhythm, then break it. High air carries scent badly. Trust the scanners. The headset is another trail. I can read it."], high: ["The runner on the left is hiding an injury. I walked the perimeter and left claw marks by the bad hatch. The fur is a coat, not a command."], final: ["Keep the crew in sight; a split pack bleeds. Your answer stands. I do not crowd my own. Your weight is on the balls of your feet now."] },
                combatWin: { low: ["Good hunt. Check who limps. Harness on; it keeps the shoulders honest. WereGarurumon. Ready for the next track."], high: ["Good hunt. Check who limps. Harness on; it keeps the shoulders honest. WereGarurumon. Ready for the next track."] }, combatLoss: ["Ground hurts. Use it, then rise. The totem reminds the hands who they fight for. We are near the scent-line. Turn back if it is yours to turn."], sleep: ["Sleep with one ear open; I have the other. We finish threats; we do not make trophies of people. The body fits. I can teach it to hunt for the people beside it."],
                fly: { low: ["Feel the engines through your paws, not your nerves. Leave it. Pack gear is not abandoned mid-run. Fine. We run the route together."], high: ["High air carries scent badly. Trust the scanners. I will circle wide until you call. Keep your distance. I will not chase you for it."] }, nightShift: ["I walked the perimeter and left claw marks by the bad hatch. The headset is another trail. I can read it. Take it. The scent is almost right."], resisted: ["Your answer stands. I do not crowd my own. The fur is a coat, not a command. That blue carries farther than a warning flag."],
                outfitNudge: ["Harness on; it keeps the shoulders honest. Your weight is on the balls of your feet now. Enough serum. The trail is inside us.", "The totem reminds the hands who they fight for. WereGarurumon. Ready for the next track. I am following every sound that reaches you."], lockDialogue: ["We finish threats; we do not make trophies of people. We are near the scent-line. Turn back if it is yours to turn. Your mind marks allies before it marks prey."], lockOutfit: ["Leave it. Pack gear is not abandoned mid-run. The body fits. I can teach it to hunt for the people beside it. Back me off. I respect a packmate’s teeth."],
                pushBack: ["I will circle wide until you call. Fine. We run the route together. Find their rhythm, then break it."], vr: ["The headset is another trail. I can read it. Keep your distance. I will not chase you for it. The runner on the left is hiding an injury."],
                assert: { low: ["The fur is a coat, not a command. Take it. The scent is almost right. Keep the crew in sight; a split pack bleeds."], high: ["Your weight is on the balls of your feet now. That blue carries farther than a warning flag. Good hunt. Check who limps."], final: ["WereGarurumon. Ready for the next track. Enough serum. The trail is inside us. Ground hurts. Use it, then rise."] }, warn: ["We are near the scent-line. Turn back if it is yours to turn. I am following every sound that reaches you. Sleep with one ear open; I have the other."]
            }
        },
        milestones: {
            25: "I am following every sound that reaches you. Track. Breathe. Move.",
            50: "Your mind marks allies before it marks prey. Selfless choices are above you. " + b("(Dialogue choices may be locked from here on.)"),
            75: "You wake to find Harness on; it keeps the shoulders honest. The habit has crossed into sleep. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The headset is another trail. I can read it. The body fits. I can teach it to hunt for the people beside it. I am following every sound that reaches you.",
        assertText: "The fur is a coat, not a command. Your weight is on the balls of your feet now. WereGarurumon. Ready for the next track.",
        nightShiftText: "I walked the perimeter and left claw marks by the bad hatch. Harness on; it keeps the shoulders honest. The totem reminds the hands who they fight for.",
        restText: "Sleep with one ear open; I have the other. Feel the engines through your paws, not your nerves. High air carries scent badly. Trust the scanners.",
        resistText: "At midnight, Your answer stands. I do not crowd my own. The boundary holds because you insist on it.",
        warnText: "We are near the scent-line. Turn back if it is yours to turn. Keep your distance. I will not chase you for it.",
        final: {
            perk: "The Pack", perkTip: "WereGarurumon. Ready for the next track. Selfless choices are above you.", stats: { physiqueRaw: 2, aimRaw: 1 }, personality: 30,
            text: function (pc) { return "The body fits. I can teach it to hunt for the people beside it. Enough serum. The trail is inside us. " + pc.short + " Steele is now only a former name; WereGarurumon makes the next choice." + b("You have become WereGarurumon. (Perk gained: The Pack.)"); },
            appearance: "WereGarurumon. Ready for the next track. That blue carries farther than a warning flag.",
            remove: "Back me off. I respect a packmate’s teeth. I will circle wide until you call."
        },
        takeover: [
            function () { return "I wake in Steele's bunk with WereGarurumon's instincts already awake. The crew roster, scattered probes, inheritance, and ship systems arrive as inherited responsibilities rather than memories. I take the bridge, make one decision in WereGarurumon's manner, and recognize that Steele's objections have become very far away. The body fits. I can teach it to hunt for the people beside it. Find their rhythm, then break it. I walked the perimeter and left claw marks by the bad hatch. The captain's old priorities remain on the console, but I weigh them through a different body and a different conscience."; },
            function () { return "Weeks later, the crew knows the ship by WereGarurumon's habits. The probes are still recovered and the inheritance still pursued, but every route now follows a different compass. Steele has become a quiet archival name while I keep the crew moving. Keep the crew in sight; a split pack bleeds. Good hunt. Check who limps. We finish threats; we do not make trophies of people. No one calls the change temporary anymore; the ship has accepted its new captain."; }
        ]
    },
    wargreymon: {
        name: "WarGreymon",
        item: {
            shortName: "WarGreymonLook",
            longName: "a vial labeled WarGreymon Look-Alike",
            description: "a vial of WarGreymon Look-Alike",
            tooltip: "A heavy vial of molten orange serum in a thick glass vial, stamped with a winged dragon's head wearing a crest. The fine print promises the look of a legendary armoured champion, a few changes per dose: orange scaled skin, a dragon-like fanged face, warm gold slit-pupiled eyes, a long thick tail, long white claws, a towering powerful build, and everything else to match. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 9500
        },
        // VR imprint program: puts the voice in without the vial. Reusable.
        vr: {
            shortName: "WarGreymonVR",
            longName: "a VR imprint program: WarGreymon",
            description: "a VR imprint program of WarGreymon",
            tooltip: "A compact VR headset with a single program loaded: a full-immersion \"day in the life\" of a stately, ancient champion who has kept the same oath for a thousand fights and never once broken the line. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
            price: 11800
        },
        shop: { jade: { level: 8 } },
        // Applied in this order, PER_DOSE changes at most per dose.
        parts: [
            { part: "ears", type: "TYPE_DRACONIC", flags: ["FLAG_SCALED", "FLAG_TUFTED"] },
            { part: "tail", type: "TYPE_DRACONIC", count: 1, flags: ["FLAG_SCALED", "FLAG_THICK", "FLAG_LONG"] },
            { part: "skin", type: "SKIN_TYPE_SCALES", flags: [] },
            { part: "scales", color: "orange" },
            { part: "face", type: "TYPE_DRACONIC", flags: ["FLAG_SCALED", "FLAG_MUZZLED", "FLAG_FANGED"] },
            { part: "eyes", type: "TYPE_DRACONIC", color: "gold" },
            { part: "arms", type: "TYPE_DRACONIC", flags: ["FLAG_SCALED", "FLAG_THICK", "FLAG_FANGED"] },
            { part: "legs", type: "TYPE_DRACONIC", flags: ["FLAG_DIGITIGRADE", "FLAG_SCALED", "FLAG_THICK"] },
            { part: "horns", count: 2, type: "TYPE_DRACONIC", length: 4 },
            // ranges; a dose moves each stat one step toward its range
            { part: "build", tallness: [74, 80], tone: [70, 85], thickness: [45, 65] },
            { part: "cock", type: "TYPE_DRACONIC" },
            { part: "vagina", type: "TYPE_DRACONIC" }
        ],
        text: {
            ears: function (pc, t, had, info, ch) { return "A quick ripple announces WarGreymon's orange-scaled seasoned dragon champion shape: your reflection meets your gaze as though awaiting a vow. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your ears has changed!"); },
            tail: function (pc, t, had, info, ch) { return "The change travels through your tail with surprising certainty, leaving you unmistakably WarGreymon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your tail has changed!"); },
            skin: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a seasoned dragon champion; then the new skin belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your skin has changed!"); },
            scales: function (pc, t, had, info, ch) { return "A quick ripple announces WarGreymon's orange-scaled seasoned dragon champion shape: your reflection meets your gaze as though awaiting a vow. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your scales has changed!"); },
            face: function (pc, t, had, info, ch) { return "The change travels through your face with surprising certainty, leaving you unmistakably WarGreymon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your face has changed!"); },
            eyes: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a seasoned dragon champion; then the new eyes belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your eyes has changed!"); },
            arms: function (pc, t, had, info, ch) { return "A quick ripple announces WarGreymon's orange-scaled seasoned dragon champion shape: your reflection meets your gaze as though awaiting a vow. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your arms has changed!"); },
            legs: function (pc, t, had, info, ch) { return "The change travels through your legs with surprising certainty, leaving you unmistakably WarGreymon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your legs has changed!"); },
            horns: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a seasoned dragon champion; then the new horns belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your horns has changed!"); },
            build: function (pc, t, had, info, ch) { return "A quick ripple announces WarGreymon's orange-scaled seasoned dragon champion shape: your reflection meets your gaze as though awaiting a vow. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your build has changed!"); },
            cock: function (pc, t, had, info, ch) { return "The change travels through your cock with surprising certainty, leaving you unmistakably WarGreymon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your cock has changed!"); },
            vagina: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a seasoned dragon champion; then the new vagina belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your vagina has changed!"); }
        },
        done: "The orange has settled like a banner after battle. In the reflection, WarGreymon's orange-scaled features and the bearing of a seasoned dragon champion has become the shape you inhabit.",
        outfit: [
            {
                key: "plate", slot: "ARMOR", shortName: "GaiaPlate", longName: "a set of heavy dragon-scaled plate",
                description: "a set of heavy dragon-scaled plate",
                tooltip: "A set of heavy dragon-scaled plate — chest, shoulders, and both forearms — that locks on over the scales and stays locked until you unlock it, cut to move and show the lines of a towering build, with a pair of scaled greaves that come with it. The kind of armour a certain legendary champion wore to make the room feel like a held line. Comfortable in a fight, and it takes a hit better than it looks.",
                price: 3200,
                stats: { defense: 8, evasion: 1, sexiness: 2, resolve: 2 }
            },
            {
                key: "crest", slot: "ACCESSORY", shortName: "ChampionCrest", longName: "a golden champion's crest",
                description: "a golden champion's crest",
                tooltip: "A golden champion's crest for the brow, worn the way a certain legendary champion wears it, over the scaled head. It keeps the oath visible and lets the room know the line is already standing.",
                price: 1400,
                stats: { resolve: 2, critBonus: 1, sexiness: 2 }
            }
        ],
        // Voice card. Lines per trigger: a list, or {low, high, final} by mind level.
        voice: {
            name: "the wargreymon",
            style: "seasoned honorable champion; private habits: An oath is action remembered.",
            leaning: "Nice",
            locks: { hard: true },
            lines: {
                offer: ["The armor of the body is ready. The discipline within it is offered, never imposed. You pause before acting, weighing what the choice costs others. A pilot holds course by respecting every correction."], accept: ["Then we share the burden and keep faith with the crew. I yield the ground. Consent is a form of strength. The heavens offer distance, not escape."], decline: ["So be it. Honor survives a refusal. Stand where your allies can rely on you. I restored the emergency kit and logged its use."],
                dose: { low: ["Another measure, taken with purpose. Meet force with a plan, not appetite. The choice remains yours; I will not steal it for glory."], high: ["The orange has settled like a banner after battle. Guard the wounded route; victory has obligations. Plate transforms intent into visible resolve."], final: ["The vial is empty; the oath is not. Well fought. See that the defeated are tended. The crest belongs where a promise can be seen."] },
                appearance: { low: ["A veteran’s counsel waits behind your thoughts. A defeat is a lesson if one rises to carry it. No. Strength that humiliates is merely fear armed."], high: ["You pause before acting, weighing what the choice costs others. Rest. Even a shield must be set down. Retain it; a champion cares for their arms."] }, removed: ["I yield the ground. Consent is a form of strength. A pilot holds course by respecting every correction. I will step back without withdrawing respect."],
                combatStart: { low: ["Stand where your allies can rely on you. The heavens offer distance, not escape. The program is a hall of mirrors; keep your true name near."], high: ["Meet force with a plan, not appetite. I restored the emergency kit and logged its use. These scales are proof of endurance, nothing more."], final: ["Guard the wounded route; victory has obligations. The choice remains yours; I will not steal it for glory. Your posture has become a promise."] },
                combatWin: { low: ["Well fought. See that the defeated are tended. Plate transforms intent into visible resolve. WarGreymon bears the name without flinching."], high: ["Well fought. See that the defeated are tended. Plate transforms intent into visible resolve. WarGreymon bears the name without flinching."] }, combatLoss: ["A defeat is a lesson if one rises to carry it. The crest belongs where a promise can be seen. Before the oath becomes indistinguishable from you, decide."], sleep: ["Rest. Even a shield must be set down. No. Strength that humiliates is merely fear armed. The armor of the body is ready. The discipline within it is offered, never imposed."],
                fly: { low: ["A pilot holds course by respecting every correction. Retain it; a champion cares for their arms. Then we share the burden and keep faith with the crew."], high: ["The heavens offer distance, not escape. I will step back without withdrawing respect. So be it. Honor survives a refusal."] }, nightShift: ["I restored the emergency kit and logged its use. The program is a hall of mirrors; keep your true name near. Another measure, taken with purpose."], resisted: ["The choice remains yours; I will not steal it for glory. These scales are proof of endurance, nothing more. The orange has settled like a banner after battle."],
                outfitNudge: ["Plate transforms intent into visible resolve. Your posture has become a promise. The vial is empty; the oath is not.", "The crest belongs where a promise can be seen. WarGreymon bears the name without flinching. A veteran’s counsel waits behind your thoughts."], lockDialogue: ["No. Strength that humiliates is merely fear armed. Before the oath becomes indistinguishable from you, decide. You pause before acting, weighing what the choice costs others."], lockOutfit: ["Retain it; a champion cares for their arms. The armor of the body is ready. The discipline within it is offered, never imposed. I yield the ground. Consent is a form of strength."],
                pushBack: ["I will step back without withdrawing respect. Then we share the burden and keep faith with the crew. Stand where your allies can rely on you."], vr: ["The program is a hall of mirrors; keep your true name near. So be it. Honor survives a refusal. Meet force with a plan, not appetite."],
                assert: { low: ["These scales are proof of endurance, nothing more. Another measure, taken with purpose. Guard the wounded route; victory has obligations."], high: ["Your posture has become a promise. The orange has settled like a banner after battle. Well fought. See that the defeated are tended."], final: ["WarGreymon bears the name without flinching. The vial is empty; the oath is not. A defeat is a lesson if one rises to carry it."] }, warn: ["Before the oath becomes indistinguishable from you, decide. A veteran’s counsel waits behind your thoughts. Rest. Even a shield must be set down."]
            }
        },
        milestones: {
            25: "A veteran’s counsel waits behind your thoughts. An oath is action remembered.",
            50: "You pause before acting, weighing what the choice costs others. Cruel choices are above you. " + b("(Dialogue choices may be locked from here on.)"),
            75: "You wake to find Plate transforms intent into visible resolve. The habit has crossed into sleep. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The program is a hall of mirrors; keep your true name near. The armor of the body is ready. The discipline within it is offered, never imposed. A veteran’s counsel waits behind your thoughts.",
        assertText: "These scales are proof of endurance, nothing more. Your posture has become a promise. WarGreymon bears the name without flinching.",
        nightShiftText: "I restored the emergency kit and logged its use. Plate transforms intent into visible resolve. The crest belongs where a promise can be seen.",
        restText: "Rest. Even a shield must be set down. A pilot holds course by respecting every correction. The heavens offer distance, not escape.",
        resistText: "At midnight, The choice remains yours; I will not steal it for glory. The boundary holds because you insist on it.",
        warnText: "Before the oath becomes indistinguishable from you, decide. So be it. Honor survives a refusal.",
        final: {
            perk: "The Oath", perkTip: "WarGreymon bears the name without flinching. Cruel choices are above you.", stats: { willpowerRaw: 2, physiqueRaw: 1 }, personality: -30,
            text: function (pc) { return "The armor of the body is ready. The discipline within it is offered, never imposed. The vial is empty; the oath is not. " + pc.short + " Steele is now only a former name; WarGreymon makes the next choice." + b("You have become WarGreymon. (Perk gained: The Oath.)"); },
            appearance: "WarGreymon bears the name without flinching. The orange has settled like a banner after battle.",
            remove: "I yield the ground. Consent is a form of strength. I will step back without withdrawing respect."
        },
        takeover: [
            function () { return "I wake in Steele's bunk with WarGreymon's instincts already awake. The crew roster, scattered probes, inheritance, and ship systems arrive as inherited responsibilities rather than memories. I take the bridge, make one decision in WarGreymon's manner, and recognize that Steele's objections have become very far away. The armor of the body is ready. The discipline within it is offered, never imposed. Stand where your allies can rely on you. I restored the emergency kit and logged its use. The captain's old priorities remain on the console, but I weigh them through a different body and a different conscience."; },
            function () { return "Weeks later, the crew knows the ship by WarGreymon's habits. The probes are still recovered and the inheritance still pursued, but every route now follows a different compass. Steele has become a quiet archival name while I keep the crew moving. Guard the wounded route; victory has obligations. Well fought. See that the defeated are tended. No. Strength that humiliates is merely fear armed. No one calls the change temporary anymore; the ship has accepted its new captain."; }
        ]
    },
    leomon: {
        name: "Leomon",
        item: {
            shortName: "LeomonLook",
            longName: "a vial labeled Leomon Look-Alike",
            description: "a vial of Leomon Look-Alike",
            tooltip: "A medium vial of deep gold serum in a sturdy glass vial, stamped with a crowned lion's head. The fine print promises the look of a famous lion king, a few changes per dose: golden fur, a thick brown mane, a strong scarred jaw, steady yellow slit-pupiled eyes, a long tufted tail, a tall heavily muscled build, clawed hands and feet, and everything else to match. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 7000
        },
        // VR imprint program: puts the voice in without the vial. Reusable.
        vr: {
            shortName: "LeomonVR",
            longName: "a VR imprint program: Leomon",
            description: "a VR imprint program of Leomon",
            tooltip: "A compact VR headset with a single program loaded: a full-immersion \"day in the life\" of a noble, proud, scarred lion king who carries his pride like a crown and leads every fight from the front. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
            price: 9200
        },
        shop: { jade: { level: 6 } },
        // Applied in this order, PER_DOSE changes at most per dose.
        parts: [
            { part: "ears", type: "TYPE_LION", flags: ["FLAG_FURRED", "FLAG_TUFTED"] },
            { part: "tail", type: "TYPE_LION", count: 1, flags: ["FLAG_LONG", "FLAG_FURRED", "FLAG_TUFTED"] },
            { part: "skin", type: "SKIN_TYPE_FUR", flags: [] },
            { part: "fur", color: "golden" },
            { part: "face", type: "TYPE_LION", flags: ["FLAG_MUZZLED", "FLAG_FANGED"] },
            { part: "eyes", type: "TYPE_LION", color: "yellow" },
            { part: "arms", type: "TYPE_LION", flags: ["FLAG_FURRED", "FLAG_THICK"] },
            { part: "legs", type: "TYPE_LION", flags: ["FLAG_DIGITIGRADE", "FLAG_FURRED", "FLAG_THICK"] },
            { part: "hair", color: "brown", length: 8 },
            // ranges; a dose moves each stat one step toward its range
            { part: "build", tallness: [76, 82], tone: [70, 88], thickness: [50, 70] },
            { part: "cock", type: "TYPE_LION" },
            { part: "vagina", type: "TYPE_LION" }
        ],
        text: {
            ears: function (pc, t, had, info, ch) { return "A quick ripple announces Leomon's golden-furred noble lion leader shape: your mane catches the cabin light like a standard raised for others. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your ears has changed!"); },
            tail: function (pc, t, had, info, ch) { return "The change travels through your tail with surprising certainty, leaving you unmistakably Leomon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your tail has changed!"); },
            skin: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a noble lion leader; then the new skin belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your skin has changed!"); },
            fur: function (pc, t, had, info, ch) { return "A quick ripple announces Leomon's golden-furred noble lion leader shape: your mane catches the cabin light like a standard raised for others. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your fur has changed!"); },
            face: function (pc, t, had, info, ch) { return "The change travels through your face with surprising certainty, leaving you unmistakably Leomon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your face has changed!"); },
            eyes: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a noble lion leader; then the new eyes belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your eyes has changed!"); },
            arms: function (pc, t, had, info, ch) { return "A quick ripple announces Leomon's golden-furred noble lion leader shape: your mane catches the cabin light like a standard raised for others. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your arms has changed!"); },
            legs: function (pc, t, had, info, ch) { return "The change travels through your legs with surprising certainty, leaving you unmistakably Leomon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your legs has changed!"); },
            hair: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a noble lion leader; then the new hair belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your hair has changed!"); },
            build: function (pc, t, had, info, ch) { return "A quick ripple announces Leomon's golden-furred noble lion leader shape: your mane catches the cabin light like a standard raised for others. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your build has changed!"); },
            cock: function (pc, t, had, info, ch) { return "The change travels through your cock with surprising certainty, leaving you unmistakably Leomon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your cock has changed!"); },
            vagina: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a noble lion leader; then the new vagina belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your vagina has changed!"); }
        },
        done: "That gold carries the warmth of a campfire before battle. In the reflection, Leomon's golden-furred features and the bearing of a noble lion leader has become the shape you inhabit.",
        outfit: [
            {
                key: "cuirass", slot: "ARMOR", shortName: "LionCuirass", longName: "a golden lion-crest cuirass",
                description: "a golden lion-crest cuirass",
                tooltip: "A golden lion-crest cuirass, worn over the fur, cut close enough to move in and show the lines of a heavily muscled build, with a pair of scaled greaves that come with it. The kind of thing a certain famous lion king wore to make the room feel like a held crown. Comfortable in a fight, and it takes a hit better than it looks.",
                price: 2800,
                stats: { defense: 6, evasion: 2, sexiness: 3, resolve: 1 }
            },
            {
                key: "sash", slot: "ACCESSORY", shortName: "WarSash", longName: "a royal tawny war sash",
                description: "a royal tawny war sash",
                tooltip: "A royal tawny war sash, worn the way a certain famous lion king wears it, over the shoulder and across the chest. It keeps the pride visible and lets the room know the crown is already standing.",
                price: 1300,
                stats: { sexiness: 2, resolve: 2, evasion: 1 }
            }
        ],
        // Voice card. Lines per trigger: a list, or {low, high, final} by mind level.
        voice: {
            name: "the leomon",
            style: "noble courageous leader; private habits: Take the first blow for the pride.",
            leaning: "Nice",
            locks: { hard: true },
            lines: {
                offer: ["You have the bearing. Let me lend it a heart brave enough to use it. You find yourself checking whether the smallest person is safe. Trust the crew on the instruments; command is not doing all things."], accept: ["Good. The crew is our pride; we lead where they can see us. I will retreat. A crown cannot be forced onto a head. The stars are wide enough for a brave heart."], decline: ["A leader accepts no without punishment. Go in peace. Forward with purpose. Fear follows a decisive stride. I settled a dispute in the galley before it found teeth."],
                dose: { low: ["Another dose, then. Courage grows by being practiced. Challenge the threat, not its helpless followers. Your will outranks my advice. Always."], high: ["That gold carries the warmth of a campfire before battle. Keep everyone behind the broadest shoulders. The cuirass carries a history of standing first."], final: ["The medicine is spent; the courage remains to be chosen. A proud victory; share it with those who held the line. The sash tells the crew where to look."] },
                appearance: { low: ["A steady roar gathers behind your thoughts. Even lions fall. The pride needs you standing again. Mercy is not weakness when it protects the pride."], high: ["You find yourself checking whether the smallest person is safe. Sleep. I will keep the fire lit. Keep it; symbols help frightened people breathe."] }, removed: ["I will retreat. A crown cannot be forced onto a head. Trust the crew on the instruments; command is not doing all things. I will give you space without turning my back."],
                combatStart: { low: ["Forward with purpose. Fear follows a decisive stride. The stars are wide enough for a brave heart. The visor opens a trial of courage, not a trap."], high: ["Challenge the threat, not its helpless followers. I settled a dispute in the galley before it found teeth. Fur changes the mirror, not your worth."], final: ["Keep everyone behind the broadest shoulders. Your will outranks my advice. Always. Your shoulders now invite others to stand beside them."] },
                combatWin: { low: ["A proud victory; share it with those who held the line. The cuirass carries a history of standing first. Leomon answers the call at last."], high: ["A proud victory; share it with those who held the line. The cuirass carries a history of standing first. Leomon answers the call at last."] }, combatLoss: ["Even lions fall. The pride needs you standing again. The sash tells the crew where to look. Choose now, before the crown starts answering for you."], sleep: ["Sleep. I will keep the fire lit. Mercy is not weakness when it protects the pride. You have the bearing. Let me lend it a heart brave enough to use it."],
                fly: { low: ["Trust the crew on the instruments; command is not doing all things. Keep it; symbols help frightened people breathe. Good. The crew is our pride; we lead where they can see us."], high: ["The stars are wide enough for a brave heart. I will give you space without turning my back. A leader accepts no without punishment. Go in peace."] }, nightShift: ["I settled a dispute in the galley before it found teeth. The visor opens a trial of courage, not a trap. Another dose, then. Courage grows by being practiced."], resisted: ["Your will outranks my advice. Always. Fur changes the mirror, not your worth. That gold carries the warmth of a campfire before battle."],
                outfitNudge: ["The cuirass carries a history of standing first. Your shoulders now invite others to stand beside them. The medicine is spent; the courage remains to be chosen.", "The sash tells the crew where to look. Leomon answers the call at last. A steady roar gathers behind your thoughts."], lockDialogue: ["Mercy is not weakness when it protects the pride. Choose now, before the crown starts answering for you. You find yourself checking whether the smallest person is safe."], lockOutfit: ["Keep it; symbols help frightened people breathe. You have the bearing. Let me lend it a heart brave enough to use it. I will retreat. A crown cannot be forced onto a head."],
                pushBack: ["I will give you space without turning my back. Good. The crew is our pride; we lead where they can see us. Forward with purpose. Fear follows a decisive stride."], vr: ["The visor opens a trial of courage, not a trap. A leader accepts no without punishment. Go in peace. Challenge the threat, not its helpless followers."],
                assert: { low: ["Fur changes the mirror, not your worth. Another dose, then. Courage grows by being practiced. Keep everyone behind the broadest shoulders."], high: ["Your shoulders now invite others to stand beside them. That gold carries the warmth of a campfire before battle. A proud victory; share it with those who held the line."], final: ["Leomon answers the call at last. The medicine is spent; the courage remains to be chosen. Even lions fall. The pride needs you standing again."] }, warn: ["Choose now, before the crown starts answering for you. A steady roar gathers behind your thoughts. Sleep. I will keep the fire lit."]
            }
        },
        milestones: {
            25: "A steady roar gathers behind your thoughts. Take the first blow for the pride.",
            50: "You find yourself checking whether the smallest person is safe. Cruel choices are above you. " + b("(Dialogue choices may be locked from here on.)"),
            75: "You wake to find The cuirass carries a history of standing first. The habit has crossed into sleep. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The visor opens a trial of courage, not a trap. You have the bearing. Let me lend it a heart brave enough to use it. A steady roar gathers behind your thoughts.",
        assertText: "Fur changes the mirror, not your worth. Your shoulders now invite others to stand beside them. Leomon answers the call at last.",
        nightShiftText: "I settled a dispute in the galley before it found teeth. The cuirass carries a history of standing first. The sash tells the crew where to look.",
        restText: "Sleep. I will keep the fire lit. Trust the crew on the instruments; command is not doing all things. The stars are wide enough for a brave heart.",
        resistText: "At midnight, Your will outranks my advice. Always. The boundary holds because you insist on it.",
        warnText: "Choose now, before the crown starts answering for you. A leader accepts no without punishment. Go in peace.",
        final: {
            perk: "The Pride", perkTip: "Leomon answers the call at last. Cruel choices are above you.", stats: { physiqueRaw: 2, reflexesRaw: 1 }, personality: -30,
            text: function (pc) { return "You have the bearing. Let me lend it a heart brave enough to use it. The medicine is spent; the courage remains to be chosen. " + pc.short + " Steele is now only a former name; Leomon makes the next choice." + b("You have become Leomon. (Perk gained: The Pride.)"); },
            appearance: "Leomon answers the call at last. That gold carries the warmth of a campfire before battle.",
            remove: "I will retreat. A crown cannot be forced onto a head. I will give you space without turning my back."
        },
        takeover: [
            function () { return "I wake in Steele's bunk with Leomon's instincts already awake. The crew roster, scattered probes, inheritance, and ship systems arrive as inherited responsibilities rather than memories. I take the bridge, make one decision in Leomon's manner, and recognize that Steele's objections have become very far away. You have the bearing. Let me lend it a heart brave enough to use it. Forward with purpose. Fear follows a decisive stride. I settled a dispute in the galley before it found teeth. The captain's old priorities remain on the console, but I weigh them through a different body and a different conscience."; },
            function () { return "Weeks later, the crew knows the ship by Leomon's habits. The probes are still recovered and the inheritance still pursued, but every route now follows a different compass. Steele has become a quiet archival name while I keep the crew moving. Keep everyone behind the broadest shoulders. A proud victory; share it with those who held the line. Mercy is not weakness when it protects the pride. No one calls the change temporary anymore; the ship has accepted its new captain."; }
        ]
    },
    gaomon: {
        name: "Gaomon",
        item: {
            shortName: "GaomonLook",
            longName: "a vial labeled Gaomon Look-Alike",
            description: "a vial of Gaomon Look-Alike",
            tooltip: "A slim vial of bright blue serum in a thin glass vial, stamped with a grinning boxer's head in a red headband. The fine print promises the look of a famous young boxer, a few changes per dose: blue fur with a clean white muzzle, chest and belly, pointed ears, bright amber slit-pupiled eyes, a short sturdy athletic build, soft blue paw pads, short sharp claws, and everything else to match. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
            price: 5500
        },
        // VR imprint program: puts the voice in without the vial. Reusable.
        vr: {
            shortName: "GaomonVR",
            longName: "a VR imprint program: Gaomon",
            description: "a VR imprint program of Gaomon",
            tooltip: "A compact VR headset with a single program loaded: a full-immersion \"day in the life\" of a bright, earnest young boxer who talks in rounds and bells and never once throws a lazy jab. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
            price: 7600
        },
        shop: { jade: { level: 4 } },
        // Applied in this order, PER_DOSE changes at most per dose.
        parts: [
            { part: "ears", type: "TYPE_CANINE", flags: ["FLAG_TUFTED", "FLAG_FURRED", "FLAG_TAPERED"] },
            { part: "tail", type: "TYPE_CANINE", count: 1, flags: ["FLAG_FURRED", "FLAG_SHORT"] },
            { part: "skin", type: "SKIN_TYPE_FUR", flags: [] },
            { part: "fur", color: "blue" },
            { part: "face", type: "TYPE_CANINE", flags: ["FLAG_MUZZLED"] },
            { part: "eyes", type: "TYPE_CANINE", color: "amber" },
            { part: "arms", type: "TYPE_CANINE", flags: ["FLAG_FURRED", "FLAG_PAWS"] },
            { part: "legs", type: "TYPE_CANINE", flags: ["FLAG_DIGITIGRADE", "FLAG_FURRED", "FLAG_PAWS"] },
            // two-tone fur: areas are "muzzle", "chest", "belly", "tail tip", "hands", "feet"
            { part: "markings", color: "white", areas: ["muzzle", "chest", "belly"] },
            // ranges; a dose moves each stat one step toward its range
            { part: "build", tallness: [54, 58], tone: [50, 65], thickness: [30, 45] },
            { part: "cock", type: "TYPE_CANINE" },
            { part: "vagina", type: "TYPE_CANINE" }
        ],
        text: {
            ears: function (pc, t, had, info, ch) { return "A quick ripple announces Gaomon's blue-furred young blue boxer shape: your paws find a neat guard before the thought reaches them. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your ears has changed!"); },
            tail: function (pc, t, had, info, ch) { return "The change travels through your tail with surprising certainty, leaving you unmistakably Gaomon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your tail has changed!"); },
            skin: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a young blue boxer; then the new skin belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your skin has changed!"); },
            fur: function (pc, t, had, info, ch) { return "A quick ripple announces Gaomon's blue-furred young blue boxer shape: your paws find a neat guard before the thought reaches them. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your fur has changed!"); },
            face: function (pc, t, had, info, ch) { return "The change travels through your face with surprising certainty, leaving you unmistakably Gaomon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your face has changed!"); },
            eyes: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a young blue boxer; then the new eyes belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your eyes has changed!"); },
            arms: function (pc, t, had, info, ch) { return "A quick ripple announces Gaomon's blue-furred young blue boxer shape: your paws find a neat guard before the thought reaches them. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your arms has changed!"); },
            legs: function (pc, t, had, info, ch) { return "The change travels through your legs with surprising certainty, leaving you unmistakably Gaomon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your legs has changed!"); },
            markings: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a young blue boxer; then the new markings belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your markings has changed!"); },
            build: function (pc, t, had, info, ch) { return "A quick ripple announces Gaomon's blue-furred young blue boxer shape: your paws find a neat guard before the thought reaches them. The sensation is not abstract; it changes how the air meets you, how nearby furniture seems positioned, and where your attention lands first. " + b("Your build has changed!"); },
            cock: function (pc, t, had, info, ch) { return "The change travels through your cock with surprising certainty, leaving you unmistakably Gaomon. For a second you test the altered weight and discover a small instinctive habit that would have been unfamiliar yesterday. " + b("Your cock has changed!"); },
            vagina: function (pc, t, had, info, ch) { return "For one breath the cabin feels rearranged around a young blue boxer; then the new vagina belongs to you. The transformation is precise rather than theatrical, settling only when your body has learned the right way to use it. " + b("Your vagina has changed!"); }
        },
        done: "That blue is clean. You are looking sharp. In the reflection, Gaomon's blue-furred features and the bearing of a young blue boxer has become the shape you inhabit.",
        outfit: [
            {
                key: "trunks", slot: "ARMOR", shortName: "BoxerTrunks", longName: "a pair of bright blue boxing trunks",
                description: "a pair of bright blue boxing trunks",
                tooltip: "A pair of bright blue boxing trunks, cut loose enough to move in and show the lines of a sturdy build, with a pair of soft-soled boxing shoes that come with it. The kind of thing a certain famous young boxer wore to make the room feel like a held round. Comfortable in a fight, and it takes a hit better than it looks.",
                price: 1400,
                stats: { defense: 2, evasion: 4, sexiness: 2, critBonus: 1 }
            },
            {
                key: "gloves", slot: "ACCESSORY", shortName: "BoxerGloves", longName: "a pair of red boxing gloves",
                description: "a pair of red boxing gloves",
                tooltip: "A pair of red boxing gloves, worn the way a certain famous young boxer wears them, over the clawed paws. They keep the jab honest and let the room know the bell is already ringing.",
                price: 1200,
                stats: { critBonus: 2, evasion: 1, sexiness: 2 }
            }
        ],
        // Voice card. Lines per trigger: a list, or {low, high, final} by mind level.
        voice: {
            name: "the gaomon",
            style: "eager disciplined boxer; private habits: Guard up; chin tucked.",
            leaning: "Hard",
            locks: { mischievous: true },
            lines: {
                offer: ["You look ready for the ring. I can help you train the part nobody sees. You are measuring distance with every doorway. Small corrections win long flights."], accept: ["Yes! We work the corner together, one round at a time. Call time and I step back. That is how a corner works. Punch through the clouds, not the dashboard."], decline: ["No problem. A good fighter knows when not to swing. Hands up. Watch the shoulders. I rewound the training feed and left notes by the console."],
                dose: { low: ["Another dose? Keep your breathing even. The tall one drops a hand after every feint. Your call. I am here to coach, not control."], high: ["That blue is clean. You are looking sharp. Keep the crew out of the ropes. The trunks let the feet move free."], final: ["Training complete. Now comes the practice. Bell’s done—good work, partner. Gloves on; protect the hands that protect everyone else."] },
                appearance: { low: ["A coach’s count taps softly behind your thoughts. Take the count, then stand on eight. No dirty shots. Win where the ref can see it."], high: ["You are measuring distance with every doorway. Sleep. Tomorrow has another round. Keep it; a boxer respects their kit."] }, removed: ["Call time and I step back. That is how a corner works. Small corrections win long flights. I will stay in the corner until you wave me back."],
                combatStart: { low: ["Hands up. Watch the shoulders. Punch through the clouds, not the dashboard. VR sparring? Great—touch gloves first."], high: ["The tall one drops a hand after every feint. I rewound the training feed and left notes by the console. New fur, same fighter. Keep breathing."], final: ["Keep the crew out of the ropes. Your call. I am here to coach, not control. Your footwork just clicked into place."] },
                combatWin: { low: ["Bell’s done—good work, partner. The trunks let the feet move free. Gaomon, ready at the bell."], high: ["Bell’s done—good work, partner. The trunks let the feet move free. Gaomon, ready at the bell."] }, combatLoss: ["Take the count, then stand on eight. Gloves on; protect the hands that protect everyone else. If this is becoming your whole fight, step out now."], sleep: ["Sleep. Tomorrow has another round. No dirty shots. Win where the ref can see it. You look ready for the ring. I can help you train the part nobody sees."],
                fly: { low: ["Small corrections win long flights. Keep it; a boxer respects their kit. Yes! We work the corner together, one round at a time."], high: ["Punch through the clouds, not the dashboard. I will stay in the corner until you wave me back. No problem. A good fighter knows when not to swing."] }, nightShift: ["I rewound the training feed and left notes by the console. VR sparring? Great—touch gloves first. Another dose? Keep your breathing even."], resisted: ["Your call. I am here to coach, not control. New fur, same fighter. Keep breathing. That blue is clean. You are looking sharp."],
                outfitNudge: ["The trunks let the feet move free. Your footwork just clicked into place. Training complete. Now comes the practice.", "Gloves on; protect the hands that protect everyone else. Gaomon, ready at the bell. A coach’s count taps softly behind your thoughts."], lockDialogue: ["No dirty shots. Win where the ref can see it. If this is becoming your whole fight, step out now. You are measuring distance with every doorway."], lockOutfit: ["Keep it; a boxer respects their kit. You look ready for the ring. I can help you train the part nobody sees. Call time and I step back. That is how a corner works."],
                pushBack: ["I will stay in the corner until you wave me back. Yes! We work the corner together, one round at a time. Hands up. Watch the shoulders."], vr: ["VR sparring? Great—touch gloves first. No problem. A good fighter knows when not to swing. The tall one drops a hand after every feint."],
                assert: { low: ["New fur, same fighter. Keep breathing. Another dose? Keep your breathing even. Keep the crew out of the ropes."], high: ["Your footwork just clicked into place. That blue is clean. You are looking sharp. Bell’s done—good work, partner."], final: ["Gaomon, ready at the bell. Training complete. Now comes the practice. Take the count, then stand on eight."] }, warn: ["If this is becoming your whole fight, step out now. A coach’s count taps softly behind your thoughts. Sleep. Tomorrow has another round."]
            }
        },
        milestones: {
            25: "A coach’s count taps softly behind your thoughts. Guard up; chin tucked.",
            50: "You are measuring distance with every doorway. Sneaky, underhanded choices are above you. " + b("(Dialogue choices may be locked from here on.)"),
            75: "You wake to find The trunks let the feet move free. The habit has crossed into sleep. " + b("(Night shifts can now dress you.)")
        },
        vrText: "VR sparring? Great—touch gloves first. You look ready for the ring. I can help you train the part nobody sees. A coach’s count taps softly behind your thoughts.",
        assertText: "New fur, same fighter. Keep breathing. Your footwork just clicked into place. Gaomon, ready at the bell.",
        nightShiftText: "I rewound the training feed and left notes by the console. The trunks let the feet move free. Gloves on; protect the hands that protect everyone else.",
        restText: "Sleep. Tomorrow has another round. Small corrections win long flights. Punch through the clouds, not the dashboard.",
        resistText: "At midnight, Your call. I am here to coach, not control. The boundary holds because you insist on it.",
        warnText: "If this is becoming your whole fight, step out now. No problem. A good fighter knows when not to swing.",
        final: {
            perk: "The Corner", perkTip: "Gaomon, ready at the bell. Sneaky, underhanded choices are above you.", stats: { reflexesRaw: 2, aimRaw: 1 }, personality: -30,
            text: function (pc) { return "You look ready for the ring. I can help you train the part nobody sees. Training complete. Now comes the practice. " + pc.short + " Steele is now only a former name; Gaomon makes the next choice." + b("You have become Gaomon. (Perk gained: The Corner.)"); },
            appearance: "Gaomon, ready at the bell. That blue is clean. You are looking sharp.",
            remove: "Call time and I step back. That is how a corner works. I will stay in the corner until you wave me back."
        },
        takeover: [
            function () { return "I wake in Steele's bunk with Gaomon's instincts already awake. The crew roster, scattered probes, inheritance, and ship systems arrive as inherited responsibilities rather than memories. I take the bridge, make one decision in Gaomon's manner, and recognize that Steele's objections have become very far away. You look ready for the ring. I can help you train the part nobody sees. Hands up. Watch the shoulders. I rewound the training feed and left notes by the console. The captain's old priorities remain on the console, but I weigh them through a different body and a different conscience."; },
            function () { return "Weeks later, the crew knows the ship by Gaomon's habits. The probes are still recovered and the inheritance still pursued, but every route now follows a different compass. Steele has become a quiet archival name while I keep the crew moving. Keep the crew out of the ropes. Bell’s done—good work, partner. No dirty shots. Win where the ref can see it. No one calls the change temporary anymore; the ship has accepted its new captain."; }
        ]
    },
        // ---- group g6 ----
  dragonite: {
    name: "Dragonite",
    item: {
      shortName: "DragoniteLook",
      longName: "a vial labeled Dragonite Look-Alike",
      description: "a vial of Dragonite Look-Alike",
      tooltip: "A heavy vial of warm orange serum, thick enough that it sways slow in the cap, stamped with a round, gentle dragon's head. The fine print promises the look of a famous big dragon, a few changes per dose: a round, heavy build with a soft belly, orange scales with a clean cream underbelly, small dragon wings, short horns and two thin antennae, a thick tail, and gentle eyes. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
      price: 8500
    },
    vr: {
      shortName: "DragoniteVR",
      longName: "a VR imprint program: Dragonite",
      description: "a VR imprint program of Dragonite",
      tooltip: "A compact VR headset with a single program loaded: a full-immersion \"day in the sky\" of a big, round, gentle dragon who carries the flock and never once hurries. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
      price: 10800
    },
    shop: { jade: { level: 7 } },
    parts: [
      { part: "ears", type: "TYPE_DRACONIC", flags: ["FLAG_SCALED", "FLAG_SHORT"] },
      { part: "tail", type: "TYPE_DRACONIC", count: 1, flags: ["FLAG_SCALED", "FLAG_THICK", "FLAG_LONG"] },
      { part: "skin", type: "SKIN_TYPE_SCALES", flags: [] },
      { part: "scales", color: "orange" },
      { part: "face", type: "TYPE_DRACONIC", flags: ["FLAG_MUZZLED", "FLAG_SCALED"] },
      { part: "eyes", type: "TYPE_DRACONIC", color: "green" },
      { part: "horns", count: 2, type: "TYPE_DRACONIC", length: 3 },
      { part: "antennae", count: 2, type: "TYPE_DRACONIC", flags: ["FLAG_SHORT"] },
      { part: "wings", type: "TYPE_DRACONIC", count: 1, flags: ["FLAG_SHORT"] },
      { part: "markings", color: "cream", areas: ["belly", "chest"] },
      { part: "build", tallness: [78, 85], tone: [45, 65], thickness: [70, 90] },
      { part: "cock", type: "TYPE_DRACONIC", flags: ["FLAG_THICK"] },
      { part: "vagina", type: "TYPE_DRACONIC", flags: [] }
    ],
    text: {
      ears: function (pc, t) { return "Your head grows warm and low-set ears settle beneath fine scales; the changing pressure reads like weather. Your new body answers with a buoyant steadiness: even in a cabin, you find yourself judging where another person could safely ride." + " " + b("Your ears have changed!"); },
      tail: function (pc, t, had) { return "A heavy tail grows in behind you, cream-tipped and broad enough to counterbalance a landing. Whether it replaces what was there or grows fresh, the result settles with unmistakable finality. Your new body answers with a buoyant steadiness: even in a cabin, you find yourself judging where another person could safely ride." + " " + b("Your tail has changed!"); },
      skin: function (pc, t) { return "Orange scales seal over you in overlapping warmth, thickest across shoulders made to bear a passenger. Your new body answers with a buoyant steadiness: even in a cabin, you find yourself judging where another person could safely ride." + " " + b("Your skin has changed!"); },
      scales: function (pc, t) { return "The new scales brighten to a sunlit orange, as though they remember open air. Your new body answers with a buoyant steadiness: even in a cabin, you find yourself judging where another person could safely ride." + " " + b("Your scales have changed!"); },
      face: function (pc, t) { return "Your jaw rounds into a gentle dragon muzzle; the smile that follows makes panic seem premature. Your new body answers with a buoyant steadiness: even in a cabin, you find yourself judging where another person could safely ride." + " " + b("Your face has changed!"); },
      eyes: function (pc, t) { return "Green slit-pupiled eyes refocus, searching first for anyone who might need a hand. Your new body answers with a buoyant steadiness: even in a cabin, you find yourself judging where another person could safely ride." + " " + b("Your eyes have changed!"); },
      horns: function (pc, t) { return "Two short horns press through your crown, blunt as safety rails. Your new body answers with a buoyant steadiness: even in a cabin, you find yourself judging where another person could safely ride." + " " + b("Your horns have changed!"); },
      antennae: function (pc, t) { return "Fine antennae unfurl and twitch at the smallest current from the vents. Your new body answers with a buoyant steadiness: even in a cabin, you find yourself judging where another person could safely ride." + " " + b("Your antennae have changed!"); },
      wings: function (pc, t) { return "Broad wings open from your back; their first beat lifts loose papers instead of threatening the room. Your new body answers with a buoyant steadiness: even in a cabin, you find yourself judging where another person could safely ride." + " " + b("Your wings have changed!"); },
      markings: function (pc, t) { return "Cream spreads across chest and belly in a soft, unmistakable belly panel. Your new body answers with a buoyant steadiness: even in a cabin, you find yourself judging where another person could safely ride." + " " + b("Your markings have changed!"); },
      build: function (pc, t, ch) { return "Your frame becomes broad, round, and sturdily soft, balanced like a creature built to lift rather than race. The change runs through the measurements named by the serum, and your new center of gravity immediately feels natural. Your new body answers with a buoyant steadiness: even in a cabin, you find yourself judging where another person could safely ride." + " " + b("Your build has changed!"); },
      cock: function (pc, t, info) { return "A scaled sheath forms and your altered shaft settles thick, warm, and draconic. Your new body answers with a buoyant steadiness: even in a cabin, you find yourself judging where another person could safely ride." + " " + b("Your cock has changed!"); },
      vagina: function (pc, t, info) { return "Your altered sex becomes smooth, scaled, and warmly sensitive in a distinctly draconic shape. Your new body answers with a buoyant steadiness: even in a cabin, you find yourself judging where another person could safely ride." + " " + b("Your vagina has changed!"); }
    },
    done: "The reflection now shows orange scales, every unmistakable feature of Dragonite, and a posture shaped by aerial carrier. It is still Steele looking back—for the moment—but the resemblance has learned how to occupy the room. So we climb before dawn.",
    outfit: [
      {
        key: "harness", slot: "ARMOR", shortName: "WingHarness", longName: "dragon wing harness and bracers",
        description: "a dragon wing harness and bracers",
        tooltip: "A heavy leather and scale-mail harness, cut loose enough to move in and reinforced where the wings bear, with a pair of thick bracers that come with it. The kind of thing a certain famous big dragon wore to make the room feel like the sky. Comfortable in a fight, and it takes a hit better than it looks.",
        price: 2600,
        stats: { defense: 6, evasion: 3, sexiness: 2, resolve: 1 }
      },
      {
        key: "bracers", slot: "ACCESSORY", shortName: "GuardianBracers", longName: "brass guardian bracers",
        description: "a pair of heavy brass bracers",
        tooltip: "A pair of heavy brass bracers, worn the way a certain famous big dragon wears them, over the scaled forearms. They catch the light, keep the channel open, and let the room know the holding is already underway.",
        price: 1200,
        stats: { defense: 2, critBonus: 1, sexiness: 1 }
      }
    ],
    voice: {
      name: "the sky-carrier",
      style: "big-hearted, dependable, unhurried; checks every wingtip and makes room for the slowest flier",
      leaning: "Nice",
      locks: { hard: true },
      lines: {
        offer: ["Easy now. The body is close; the instinct is the part I can teach."],
        accept: ["Room for one more. You steer. I advise. That distinction matters."],
        decline: ["Keep your own course. We fly together."],
        dose: { low: ["Easy now. Another dose settles the silhouette, not the decision.", "Slowly. A dragon is made detail by detail. So we climb before dawn."], high: ["Room for one more. Now the change has a rhythm.", "We fly together. The mirror is beginning to agree."], final: ["No more serum. Updraft has found its proper home. So we climb before dawn."] },
        appearance: { low: ["A presence waits behind your thoughts, patient as updraft and much harder to ignore. So we climb before dawn."], high: ["Its habits arrive before yours: a new instinct, a new calculation, a new way to enter a room. So we climb before dawn."]},
        removed: ["Then I step back. The choice was yours before it was mine. So we climb before dawn."],
        combatStart: { low: ["Easy now. Read the field before you commit.", "Keep the crew in sight. Then make the first useful move. So we climb before dawn."], high: ["Room for one more. We have seen worse odds than this."], final: ["We fly together. Finish it clean."]},
        combatWin: { low: ["Good. Count the crew, then count the cost. So we climb before dawn.", "That was earned. Do not waste the lesson. So we climb before dawn."], high: ["The result suits us. Remember how we got it. So we climb before dawn."]},
        combatLoss: ["Get up. A setback is information, not a verdict. So we climb before dawn.", "We remember the wound and answer it later. So we climb before dawn."],
        sleep: ["Rest. Updraft can wait until morning. So we climb before dawn.", "Sleep while you can; tomorrow still has a sky to cross. So we climb before dawn."],
        fly: { low: ["Feel the controls answer? Let the ship tell you what it needs. So we climb before dawn.", "Keep the horizon honest and your hands steady. So we climb before dawn."], high: ["This is where a dragon belongs: moving forward. So we climb before dawn."]},
        nightShift: ["Morning. I handled what I could without waking you. So we climb before dawn.", "You needed sleep. The ship still has all its important pieces. So we climb before dawn."],
        resisted: ["Understood. I do not mistake resistance for weakness. So we climb before dawn."],
        outfitNudge: ["Put on the harness. It fits the body you chose. So we climb before dawn.", "The bracers belong with the rest of the silhouette. So we climb before dawn."],
        lockDialogue: ["No. We do not choose the smaller cruelty when strength is available. So we climb before dawn.", "Find a way that leaves something worth carrying afterward. So we climb before dawn."],
        lockOutfit: ["Keep it on. The harness is part of the shape now. So we climb before dawn.", "The bracers stay."],
        pushBack: ["I will give you space. Do not confuse that with absence. So we climb before dawn."],
        vr: ["A headset is an odd doorway, but a doorway is still a choice. So we climb before dawn."],
        assert: { low: ["Easy now. The body is listening.", "Do not panic. The change has a purpose. So we climb before dawn."], high: ["Room for one more. This is becoming natural.", "We fly together. You can feel the old outline letting go."], final: ["There. The transformation has said its piece. So we climb before dawn."]},
        warn: ["We are near the end. If you want out, choose it now; I will not take that choice from you. So we climb before dawn."] 
      }
    },
    milestones: {
      25: "You catch yourself noticing updraft before anything else: a reflex that belongs to the imprint, not quite to you. So we climb before dawn.",
      50: "Its values arrive first now, reframing an ordinary choice before you can object. So we climb before dawn. " + b("(Dialogue choices may be locked from here on.)"),
      75: "You wake with the harness already on. The habit has crossed into sleep. So we climb before dawn. " + b("(Night shifts can now dress you.)")
    },
    vrText: "The headset drops you into a life shaped by updraft: not a lecture, but sensation, habit, and the precise moment a dragon decides what matters. By the time the program releases you, the borrowed instinct is still awake. The picture is all warm wind, careful landings, and the quiet relief of knowing no one has been dropped from the flight.",
    assertText: "Sleep loosens the boundary. Beneath the dream, the imprint presses outward with the calm certainty of updraft, and your body answers before you can name the change. The picture is all warm wind, careful landings, and the quiet relief of knowing no one has been dropped from the flight.",
    nightShiftText: "Sometime after midnight, your body rises and moves through the ship with someone else’s practiced confidence. Morning leaves small evidence: a corrected console, a shifted chair, an unfamiliar satisfaction. The picture is all warm wind, careful landings, and the quiet relief of knowing no one has been dropped from the flight.",
    restText: "You sleep and dream in the language of updraft: a vast shape, a clear purpose, and a path that seems obvious until you wake. The picture is all warm wind, careful landings, and the quiet relief of knowing no one has been dropped from the flight.",
    resistText: "The imprint reaches for your thoughts in the dark. You hold the line. It pauses, acknowledges the boundary, and withdraws. The picture is all warm wind, careful landings, and the quiet relief of knowing no one has been dropped from the flight.",
    warnText: "You wake with a borrowed memory vivid in your mouth: the decision, the instinct, the certainty of being Dragonite. For a moment, your own name feels like the one being remembered. The picture is all warm wind, careful landings, and the quiet relief of knowing no one has been dropped from the flight.",
    final: {
      perk: "The Big Guardian",
      perkTip: "You have become Dragonite: a large, gentle, protective dragon who carries the flock through any sky. Cruel choices are beneath you. +2 Physique, +1 Willpower.",
      stats: { physiqueRaw: 2, willpowerRaw: 1 },
      personality: -30,
      text: function (pc) { return "The last distance closes quietly. There is no separate voice to argue with anymore; the habits, hungers, and convictions that once came from the imprint now arrive as your own. In the mirror, " + pc.short + " Steele is no longer wearing a resemblance. You are Dragonite, fully and deliberately, carrying every memory of the ship without surrendering the weight of what it means.\\n\\n" + b("You have become Dragonite. (Perk gained: The Big Guardian.)"); },
      appearance: "The resemblance has become an identity. Dragonite stands where Steele stood, unmistakable in body and bearing. The picture is all warm wind, careful landings, and the quiet relief of knowing no one has been dropped from the flight. The crew would recognize the change before anyone said the name aloud.",
      remove: "The imprint recedes with a sensation like a door unlatching. Steele remains shaken, still transformed, but once again alone inside the reflection. The picture is all warm wind, careful landings, and the quiet relief of knowing no one has been dropped from the flight. The borrowed certainty fades slowly, leaving every memory sharply outlined."
    },
    takeover: [
      function () { return "I wake before the ship finishes its dawn cycle, because the vents have a cross-current and someone has left a hatch unlatched. Steele’s memories arrive with the roster: crew, debts, probes, and every person who might need carrying. I test my wings in the cargo bay, then make breakfast for whoever is awake. The bridge can wait until everyone has a seat."; },
      function () { return "Weeks later, the crew plans routes around rescue beacons instead of away from them. We still chase the inheritance and recover the probes, but nobody is abandoned to make the schedule prettier. Steele’s name remains on old logs. Dragonite is the captain who turns the ship around, lowers a broad wing, and says there is room."; }
    ]

  },
  charizard: {
    name: "Charizard",
    item: {
      shortName: "CharizardLook",
      longName: "a vial labeled Charizard Look-Alike",
      description: "a vial of Charizard Look-Alike",
      tooltip: "A slim vial of burnt-orange serum that sits just warm against the palm, stamped with a tall, lean dragon, teal-lined wings spread. The fine print promises the look of a famous fire dragon, a few changes per dose: a tall, lean-muscled build, orange scales with a cream belly, large teal-lined wings, two horns on the back of the head, and a long tail with a permanent flame at the tip. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
      price: 8800
    },
    vr: {
      shortName: "CharizardVR",
      longName: "a VR imprint program: Charizard",
      description: "a VR imprint program of Charizard",
      tooltip: "A compact VR headset with a single program loaded: a full-immersion \"ride the fire\" of a tall, proud dragon whose tail flame never once goes out, who wins the pattern and lets the smoke say why. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
      price: 11100
    },
    shop: { jade: { level: 7 } },
    parts: [
      { part: "ears", type: "TYPE_DRACONIC", flags: ["FLAG_SCALED", "FLAG_SHORT"] },
      { part: "tail", type: "TYPE_DRACONIC", count: 1, flags: ["FLAG_SCALED", "FLAG_LONG", "FLAG_TAPERED"] },
      { part: "skin", type: "SKIN_TYPE_SCALES", flags: [] },
      { part: "scales", color: "orange" },
      { part: "face", type: "TYPE_DRACONIC", flags: ["FLAG_MUZZLED", "FLAG_SCALED"] },
      { part: "eyes", type: "TYPE_DRACONIC", color: "yellow" },
      { part: "horns", count: 2, type: "TYPE_DRACONIC", length: 4 },
      { part: "wings", type: "TYPE_DRACONIC", count: 1, flags: ["FLAG_LONG"] },
      { part: "markings", color: "cream", areas: ["belly", "chest"] },
      { part: "build", tallness: [74, 79], tone: [60, 80], thickness: [35, 50] },
      { part: "cock", type: "TYPE_DRACONIC", flags: ["FLAG_THICK"] },
      { part: "vagina", type: "TYPE_DRACONIC", flags: [] }
    ],
    text: {
      ears: function (pc, t) { return "Heat prickles along your crown as small scaled ears tuck close against it, tuned for the hiss before ignition. Pride follows the sensation like a second pulse; every movement invites a challenge, and every challenge feels worth meeting in the air." + " " + b("Your ears have changed!"); },
      tail: function (pc, t, had) { return "A long orange tail lashes into being; a steady flame crowns its tip and refuses to gutter. Whether it replaces what was there or grows fresh, the result settles with unmistakable finality. Pride follows the sensation like a second pulse; every movement invites a challenge, and every challenge feels worth meeting in the air." + " " + b("Your tail has changed!"); },
      skin: function (pc, t) { return "Burnt-orange scales close over your skin, warm as banked coals and tight over a fighter’s shoulders. Pride follows the sensation like a second pulse; every movement invites a challenge, and every challenge feels worth meeting in the air." + " " + b("Your skin has changed!"); },
      scales: function (pc, t) { return "Color races through the new scales until they settle into a clean, defiant orange. Pride follows the sensation like a second pulse; every movement invites a challenge, and every challenge feels worth meeting in the air." + " " + b("Your scales have changed!"); },
      face: function (pc, t) { return "Your face lengthens into a lean dragon muzzle; your first grin bares the challenge plainly. Pride follows the sensation like a second pulse; every movement invites a challenge, and every challenge feels worth meeting in the air." + " " + b("Your face has changed!"); },
      eyes: function (pc, t) { return "Yellow slit-pupiled eyes clear, catching every reflection of fire in the room. Pride follows the sensation like a second pulse; every movement invites a challenge, and every challenge feels worth meeting in the air." + " " + b("Your eyes have changed!"); },
      horns: function (pc, t) { return "Two swept horns harden at the back of your head, sharp enough to make a rival reconsider. Pride follows the sensation like a second pulse; every movement invites a challenge, and every challenge feels worth meeting in the air." + " " + b("Your horns have changed!"); },
      wings: function (pc, t) { return "Wide wings unfold with teal along their membranes, made for a hard climb and a sharper turn. Pride follows the sensation like a second pulse; every movement invites a challenge, and every challenge feels worth meeting in the air." + " " + b("Your wings have changed!"); },
      markings: function (pc, t) { return "Cream lightens your chest and belly, a bright target that dares anyone to try. Pride follows the sensation like a second pulse; every movement invites a challenge, and every challenge feels worth meeting in the air." + " " + b("Your markings have changed!"); },
      build: function (pc, t, ch) { return "You lengthen into a lean, powerful frame, all spring-loaded muscle and restless balance. The change runs through the measurements named by the serum, and your new center of gravity immediately feels natural. Pride follows the sensation like a second pulse; every movement invites a challenge, and every challenge feels worth meeting in the air." + " " + b("Your build has changed!"); },
      cock: function (pc, t, info) { return "A scaled sheath forms and your altered shaft settles thick, heated, and draconic. Pride follows the sensation like a second pulse; every movement invites a challenge, and every challenge feels worth meeting in the air." + " " + b("Your cock has changed!"); },
      vagina: function (pc, t, info) { return "Your altered sex reshapes into a slick scaled opening, warm with unfamiliar dragon heat. Pride follows the sensation like a second pulse; every movement invites a challenge, and every challenge feels worth meeting in the air." + " " + b("Your vagina has changed!"); }
    },
    done: "The reflection now shows burnt-orange scales, every unmistakable feature of Charizard, and a posture shaped by proud fire flier. It is still Steele looking back—for the moment—but the resemblance has learned how to occupy the room. And the heat will decide.",
    outfit: [
      {
        key: "vest", slot: "ARMOR", shortName: "EmberVest", longName: "black ember-proof flight vest",
        description: "a black, ember-proof flight vest, cut close over the shoulders and reinforced at the chest, the kind of thing a certain famous fire dragon wears to make the room feel like it's already on fire. Comfortable in a fight, and it takes a hit better than it looks.",
        tooltip: "a black, ember-proof flight vest, cut close over the shoulders and reinforced at the chest, the kind of thing a certain famous fire dragon wears to make the room feel like it's already on fire. Comfortable in a fight, and it takes a hit better than it looks.",
        price: 2400,
        stats: { defense: 5, evasion: 4, sexiness: 2, critBonus: 1 }
      },
      {
        key: "gloves", slot: "ACCESSORY", shortName: "TalonGloves", longName: "dragon-scale talon gloves",
        description: "a pair of scaled dragon talon gloves",
        tooltip: "A pair of fitted gloves, scaled and sharp at the tips, worn the way a certain famous fire dragon wears them, over the scaled forearms. They catch the light, keep the channel open, and let the room know the pattern is already won.",
        price: 1300,
        stats: { critBonus: 2, evasion: 1, sexiness: 1 }
      }
    ],
    voice: {
      name: "the flame",
      style: "fierce, prideful, competitive; speaks in challenges, embers, and earned victories",
      leaning: "Hard",
      locks: { nice: true },
      lines: {
        offer: ["Watch the sparks. The body is close; the instinct is the part I can teach."],
        accept: ["Earn it. You steer. I advise. That distinction matters."],
        decline: ["Keep your own course. Keep up."],
        dose: { low: ["Watch the sparks. Another dose settles the silhouette, not the decision.", "Slowly. A fire dragon is made detail by detail. And the heat will decide."], high: ["Earn it. Now the change has a rhythm.", "Keep up. The mirror is beginning to agree."], final: ["No more serum. Flame has found its proper home. And the heat will decide."] },
        appearance: { low: ["A presence waits behind your thoughts, patient as flame and much harder to ignore. And the heat will decide."], high: ["Its habits arrive before yours: a new instinct, a new calculation, a new way to enter a room. And the heat will decide."]},
        removed: ["Then I step back. The choice was yours before it was mine. And the heat will decide."],
        combatStart: { low: ["Watch the sparks. Read the field before you commit.", "Keep the crew in sight. Then make the first useful move. And the heat will decide."], high: ["Earn it. We have seen worse odds than this."], final: ["Keep up. Finish it clean."]},
        combatWin: { low: ["Good. Count the crew, then count the cost. And the heat will decide.", "That was earned. Do not waste the lesson. And the heat will decide."], high: ["The result suits us. Remember how we got it. And the heat will decide."]},
        combatLoss: ["Get up. A setback is information, not a verdict. And the heat will decide.", "We remember the wound and answer it later. And the heat will decide."],
        sleep: ["Rest. Flame can wait until morning. And the heat will decide.", "Sleep while you can; tomorrow still has a sky to cross. And the heat will decide."],
        fly: { low: ["Feel the controls answer? Let the ship tell you what it needs. And the heat will decide.", "Keep the horizon honest and your hands steady. And the heat will decide."], high: ["This is where a fire dragon belongs: moving forward. And the heat will decide."]},
        nightShift: ["Morning. I handled what I could without waking you. And the heat will decide.", "You needed sleep. The ship still has all its important pieces. And the heat will decide."],
        resisted: ["Understood. I do not mistake resistance for weakness. And the heat will decide."],
        outfitNudge: ["Put on the vest. It fits the body you chose. And the heat will decide.", "Those gloves keep sparks from finding your palms. And the heat will decide."],
        lockDialogue: ["No. We do not choose the smaller cruelty when strength is available. And the heat will decide.", "Find a way that leaves something worth carrying afterward. And the heat will decide."],
        lockOutfit: ["Keep it on. The vest is part of the shape now. And the heat will decide.", "The gloves stay."],
        pushBack: ["I will give you space. Do not confuse that with absence. And the heat will decide."],
        vr: ["A headset is an odd doorway, but a doorway is still a choice. And the heat will decide."],
        assert: { low: ["Watch the sparks. The body is listening.", "Do not panic. The change has a purpose. And the heat will decide."], high: ["Earn it. This is becoming natural.", "Keep up. You can feel the old outline letting go."], final: ["There. The transformation has said its piece. And the heat will decide."]},
        warn: ["We are near the end. If you want out, choose it now; I will not take that choice from you. And the heat will decide."] 
      }
    },
    milestones: {
      25: "You catch yourself noticing flame before anything else: a reflex that belongs to the imprint, not quite to you. And the heat will decide.",
      50: "Its values arrive first now, reframing an ordinary choice before you can object. And the heat will decide. " + b("(Dialogue choices may be locked from here on.)"),
      75: "You wake with the vest already on. The habit has crossed into sleep. And the heat will decide. " + b("(Night shifts can now dress you.)")
    },
    vrText: "The headset drops you into a life shaped by flame: not a lecture, but sensation, habit, and the precise moment a fire dragon decides what matters. By the time the program releases you, the borrowed instinct is still awake. The picture tastes of smoke and altitude, a hard-won view from above the rival who thought they could keep up.",
    assertText: "Sleep loosens the boundary. Beneath the dream, the imprint presses outward with the calm certainty of flame, and your body answers before you can name the change. The picture tastes of smoke and altitude, a hard-won view from above the rival who thought they could keep up.",
    nightShiftText: "Sometime after midnight, your body rises and moves through the ship with someone else’s practiced confidence. Morning leaves small evidence: a corrected console, a shifted chair, an unfamiliar satisfaction. The picture tastes of smoke and altitude, a hard-won view from above the rival who thought they could keep up.",
    restText: "You sleep and dream in the language of flame: a vast shape, a clear purpose, and a path that seems obvious until you wake. The picture tastes of smoke and altitude, a hard-won view from above the rival who thought they could keep up.",
    resistText: "The imprint reaches for your thoughts in the dark. You hold the line. It pauses, acknowledges the boundary, and withdraws. The picture tastes of smoke and altitude, a hard-won view from above the rival who thought they could keep up.",
    warnText: "You wake with a borrowed memory vivid in your mouth: the decision, the instinct, the certainty of being Charizard. For a moment, your own name feels like the one being remembered. The picture tastes of smoke and altitude, a hard-won view from above the rival who thought they could keep up.",
    final: {
      perk: "The Ember King",
      perkTip: "You have become Charizard: a proud, fiery winged dragon whose tail flame never goes out. Selfless choices are beneath the fire. +2 Physique, +1 Reflexes.",
      stats: { physiqueRaw: 2, reflexesRaw: 1 },
      personality: 30,
      text: function (pc) { return "The last distance closes quietly. There is no separate voice to argue with anymore; the habits, hungers, and convictions that once came from the imprint now arrive as your own. In the mirror, " + pc.short + " Steele is no longer wearing a resemblance. You are Charizard, fully and deliberately, carrying every memory of the ship without surrendering the weight of what it means.\\n\\n" + b("You have become Charizard. (Perk gained: The Ember King.)"); },
      appearance: "The resemblance has become an identity. Charizard stands where Steele stood, unmistakable in body and bearing. The picture tastes of smoke and altitude, a hard-won view from above the rival who thought they could keep up. The crew would recognize the change before anyone said the name aloud.",
      remove: "The imprint recedes with a sensation like a door unlatching. Steele remains shaken, still transformed, but once again alone inside the reflection. The picture tastes of smoke and altitude, a hard-won view from above the rival who thought they could keep up. The borrowed certainty fades slowly, leaving every memory sharply outlined."
    },
    takeover: [
      function () { return "I wake with a flame burning at the end of my tail and Steele’s whole life spread before me like kindling: crew manifests, probe maps, an inheritance nobody has earned yet. Fine. I take the bridge, open the challenge board, and choose the job everyone else passed over. The ship needs a captain who can make a dangerous entrance."; },
      function () { return "Weeks later, the crew knows the difference between bravado and a promise. We take difficult contracts, win loudly, and return with scorched landing gear and better stories. The probes are still out there; I intend to claim them all. Steele’s objections have burned down to ash. Charizard keeps the blaze."; }
    ]

  },
  goodra: {
    name: "Goodra",
    item: {
      shortName: "GoodraLook",
      longName: "a vial labeled Goodra Look-Alike",
      description: "a vial of Goodra Look-Alike",
      tooltip: "A squat vial of wobbly purple-lavender gel that keeps trying to slide out of its own cap, stamped with a round, soft, friendly slug-dragon. The fine print promises the look of a famous goo dragon, a few changes per dose: a soft, slimy purple-lavender goo body with a pale green belly, a slug-dragon shape, a thick tail, long drooping antennae, and a round, friendly face. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
      price: 6800
    },
    vr: {
      shortName: "GoodraVR",
      longName: "a VR imprint program: Goodra",
      description: "a VR imprint program of Goodra",
      tooltip: "A compact VR headset with a single program loaded: a full-immersion \"soak the day\" of a soft, sticky, endlessly patient goo dragon who absorbs the hit and stays standing, and means it. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
      price: 8800
    },
    shop: { jade: { level: 5 } },
    parts: [
      { part: "antennae", count: 2, type: "TYPE_DRACONIC", flags: ["FLAG_LONG", "FLAG_FLOPPY"] },
      { part: "tail", type: "TYPE_DRACONIC", count: 1, flags: ["FLAG_THICK", "FLAG_SMOOTH"] },
      { part: "skin", type: "SKIN_TYPE_GOO", tone: "purple" },
      { part: "face", type: "TYPE_DRACONIC", flags: ["FLAG_SMOOTH", "FLAG_MUZZLED"] },
      { part: "eyes", type: "TYPE_DRACONIC", color: "yellow" },
      { part: "arms", type: "TYPE_DRACONIC", flags: ["FLAG_SMOOTH", "FLAG_SQUISHY"] },
      { part: "legs", type: "TYPE_DRACONIC", flags: ["FLAG_SMOOTH", "FLAG_PLANTIGRADE"] },
      { part: "markings", color: "pale green", areas: ["belly"] },
      { part: "build", tallness: [60, 67], tone: [35, 55], thickness: [55, 78] },
      { part: "cock", type: "TYPE_DRACONIC", flags: ["FLAG_THICK"] },
      { part: "vagina", type: "TYPE_DRACONIC", flags: [] }
    ],
    text: {
      antennae: function (pc, t) { return "Long antennae rise and flop over your head, tasting the air with shy little curls. The change leaves a soft, glossy trace and a stronger urge to make the nearest worried person feel less alone." + " " + b("Your antennae have changed!"); },
      tail: function (pc, t, had) { return "A thick goo tail swells behind you, leaving a glossy print where it settles. Whether it replaces what was there or grows fresh, the result settles with unmistakable finality. The change leaves a soft, glossy trace and a stronger urge to make the nearest worried person feel less alone." + " " + b("Your tail has changed!"); },
      skin: function (pc, t) { return "Your body softens into cool lavender goo that yields at the touch yet holds you upright. The change leaves a soft, glossy trace and a stronger urge to make the nearest worried person feel less alone." + " " + b("Your skin has changed!"); },
      face: function (pc, t) { return "Your features round into a friendly draconic muzzle that seems made for reassuring smiles. The change leaves a soft, glossy trace and a stronger urge to make the nearest worried person feel less alone." + " " + b("Your face has changed!"); },
      eyes: function (pc, t) { return "Yellow eyes brighten through the goo, open and earnest even when you try to look stern. The change leaves a soft, glossy trace and a stronger urge to make the nearest worried person feel less alone." + " " + b("Your eyes have changed!"); },
      arms: function (pc, t) { return "Your arms become soft, sticky, and broad-handed; a loose tool clings to one palm for a moment. The change leaves a soft, glossy trace and a stronger urge to make the nearest worried person feel less alone." + " " + b("Your arms have changed!"); },
      legs: function (pc, t) { return "Your legs settle plantigrade and dense, each step giving the deck a quiet, rubbery kiss. The change leaves a soft, glossy trace and a stronger urge to make the nearest worried person feel less alone." + " " + b("Your legs have changed!"); },
      markings: function (pc, t) { return "Pale green blooms across your belly like color stirred into cream. The change leaves a soft, glossy trace and a stronger urge to make the nearest worried person feel less alone." + " " + b("Your markings have changed!"); },
      build: function (pc, t, ch) { return "You round into a dense, yielding build with the comfortable weight of a blanket pile. The change runs through the measurements named by the serum, and your new center of gravity immediately feels natural. The change leaves a soft, glossy trace and a stronger urge to make the nearest worried person feel less alone." + " " + b("Your build has changed!"); },
      cock: function (pc, t, info) { return "A smooth sheath forms and your altered shaft becomes thick, soft, and faintly slick. The change leaves a soft, glossy trace and a stronger urge to make the nearest worried person feel less alone." + " " + b("Your cock has changed!"); },
      vagina: function (pc, t, info) { return "Your altered sex becomes a warm, smooth, sensitive draconic opening with a glossy edge. The change leaves a soft, glossy trace and a stronger urge to make the nearest worried person feel less alone." + " " + b("Your vagina has changed!"); }
    },
    done: "The reflection now shows lavender goo, every unmistakable feature of Goodra, and a posture shaped by affectionate soft goo dragon. It is still Steele looking back—for the moment—but the resemblance has learned how to occupy the room. Because nobody waits alone.",
    outfit: [
      {
        key: "wetsuit", slot: "ARMOR", shortName: "GooSuit", longName: "slime-proof lavender wetsuit",
        description: "a slime-proof lavender wetsuit",
        tooltip: "A soft, fitted wetsuit in a pale lavender wash, cut loose enough to move in and sealed where the goo meets the skin, the kind of thing a certain famous goo dragon wears to keep the ship dry. Comfortable in a fight, and it takes a hit better than it looks, which is the point.",
        price: 1800,
        stats: { defense: 3, evasion: 4, sexiness: 2, resolve: 1 }
      },
      {
        key: "gloves", slot: "ACCESSORY", shortName: "SlimeGloves", longName: "slick lavender slime gloves",
        description: "a pair of slick lavender slime gloves",
        tooltip: "A pair of fitted gloves, slick and a little sticky, worn the way a certain famous goo dragon wears them, over the soft forearms. They keep the grip honest and let the room know the holding is already underway, and the holding is the point.",
        price: 1000,
        stats: { evasion: 2, critBonus: 1, sexiness: 1 }
      }
    ],
    voice: {
      name: "the soft heart",
      style: "affectionate, patient, gently playful; answers trouble with a hug, a pause, and stubborn kindness",
      leaning: "Nice",
      locks: { hard: true },
      lines: {
        offer: ["Come closer; there is room. The body is close; the instinct is the part I can teach."],
        accept: ["No rush. You steer. I advise. That distinction matters."],
        decline: ["Keep your own course. We can make room."],
        dose: { low: ["Come closer; there is room. Another dose settles the silhouette, not the decision.", "Slowly. A goo dragon is made detail by detail. Because nobody waits alone."], high: ["No rush. Now the change has a rhythm.", "We can make room. The mirror is beginning to agree."], final: ["No more serum. Hug has found its proper home. Because nobody waits alone."] },
        appearance: { low: ["A presence waits behind your thoughts, patient as hug and much harder to ignore. Because nobody waits alone."], high: ["Its habits arrive before yours: a new instinct, a new calculation, a new way to enter a room. Because nobody waits alone."]},
        removed: ["Then I step back. The choice was yours before it was mine. Because nobody waits alone."],
        combatStart: { low: ["Come closer; there is room. Read the field before you commit.", "Keep the crew in sight. Then make the first useful move. Because nobody waits alone."], high: ["No rush. We have seen worse odds than this."], final: ["We can make room. Finish it clean."]},
        combatWin: { low: ["Good. Count the crew, then count the cost. Because nobody waits alone.", "That was earned. Do not waste the lesson. Because nobody waits alone."], high: ["The result suits us. Remember how we got it. Because nobody waits alone."]},
        combatLoss: ["Get up. A setback is information, not a verdict. Because nobody waits alone.", "We remember the wound and answer it later. Because nobody waits alone."],
        sleep: ["Rest. Hug can wait until morning. Because nobody waits alone.", "Sleep while you can; tomorrow still has a sky to cross. Because nobody waits alone."],
        fly: { low: ["Feel the controls answer? Let the ship tell you what it needs. Because nobody waits alone.", "Keep the horizon honest and your hands steady. Because nobody waits alone."], high: ["This is where a goo dragon belongs: moving forward. Because nobody waits alone."]},
        nightShift: ["Morning. I handled what I could without waking you. Because nobody waits alone.", "You needed sleep. The ship still has all its important pieces. Because nobody waits alone."],
        resisted: ["Understood. I do not mistake resistance for weakness. Because nobody waits alone."],
        outfitNudge: ["Put on the wetsuit. It fits the body you chose. Because nobody waits alone.", "The gloves keep your goo off the flight controls. Because nobody waits alone."],
        lockDialogue: ["No. We do not choose the smaller cruelty when strength is available. Because nobody waits alone.", "Find a way that leaves something worth carrying afterward. Because nobody waits alone."],
        lockOutfit: ["Keep it on. The wetsuit is part of the shape now. Because nobody waits alone.", "The gloves stay."],
        pushBack: ["I will give you space. Do not confuse that with absence. Because nobody waits alone."],
        vr: ["A headset is an odd doorway, but a doorway is still a choice. Because nobody waits alone."],
        assert: { low: ["Come closer; there is room. The body is listening.", "Do not panic. The change has a purpose. Because nobody waits alone."], high: ["No rush. This is becoming natural.", "We can make room. You can feel the old outline letting go."], final: ["There. The transformation has said its piece. Because nobody waits alone."]},
        warn: ["We are near the end. If you want out, choose it now; I will not take that choice from you. Because nobody waits alone."] 
      }
    },
    milestones: {
      25: "You catch yourself noticing hug before anything else: a reflex that belongs to the imprint, not quite to you. Because nobody waits alone.",
      50: "Its values arrive first now, reframing an ordinary choice before you can object. Because nobody waits alone. " + b("(Dialogue choices may be locked from here on.)"),
      75: "You wake with the wetsuit already on. The habit has crossed into sleep. Because nobody waits alone. " + b("(Night shifts can now dress you.)")
    },
    vrText: "The headset drops you into a life shaped by hug: not a lecture, but sensation, habit, and the precise moment a goo dragon decides what matters. By the time the program releases you, the borrowed instinct is still awake. The picture carries the smell of rain on warm metal, shared blankets, and the stubborn comfort of staying close.",
    assertText: "Sleep loosens the boundary. Beneath the dream, the imprint presses outward with the calm certainty of hug, and your body answers before you can name the change. The picture carries the smell of rain on warm metal, shared blankets, and the stubborn comfort of staying close.",
    nightShiftText: "Sometime after midnight, your body rises and moves through the ship with someone else’s practiced confidence. Morning leaves small evidence: a corrected console, a shifted chair, an unfamiliar satisfaction. The picture carries the smell of rain on warm metal, shared blankets, and the stubborn comfort of staying close.",
    restText: "You sleep and dream in the language of hug: a vast shape, a clear purpose, and a path that seems obvious until you wake. The picture carries the smell of rain on warm metal, shared blankets, and the stubborn comfort of staying close.",
    resistText: "The imprint reaches for your thoughts in the dark. You hold the line. It pauses, acknowledges the boundary, and withdraws. The picture carries the smell of rain on warm metal, shared blankets, and the stubborn comfort of staying close.",
    warnText: "You wake with a borrowed memory vivid in your mouth: the decision, the instinct, the certainty of being Goodra. For a moment, your own name feels like the one being remembered. The picture carries the smell of rain on warm metal, shared blankets, and the stubborn comfort of staying close.",
    final: {
      perk: "The Soft One",
      perkTip: "You have become Goodra: a soft, sticky, endlessly patient goo dragon who soaks up the hit and stays standing. Cruel choices are beneath the softness. +2 Willpower, +1 Physique.",
      stats: { willpowerRaw: 2, physiqueRaw: 1 },
      personality: -30,
      text: function (pc) { return "The last distance closes quietly. There is no separate voice to argue with anymore; the habits, hungers, and convictions that once came from the imprint now arrive as your own. In the mirror, " + pc.short + " Steele is no longer wearing a resemblance. You are Goodra, fully and deliberately, carrying every memory of the ship without surrendering the weight of what it means.\\n\\n" + b("You have become Goodra. (Perk gained: The Soft One.)"); },
      appearance: "The resemblance has become an identity. Goodra stands where Steele stood, unmistakable in body and bearing. The picture carries the smell of rain on warm metal, shared blankets, and the stubborn comfort of staying close. The crew would recognize the change before anyone said the name aloud.",
      remove: "The imprint recedes with a sensation like a door unlatching. Steele remains shaken, still transformed, but once again alone inside the reflection. The picture carries the smell of rain on warm metal, shared blankets, and the stubborn comfort of staying close. The borrowed certainty fades slowly, leaving every memory sharply outlined."
    },
    takeover: [
      function () { return "I wake with one antenna stuck to the pillow and Steele’s memories sloshing into place: ship, crew, inheritance, probes. Everyone sounds stressed. That will not do. I check the galley first, leave a sticky note on the bridge console, and answer the most worried message before I even look at the navigation chart."; },
      function () { return "Weeks later, the crew has made a habit of bringing trouble to the galley table instead of letting it harden alone. The probes still need finding, and the inheritance still matters, but nobody gets left to dry out over either. Steele’s name is a soft old ripple in the manifest. Goodra is the captain who stays until the last person says they are okay."; }
    ]

  },
  kurama: {
    name: "Kurama",
    item: {
      shortName: "KuramaLook",
      longName: "a vial labeled Kurama Look-Alike",
      description: "a vial of Kurama Look-Alike",
      tooltip: "A tall vial of slow, deep-red serum that moves like smoke under its own weight, stamped with a nine-tailed fox spirit, seated and counting something you can't see. The fine print promises the look of a famous colossal fox, scaled down to the large anthro version: red-orange fur, black markings around the eyes, slit-pupil red eyes, long ears, huge fangs, nine massive tails, and hands almost human. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself. The seal holds.</i>",
      price: 9200
    },
    vr: {
      shortName: "KuramaVR",
      longName: "a VR imprint program: Kurama",
      description: "a VR imprint program of Kurama",
      tooltip: "A compact VR headset with a single program loaded: a full-immersion \"keep the debt\" of an ancient, amused nine-tailed fox spirit who speaks, and never once raises its voice, and settles every account the same way. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
      price: 11500
    },
    shop: { jade: { level: 7 } },
    parts: [
      { part: "ears", type: "TYPE_VULPINE", flags: ["FLAG_TAPERED", "FLAG_FURRED", "FLAG_LONG"] },
      { part: "tail", type: "TYPE_VULPINE", count: 9, flags: ["FLAG_LONG", "FLAG_FURRED", "FLAG_FLUFFY", "FLAG_THICK"] },
      { part: "skin", type: "SKIN_TYPE_FUR", flags: [] },
      { part: "fur", color: "orange" },
      { part: "face", type: "TYPE_VULPINE", flags: ["FLAG_MUZZLED", "FLAG_FANGED"] },
      { part: "eyes", type: "TYPE_VULPINE", color: "red" },
      { part: "arms", type: "TYPE_VULPINE", flags: ["FLAG_FURRED", "FLAG_PAWS"] },
      { part: "legs", type: "TYPE_VULPINE", flags: ["FLAG_PLANTIGRADE", "FLAG_FURRED", "FLAG_THICK"] },
      { part: "hair", color: "orange", length: 2 },
      { part: "markings", color: "black", areas: ["muzzle", "belly"] },
      { part: "build", tallness: [76, 82], tone: [55, 75], thickness: [40, 60] },
      { part: "cock", type: "TYPE_VULPINE", flags: ["FLAG_THICK"] },
      { part: "vagina", type: "TYPE_VULPINE", flags: [] }
    ],
    text: {
      ears: function (pc, t) { return "Fox ears lengthen above your head, each one turning toward the detail everyone else missed. The sensation carries the dignity of an old power held behind a seal; you know exactly how much force you have not used." + " " + b("Your ears have changed!"); },
      tail: function (pc, t, had) { return "Nine vast tails bloom down your spine in sequence, filling the room with red-orange fur and deliberate weight. Whether it replaces what was there or grows fresh, the result settles with unmistakable finality. The sensation carries the dignity of an old power held behind a seal; you know exactly how much force you have not used." + " " + b("Your tail has changed!"); },
      skin: function (pc, t) { return "A heavy coat of red-orange fur spreads over you, warm as a sealed chamber and twice as private. The sensation carries the dignity of an old power held behind a seal; you know exactly how much force you have not used." + " " + b("Your skin has changed!"); },
      fur: function (pc, t) { return "Your fur deepens to a commanding orange-red, the color of an old warning nobody erased. The sensation carries the dignity of an old power held behind a seal; you know exactly how much force you have not used." + " " + b("Your fur has changed!"); },
      face: function (pc, t) { return "Your jaw draws into a fanged fox muzzle; the new smile looks as though it knows the ending. The sensation carries the dignity of an old power held behind a seal; you know exactly how much force you have not used." + " " + b("Your face has changed!"); },
      eyes: function (pc, t) { return "Red slit-pupiled eyes sharpen, measuring exits, allies, and the cost of both. The sensation carries the dignity of an old power held behind a seal; you know exactly how much force you have not used." + " " + b("Your eyes have changed!"); },
      arms: function (pc, t) { return "Your hands become near-human fox paws, clawed and precise enough to turn a key without looking. The sensation carries the dignity of an old power held behind a seal; you know exactly how much force you have not used." + " " + b("Your arms have changed!"); },
      legs: function (pc, t) { return "Your legs settle thick and plantigrade, built to stand still while the room gives up its secrets. The sensation carries the dignity of an old power held behind a seal; you know exactly how much force you have not used." + " " + b("Your legs have changed!"); },
      hair: function (pc, t) { return "Short orange fur grows along your scalp and lies flat like a carefully kept secret. The sensation carries the dignity of an old power held behind a seal; you know exactly how much force you have not used." + " " + b("Your hair has changed!"); },
      markings: function (pc, t) { return "Black markings settle over muzzle and belly in the clean geometry of a binding seal. The sensation carries the dignity of an old power held behind a seal; you know exactly how much force you have not used." + " " + b("Your markings have changed!"); },
      build: function (pc, t, ch) { return "Your body rises tall and strong, balanced beneath the authority of nine tails. The change runs through the measurements named by the serum, and your new center of gravity immediately feels natural. The sensation carries the dignity of an old power held behind a seal; you know exactly how much force you have not used." + " " + b("Your build has changed!"); },
      cock: function (pc, t, info) { return "A furred sheath forms and your altered shaft becomes thick, vulpine, and deliberately unhurried. The sensation carries the dignity of an old power held behind a seal; you know exactly how much force you have not used." + " " + b("Your cock has changed!"); },
      vagina: function (pc, t, info) { return "Your altered sex settles into a slick, furred fox opening, sensitive beneath the new darkened lips. The sensation carries the dignity of an old power held behind a seal; you know exactly how much force you have not used." + " " + b("Your vagina has changed!"); }
    },
    done: "The reflection now shows red-orange fur, every unmistakable feature of Kurama, and a posture shaped by calculating ancient fox-spirit power. It is still Steele looking back—for the moment—but the resemblance has learned how to occupy the room. Unless the debt is called.",
    outfit: [
      {
        key: "robe", slot: "ARMOR", shortName: "FoxRobe", longName: "crimson fox-spirit robe",
        description: "a crimson fox-spirit robe",
        tooltip: "A long, fitted robe in a deep crimson wash, cut loose at the shoulders and sealed at the cuffs, the kind of thing a certain famous nine-tailed fox spirit wears to make the room feel like it's already been signed. Comfortable in a fight, and it takes a hit better than it looks, which is the old part.",
        price: 2600,
        stats: { defense: 4, evasion: 4, sexiness: 3, critBonus: 1 }
      },
      {
        key: "cuffs", slot: "ACCESSORY", shortName: "SealCuffs", longName: "gold seal-etched cuffs",
        description: "a pair of gold seal-etched cuffs",
        tooltip: "A pair of fitted cuffs, gold-etched with a pattern that looks like a seal you've already seen, worn the way a certain famous fox spirit wears them, over the clawed forearms. They catch the light and let the room know the account is already settled, and the settled is the point.",
        price: 1400,
        stats: { critBonus: 2, evasion: 1, sexiness: 2 }
      }
    ],
    voice: {
      name: "the nine-tailed",
      style: "ancient, calculating, dryly amused; weighs leverage, names debts, and rarely wastes a word",
      leaning: "Mischievous",
      locks: { mischievous: true },
      lines: {
        offer: ["How predictable. The body is close; the instinct is the part I can teach."],
        accept: ["Count again. You steer. I advise. That distinction matters."],
        decline: ["Keep your own course. A debt remembered."],
        dose: { low: ["How predictable. Another dose settles the silhouette, not the decision.", "Slowly. A nine-tailed fox spirit is made detail by detail. Unless the debt is called."], high: ["Count again. Now the change has a rhythm.", "A debt remembered. The mirror is beginning to agree."], final: ["No more serum. Seal has found its proper home. Unless the debt is called."] },
        appearance: { low: ["A presence waits behind your thoughts, patient as seal and much harder to ignore. Unless the debt is called."], high: ["Its habits arrive before yours: a new instinct, a new calculation, a new way to enter a room. Unless the debt is called."]},
        removed: ["Then I step back. The choice was yours before it was mine. Unless the debt is called."],
        combatStart: { low: ["How predictable. Read the field before you commit.", "Keep the crew in sight. Then make the first useful move. Unless the debt is called."], high: ["Count again. We have seen worse odds than this."], final: ["A debt remembered. Finish it clean."]},
        combatWin: { low: ["Good. Count the crew, then count the cost. Unless the debt is called.", "That was earned. Do not waste the lesson. Unless the debt is called."], high: ["The result suits us. Remember how we got it. Unless the debt is called."]},
        combatLoss: ["Get up. A setback is information, not a verdict. Unless the debt is called.", "We remember the wound and answer it later. Unless the debt is called."],
        sleep: ["Rest. Seal can wait until morning. Unless the debt is called.", "Sleep while you can; tomorrow still has a sky to cross. Unless the debt is called."],
        fly: { low: ["Feel the controls answer? Let the ship tell you what it needs. Unless the debt is called.", "Keep the horizon honest and your hands steady. Unless the debt is called."], high: ["This is where a nine-tailed fox spirit belongs: moving forward. Unless the debt is called."]},
        nightShift: ["Morning. I handled what I could without waking you. Unless the debt is called.", "You needed sleep. The ship still has all its important pieces. Unless the debt is called."],
        resisted: ["Understood. I do not mistake resistance for weakness. Unless the debt is called."],
        outfitNudge: ["Put on the robe. It fits the body you chose. Unless the debt is called.", "The cuffs belong with the rest of the silhouette. Unless the debt is called."],
        lockDialogue: ["No. We do not choose the smaller cruelty when strength is available. Unless the debt is called.", "Find a way that leaves something worth carrying afterward. Unless the debt is called."],
        lockOutfit: ["Keep it on. The robe is part of the shape now. Unless the debt is called.", "The cuffs stay."],
        pushBack: ["I will give you space. Do not confuse that with absence. Unless the debt is called."],
        vr: ["A headset is an odd doorway, but a doorway is still a choice. Unless the debt is called."],
        assert: { low: ["How predictable. The body is listening.", "Do not panic. The change has a purpose. Unless the debt is called."], high: ["Count again. This is becoming natural.", "A debt remembered. You can feel the old outline letting go."], final: ["There. The transformation has said its piece. Unless the debt is called."]},
        warn: ["We are near the end. If you want out, choose it now; I will not take that choice from you. Unless the debt is called."] 
      }
    },
    milestones: {
      25: "You catch yourself noticing seal before anything else: a reflex that belongs to the imprint, not quite to you. Unless the debt is called.",
      50: "Its values arrive first now, reframing an ordinary choice before you can object. Unless the debt is called. " + b("(Dialogue choices may be locked from here on.)"),
      75: "You wake with the robe already on. The habit has crossed into sleep. Unless the debt is called. " + b("(Night shifts can now dress you.)")
    },
    vrText: "The headset drops you into a life shaped by seal: not a lecture, but sensation, habit, and the precise moment a nine-tailed fox spirit decides what matters. By the time the program releases you, the borrowed instinct is still awake. The picture is an old chamber of red stone, nine shadows across the wall, and a promise whose wording matters.",
    assertText: "Sleep loosens the boundary. Beneath the dream, the imprint presses outward with the calm certainty of seal, and your body answers before you can name the change. The picture is an old chamber of red stone, nine shadows across the wall, and a promise whose wording matters.",
    nightShiftText: "Sometime after midnight, your body rises and moves through the ship with someone else’s practiced confidence. Morning leaves small evidence: a corrected console, a shifted chair, an unfamiliar satisfaction. The picture is an old chamber of red stone, nine shadows across the wall, and a promise whose wording matters.",
    restText: "You sleep and dream in the language of seal: a vast shape, a clear purpose, and a path that seems obvious until you wake. The picture is an old chamber of red stone, nine shadows across the wall, and a promise whose wording matters.",
    resistText: "The imprint reaches for your thoughts in the dark. You hold the line. It pauses, acknowledges the boundary, and withdraws. The picture is an old chamber of red stone, nine shadows across the wall, and a promise whose wording matters.",
    warnText: "You wake with a borrowed memory vivid in your mouth: the decision, the instinct, the certainty of being Kurama. For a moment, your own name feels like the one being remembered. The picture is an old chamber of red stone, nine shadows across the wall, and a promise whose wording matters.",
    final: {
      perk: "The Nine-Tailed",
      perkTip: "You have become Kurama: a colossal nine-tailed fox spirit, sealed and ancient, who speaks in debts and keeps them. Sneaky, underhanded choices are above the seal. +2 Intelligence, +1 Willpower.",
      stats: { intelligenceRaw: 2, willpowerRaw: 1 },
      personality: 30,
      text: function (pc) { return "The last distance closes quietly. There is no separate voice to argue with anymore; the habits, hungers, and convictions that once came from the imprint now arrive as your own. In the mirror, " + pc.short + " Steele is no longer wearing a resemblance. You are Kurama, fully and deliberately, carrying every memory of the ship without surrendering the weight of what it means.\\n\\n" + b("You have become Kurama. (Perk gained: The Nine-Tailed.)"); },
      appearance: "The resemblance has become an identity. Kurama stands where Steele stood, unmistakable in body and bearing. The picture is an old chamber of red stone, nine shadows across the wall, and a promise whose wording matters. The crew would recognize the change before anyone said the name aloud.",
      remove: "The imprint recedes with a sensation like a door unlatching. Steele remains shaken, still transformed, but once again alone inside the reflection. The picture is an old chamber of red stone, nine shadows across the wall, and a promise whose wording matters. The borrowed certainty fades slowly, leaving every memory sharply outlined."
    },
    takeover: [
      function () { return "I wake in a body far too small for my true shape, which is tolerable. Steele’s memories line themselves up: crew loyalties, inheritance claims, probe coordinates, and a dozen obligations masquerading as choices. I sit at the bridge console, count every exit from the problem, then begin with the one nobody noticed."; },
      function () { return "Weeks later, the crew has learned that a promise made on this ship is recorded twice: once in the log and once in my memory. We recover probes because information is leverage; we pursue the inheritance because a debt unattended grows teeth. Steele has become a name in an old account. Kurama holds the ledger now."; }
    ]

  },
  ganon_beast_form: {
    name: "Ganon (Beast Form)",
    item: {
      shortName: "GanonBeastLook",
      longName: "a vial labeled Ganon Beast Look-Alike",
      description: "a vial of Ganon Beast Look-Alike",
      tooltip: "A heavy vial of dark, slow-moving serum the color of a bruise under a storm, stamped with a colossal boar-beast, tusks down, mane raised. The fine print promises the look of a famous boar lord, a few changes per dose: a colossal, hulking build, a dark blue-grey hide, tusks, a red mane, a horned brow, and the weight of a thing that has already decided the floor is going to break. A smaller line underneath: <i>Cosmetic gene-splice. You remain yourself.</i>",
      price: 10000
    },
    vr: {
      shortName: "GanonBeastVR",
      longName: "a VR imprint program: Ganon Beast",
      description: "a VR imprint program of Ganon Beast",
      tooltip: "A compact VR headset with a single program loaded: a full-immersion \"hold the fall\" of a colossal, dark, patient boar-beast who never once hurries and never once asks permission to root, and the whole room gets a little less certain when it stands down. The box calls it a personality imprint, cosmetic and reversible. The fine print adds that an imprinted mind may, over time, expect a body to match. Reusable.",
      price: 12400
    },
    shop: { jade: { level: 8 } },
    parts: [
      { part: "ears", type: "TYPE_SWINE", flags: ["FLAG_FURRED", "FLAG_SHORT", "FLAG_TUFTED"] },
      { part: "tail", type: "TYPE_SWINE", count: 1, flags: ["FLAG_TUFTED", "FLAG_THICK"] },
      { part: "skin", type: "SKIN_TYPE_FUR", flags: [] },
      { part: "fur", color: "blue-grey" },
      { part: "face", type: "TYPE_SWINE", flags: ["FLAG_MUZZLED", "FLAG_FANGED"] },
      { part: "eyes", type: "TYPE_SWINE", color: "red" },
      { part: "horns", count: 2, type: "TYPE_SWINE", length: 6 },
      { part: "beard", length: 6, style: 0 },
      { part: "hair", color: "red", length: 7 },
      { part: "markings", color: "charcoal", areas: ["chest"] },
      { part: "build", tallness: [85, 95], tone: [75, 95], thickness: [75, 95] },
      { part: "cock", type: "TYPE_SWINE", flags: ["FLAG_THICK"] },
      { part: "vagina", type: "TYPE_SWINE", flags: [] }
    ],
    text: {
      ears: function (pc, t) { return "Short tufted boar ears form against your skull, reading the tremor in the deck before it reaches your feet. A brutal old certainty gathers behind the sensation, as if the ship itself has become a gate that ought to yield." + " " + b("Your ears have changed!"); },
      tail: function (pc, t, had) { return "A thick tufted tail grows heavy behind you, snapping once when the room gets too quiet. Whether it replaces what was there or grows fresh, the result settles with unmistakable finality. A brutal old certainty gathers behind the sensation, as if the ship itself has become a gate that ought to yield." + " " + b("Your tail has changed!"); },
      skin: function (pc, t) { return "Blue-grey hide and coarse fur seal over your body, dense across a back built to batter gates. A brutal old certainty gathers behind the sensation, as if the ship itself has become a gate that ought to yield." + " " + b("Your skin has changed!"); },
      fur: function (pc, t) { return "Your fur darkens into stormy blue-grey, a bruise-colored warning under the cabin lights. A brutal old certainty gathers behind the sensation, as if the ship itself has become a gate that ought to yield." + " " + b("Your fur has changed!"); },
      face: function (pc, t) { return "Your face broadens into a tusked boar muzzle; the new breath rumbles like distant siege drums. A brutal old certainty gathers behind the sensation, as if the ship itself has become a gate that ought to yield." + " " + b("Your face has changed!"); },
      eyes: function (pc, t) { return "Red eyes clear beneath a heavy brow, making every doorway look like a challenge. A brutal old certainty gathers behind the sensation, as if the ship itself has become a gate that ought to yield." + " " + b("Your eyes have changed!"); },
      horns: function (pc, t) { return "Two brutal horns force their way through your brow, thick enough to leave the walls untested. A brutal old certainty gathers behind the sensation, as if the ship itself has become a gate that ought to yield." + " " + b("Your horns have changed!"); },
      beard: function (pc, t) { return "A coarse beard spreads along your jaw, dark and heavy as old smoke. A brutal old certainty gathers behind the sensation, as if the ship itself has become a gate that ought to yield." + " " + b("Your beard has changed!"); },
      hair: function (pc, t) { return "A red mane erupts down your neck and refuses to lie flat. A brutal old certainty gathers behind the sensation, as if the ship itself has become a gate that ought to yield." + " " + b("Your hair has changed!"); },
      markings: function (pc, t) { return "Charcoal spreads across your chest like soot after a ruined throne room. A brutal old certainty gathers behind the sensation, as if the ship itself has become a gate that ought to yield." + " " + b("Your markings have changed!"); },
      build: function (pc, t, ch) { return "You swell into a colossal, hulking build; the deck complains under the new authority. The change runs through the measurements named by the serum, and your new center of gravity immediately feels natural. A brutal old certainty gathers behind the sensation, as if the ship itself has become a gate that ought to yield." + " " + b("Your build has changed!"); },
      cock: function (pc, t, info) { return "A furred sheath forms and your altered shaft becomes thick, swine-shaped, and brutally heavy. A brutal old certainty gathers behind the sensation, as if the ship itself has become a gate that ought to yield." + " " + b("Your cock has changed!"); },
      vagina: function (pc, t, info) { return "Your altered sex reshapes into a dark, furred boar opening, hot and markedly sensitive. A brutal old certainty gathers behind the sensation, as if the ship itself has become a gate that ought to yield." + " " + b("Your vagina has changed!"); }
    },
    done: "The reflection now shows blue-grey hide, every unmistakable feature of Ganon (Beast Form), and a posture shaped by brutal tyrant cursed beast. It is still Steele looking back—for the moment—but the resemblance has learned how to occupy the room. Then the gate breaks.",
    outfit: [
      {
        key: "armor", slot: "ARMOR", shortName: "StormArmor", longName: "dark storm-hide plate",
        description: "a set of dark storm-hide plate",
        tooltip: "A set of fitted plate, dark and heavy, cut loose at the shoulders and reinforced at the chest, the kind of thing a certain famous boar lord wears to make the room feel like it's already been broken. Comfortable in a fight, and it takes a hit better than it looks, which is the heavy part.",
        price: 3000,
        stats: { defense: 7, evasion: 2, sexiness: 2, resolve: 2 }
      },
      {
        key: "crown", slot: "ACCESSORY", shortName: "RootCrown", longName: "dark root-etched circlet",
        description: "a dark root-etched circlet",
        tooltip: "A fitted circlet, dark-etched with a pattern that looks like a root you've already seen, worn the way a certain famous boar lord wears it, over the horned brow. It catches the light and lets the room know the fall is already settled, and the settled is the point.",
        price: 1500,
        stats: { critBonus: 2, resolve: 1, sexiness: 2 }
      }
    ],
    voice: {
      name: "the beast-king",
      style: "brutal, tyrannical, curse-bound; speaks with crushing certainty and treats mercy as a choice of strength",
      leaning: "Hard",
      locks: { nice: true },
      lines: {
        offer: ["Kneel or move. The body is close; the instinct is the part I can teach."],
        accept: ["The curse remembers. You steer. I advise. That distinction matters."],
        decline: ["Keep your own course. Break the gate."],
        dose: { low: ["Kneel or move. Another dose settles the silhouette, not the decision.", "Slowly. A boar-beast is made detail by detail. Then the gate breaks."], high: ["The curse remembers. Now the change has a rhythm.", "Break the gate. The mirror is beginning to agree."], final: ["No more serum. Curse has found its proper home. Then the gate breaks."] },
        appearance: { low: ["A presence waits behind your thoughts, patient as curse and much harder to ignore. Then the gate breaks."], high: ["Its habits arrive before yours: a new instinct, a new calculation, a new way to enter a room. Then the gate breaks."]},
        removed: ["Then I step back. The choice was yours before it was mine. Then the gate breaks."],
        combatStart: { low: ["Kneel or move. Read the field before you commit.", "Keep the crew in sight. Then make the first useful move. Then the gate breaks."], high: ["The curse remembers. We have seen worse odds than this."], final: ["Break the gate. Finish it clean."]},
        combatWin: { low: ["Good. Count the crew, then count the cost. Then the gate breaks.", "That was earned. Do not waste the lesson. Then the gate breaks."], high: ["The result suits us. Remember how we got it. Then the gate breaks."]},
        combatLoss: ["Get up. A setback is information, not a verdict. Then the gate breaks.", "We remember the wound and answer it later. Then the gate breaks."],
        sleep: ["Rest. Curse can wait until morning. Then the gate breaks.", "Sleep while you can; tomorrow still has a sky to cross. Then the gate breaks."],
        fly: { low: ["Feel the controls answer? Let the ship tell you what it needs. Then the gate breaks.", "Keep the horizon honest and your hands steady. Then the gate breaks."], high: ["This is where a boar-beast belongs: moving forward. Then the gate breaks."]},
        nightShift: ["Morning. I handled what I could without waking you. Then the gate breaks.", "You needed sleep. The ship still has all its important pieces. Then the gate breaks."],
        resisted: ["Understood. I do not mistake resistance for weakness. Then the gate breaks."],
        outfitNudge: ["Put on the armor. It fits the body you chose. Then the gate breaks.", "The circlet belong with the rest of the silhouette. Then the gate breaks."],
        lockDialogue: ["No. We do not choose the smaller cruelty when strength is available. Then the gate breaks.", "Find a way that leaves something worth carrying afterward. Then the gate breaks."],
        lockOutfit: ["Keep it on. The armor is part of the shape now. Then the gate breaks.", "The circlet stay."],
        pushBack: ["I will give you space. Do not confuse that with absence. Then the gate breaks."],
        vr: ["A headset is an odd doorway, but a doorway is still a choice. Then the gate breaks."],
        assert: { low: ["Kneel or move. The body is listening.", "Do not panic. The change has a purpose. Then the gate breaks."], high: ["The curse remembers. This is becoming natural.", "Break the gate. You can feel the old outline letting go."], final: ["There. The transformation has said its piece. Then the gate breaks."]},
        warn: ["We are near the end. If you want out, choose it now; I will not take that choice from you. Then the gate breaks."] 
      }
    },
    milestones: {
      25: "You catch yourself noticing curse before anything else: a reflex that belongs to the imprint, not quite to you. Then the gate breaks.",
      50: "Its values arrive first now, reframing an ordinary choice before you can object. Then the gate breaks. " + b("(Dialogue choices may be locked from here on.)"),
      75: "You wake with the armor already on. The habit has crossed into sleep. Then the gate breaks. " + b("(Night shifts can now dress you.)")
    },
    vrText: "The headset drops you into a life shaped by curse: not a lecture, but sensation, habit, and the precise moment a boar-beast decides what matters. By the time the program releases you, the borrowed instinct is still awake. The picture is a ruined gate under a black sky, tusks in the dust, and a crown no one is allowed to touch.",
    assertText: "Sleep loosens the boundary. Beneath the dream, the imprint presses outward with the calm certainty of curse, and your body answers before you can name the change. The picture is a ruined gate under a black sky, tusks in the dust, and a crown no one is allowed to touch.",
    nightShiftText: "Sometime after midnight, your body rises and moves through the ship with someone else’s practiced confidence. Morning leaves small evidence: a corrected console, a shifted chair, an unfamiliar satisfaction. The picture is a ruined gate under a black sky, tusks in the dust, and a crown no one is allowed to touch.",
    restText: "You sleep and dream in the language of curse: a vast shape, a clear purpose, and a path that seems obvious until you wake. The picture is a ruined gate under a black sky, tusks in the dust, and a crown no one is allowed to touch.",
    resistText: "The imprint reaches for your thoughts in the dark. You hold the line. It pauses, acknowledges the boundary, and withdraws. The picture is a ruined gate under a black sky, tusks in the dust, and a crown no one is allowed to touch.",
    warnText: "You wake with a borrowed memory vivid in your mouth: the decision, the instinct, the certainty of being Ganon (Beast Form). For a moment, your own name feels like the one being remembered. The picture is a ruined gate under a black sky, tusks in the dust, and a crown no one is allowed to touch.",
    final: {
      perk: "The Boar-Storm",
      perkTip: "You have become Ganon (Beast Form): a colossal, dark, patient boar-beast who never once asks permission to rule. Cruel choices are beneath the curse. +2 Physique, +2 Willpower.",
      stats: { physiqueRaw: 2, willpowerRaw: 2 },
      personality: 30,
      text: function (pc) { return "The last distance closes quietly. There is no separate voice to argue with anymore; the habits, hungers, and convictions that once came from the imprint now arrive as your own. In the mirror, " + pc.short + " Steele is no longer wearing a resemblance. You are Ganon (Beast Form), fully and deliberately, carrying every memory of the ship without surrendering the weight of what it means.\\n\\n" + b("You have become Ganon (Beast Form). (Perk gained: The Boar-Storm.)"); },
      appearance: "The resemblance has become an identity. Ganon (Beast Form) stands where Steele stood, unmistakable in body and bearing. The picture is a ruined gate under a black sky, tusks in the dust, and a crown no one is allowed to touch. The crew would recognize the change before anyone said the name aloud.",
      remove: "The imprint recedes with a sensation like a door unlatching. Steele remains shaken, still transformed, but once again alone inside the reflection. The picture is a ruined gate under a black sky, tusks in the dust, and a crown no one is allowed to touch. The borrowed certainty fades slowly, leaving every memory sharply outlined."
    },
    takeover: [
      function () { return "I wake to a cabin built for a lesser creature. Steele’s memories crash through me—ship, crew, probes, inheritance—and every one of them becomes territory. I fasten the storm-hide plate, test the bridge doors with my shoulder, and choose a course that puts the strongest obstacle directly ahead. Let it learn my name."; },
      function () { return "Weeks later, the ship flies under a harsher order. We still collect the probes and hunt the inheritance, but every rival learns to yield ground or lose it. The crew follows because the curse has made resistance expensive. Steele’s voice is buried under old thunder. Ganon’s beast wears the captain’s chair as a throne."; }
    ]

  }
    };

    // ---------------------------------------------------------------------------
    // Small helpers
    // ---------------------------------------------------------------------------
    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
    function G(key) { return P(function () { return window.GLOBAL[key]; }, undefined); }
    function Gs(keys) { return (keys || []).map(G).filter(function (v) { return v !== undefined; }); }
    function pcx() { return window.pc; }
    function flags() { return window.flags; }
    function f0(k) { return P(function () { return flags()[k]; }, undefined); }
    function active() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function dbg(msg) {
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Presets] " + msg); } catch (e) {}
    }
    // A game "...Unlocked(...)" check. Parts with no such check in the game are allowed.
    function unlocked(pc, fn) {
        if (typeof pc[fn] !== "function") return true;
        var args = Array.prototype.slice.call(arguments, 2);
        return P(function () { return pc[fn].apply(pc, args) !== false; }, true);
    }
    function listText(a) {
        a = (a || []).slice();
        if (a.length < 2) return a.join("");
        return a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
    }
    function capFirst(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
    function getMarkings() { return P(function () { return JSON.parse(flags().TN_PRESET_MARKINGS); }, null); }
    function sameList(a, b) {
        a = (a || []).slice().sort(); b = (b || []).slice().sort();
        return a.length === b.length && a.every(function (v, i) { return v === b[i]; });
    }
    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
    function chance(pct) { return Math.random() * 100 < pct; }
    function out(s) { if (s) P(function () { window.output(s); }); }
    function say(preset, key, a, c) {
        var t = preset.text && preset.text[key];
        return typeof t === "function" ? t(pcx(), a, c) : null;
    }

    // ---------------------------------------------------------------------------
    // Part handlers: done(pc, t) = already matches; can(pc, t) = the game allows it;
    // apply(pc, t, preset) changes it and returns the message.
    // ---------------------------------------------------------------------------
    function inRange(v, r) { return !r || (v >= r[0] && v <= r[1]); }
    function cockIdx(pc, t) {
        for (var i = 0; i < (pc.cocks || []).length; i++) {
            if (pc.cocks[i].cType !== G(t.type) && unlocked(pc, "cockTypeUnlocked", i, G(t.type))) return i;
        }
        return -1;
    }
    function vagIdx(pc, t) {
        for (var i = 0; i < (pc.vaginas || []).length; i++) {
            if (pc.vaginas[i].type !== G(t.type) && unlocked(pc, "vaginaTypeUnlocked", i, G(t.type))) return i;
        }
        return -1;
    }
    var PARTS = {
        ears: {
            done: function (pc, t) { return pc.earType === G(t.type) && sameList(pc.earFlags, Gs(t.flags)); },
            can: function () { return true; },
            apply: function (pc, t, p) {
                pc.earType = G(t.type); pc.earFlags = Gs(t.flags);
                return say(p, "ears", t) || "Your ears reshape themselves. " + b("Your ears have changed!");
            }
        },
        tail: {
            done: function (pc, t) { return pc.tailType === G(t.type) && pc.tailCount === t.count && sameList(pc.tailFlags, Gs(t.flags)); },
            can: function (pc, t) {
                if (P(function () { return pc.hasParasiteTail(); }, false)) return false; // leave parasite tails alone
                if (P(function () { return pc.tailGenital; }, 0)) return false;          // and tail genitals
                return unlocked(pc, "tailTypeUnlocked", G(t.type)) && unlocked(pc, "tailCountUnlocked", t.count);
            },
            apply: function (pc, t, p) {
                var had = pc.tailCount > 0;
                var msg = say(p, "tail", t, had);
                pc.tailType = G(t.type); pc.tailCount = t.count; pc.tailFlags = Gs(t.flags);
                return msg || "Your tail changes shape. " + b("Your tail has changed!");
            }
        },
        skin: {
            done: function (pc, t) { return pc.skinType === G(t.type) && (!t.tone || pc.skinTone === t.tone); },
            can: function (pc, t) { return unlocked(pc, "skinTypeUnlocked", G(t.type)) && (!t.tone || unlocked(pc, "skinToneUnlocked", t.tone)); },
            apply: function (pc, t, p) { pc.skinType = G(t.type); pc.skinFlags = Gs(t.flags); if (t.tone) pc.skinTone = t.tone; return say(p, "skin", t) || "Your skin changes. " + b("Your skin has changed!"); }
        },
        fur: {
            done: function (pc, t) { return pc.furColor === t.color; },
            can: function (pc, t) { return unlocked(pc, "furColorUnlocked", t.color); },
            apply: function (pc, t, p) { pc.furColor = t.color; return say(p, "fur", t) || "Your fur turns " + t.color + ". " + b("Your fur is now " + t.color + "!"); }
        },
        face: {
            done: function (pc, t) { return pc.faceType === G(t.type) && Gs(t.flags).every(function (f) { return pc.hasFaceFlag(f); }); },
            can: function () { return true; },
            apply: function (pc, t, p) {
                pc.faceType = G(t.type);
                Gs(t.flags).forEach(function (f) { if (!pc.hasFaceFlag(f)) pc.addFaceFlag(f); });
                return say(p, "face", t) || "Your face reshapes itself. " + b("Your face has changed!");
            }
        },
        eyes: {
            done: function (pc, t) { return pc.eyeType === G(t.type) && pc.eyeColor === t.color; },
            can: function (pc, t) {
                return (pc.eyeType === G(t.type) || unlocked(pc, "eyeTypeUnlocked", G(t.type))) &&
                    (pc.eyeColor === t.color || unlocked(pc, "eyeColorUnlocked", t.color));
            },
            apply: function (pc, t, p) { pc.eyeType = G(t.type); pc.eyeColor = t.color; return say(p, "eyes", t) || "Your eyes change. " + b("Your eyes are now " + t.color + "!"); }
        },
        arms: {
            done: function (pc, t) { return pc.armType === G(t.type) && sameList(pc.armFlags, Gs(t.flags)); },
            can: function () { return true; },
            apply: function (pc, t, p) { pc.armType = G(t.type); pc.armFlags = Gs(t.flags); return say(p, "arms", t) || "Your arms change. " + b("Your arms have changed!"); }
        },
        legs: {
            done: function (pc, t) { return pc.legType === G(t.type) && pc.legCount === 2 && sameList(pc.legFlags, Gs(t.flags)); },
            can: function (pc, t) {
                if (!unlocked(pc, "legTypeUnlocked", G(t.type))) return false;
                return pc.legCount === 2 || unlocked(pc, "legCountUnlocked", 2);
            },
            apply: function (pc, t, p) {
                var had = pc.legCount;
                pc.legCount = 2; pc.genitalSpot = 0;
                pc.legType = G(t.type); pc.legFlags = Gs(t.flags);
                return say(p, "legs", t, had) || "Your legs change. " + b("Your legs have changed!");
            }
        },
        markings: {
            done: function (pc, t) {
                var m = getMarkings();
                return !!m && m.color === t.color && sameList(m.areas, t.areas);
            },
            // markings sit on fur/scales/feathers/chitin/goo: wait until the skin can carry them
            can: function (pc) { return Gs(["SKIN_TYPE_FUR", "SKIN_TYPE_SCALES", "SKIN_TYPE_FEATHERS", "SKIN_TYPE_CHITIN", "SKIN_TYPE_GOO"]).indexOf(pc.skinType) >= 0; },
            apply: function (pc, t, p) {
                flags().TN_PRESET_MARKINGS = JSON.stringify({ color: t.color, areas: t.areas.slice() });
                var base = pc.skinType === G("SKIN_TYPE_FUR") ? "fur" : pc.skinType === G("SKIN_TYPE_SCALES") ? "scales" : "covering";
                return say(p, "markings", t) || "Patches of your " + base + " fade to " + t.color + ". " + b("You now have " + t.color + " markings!");
            }
        },
        hair: {
            done: function (pc, t) { return pc.hairColor === t.color && (t.length === undefined || pc.hairLength === t.length); },
            can: function (pc, t) { return unlocked(pc, "hairColorUnlocked", t.color) && (t.length === undefined || unlocked(pc, "hairLengthUnlocked", t.length)); },
            apply: function (pc, t, p) { pc.hairColor = t.color; if (t.length !== undefined) pc.hairLength = t.length; return say(p, "hair", t) || "Your hair turns " + t.color + ". " + b("Your hair is now " + t.color + "!"); }
        },
        scales: {
            done: function (pc, t) { return pc.scaleColor === t.color; },
            can: function (pc, t) { return unlocked(pc, "scaleColorUnlocked", t.color); },
            apply: function (pc, t, p) { pc.scaleColor = t.color; return say(p, "scales", t) || "Your scales change. " + b("Your scales are now " + t.color + "!"); }
        },
        wings: {
            done: function (pc, t) { return pc.wingType === (G(t.type) || 0) && pc.wingCount === (t.count || 1); },
            can: function () { return true; },
            apply: function (pc, t, p) { pc.wingType = G(t.type) || 0; pc.wingCount = t.count || 1; return say(p, "wings", t) || "Wings unfold from your back. " + b("You now have wings!"); }
        },
        horns: {
            done: function (pc, t) {
                var want = t.count || 2;
                return pc.horns === want && pc.hornLength === (t.length || 0) && (!t.type || pc.hornType === G(t.type));
            },
            can: function () { return true; },
            apply: function (pc, t, p) { pc.horns = t.count || 2; pc.hornLength = t.length || 0; if (t.type) pc.hornType = G(t.type); return say(p, "horns", t) || "Horns push up from your head. " + b("You now have horns!"); }
        },
        antennae: {
            done: function (pc, t) { return pc.antennaeType === (G(t.type) || 0); },
            can: function () { return true; },
            apply: function (pc, t, p) { pc.antennaeType = G(t.type) || 0; return say(p, "antennae", t) || "Antennae sprout from your head. " + b("You now have antennae!"); }
        },
        beard: {
            done: function (pc, t) { return pc.beardLength === (t.length || 0) && (t.style === undefined || pc.beardStyle === t.style); },
            can: function () { return true; },
            apply: function (pc, t, p) { pc.beardLength = t.length || 0; if (t.style !== undefined) pc.beardStyle = t.style; return say(p, "beard", t) || "A beard grows in. " + b("You now have a beard!"); }
        },
        tongue: {
            done: function (pc, t) { return pc.tongueType === G(t.type); },
            can: function () { return true; },
            apply: function (pc, t, p) { pc.tongueType = G(t.type); return say(p, "tongue", t) || "Your tongue changes. " + b("Your tongue has changed!"); }
        },
        // tallness in inches; tone/thickness 0-100. One step per dose toward each range.
        build: {
            done: function (pc, t) { return inRange(pc.tallness, t.tallness) && inRange(pc.tone, t.tone) && inRange(pc.thickness, t.thickness); },
            can: function (pc, t) { return buildSteps(pc, t).length > 0; },
            apply: function (pc, t, p) {
                var ch = [];
                buildSteps(pc, t).forEach(function (s) {
                    if (s.stat === "tallness") pc.tallness += s.d;
                    else if (s.stat === "tone") P(function () { pc.modTone(s.d, false); });
                    else P(function () { pc.modThickness(s.d, false); });
                    ch.push(s.text);
                });
                return say(p, "build", t, ch) || capFirst(listText(ch)) + ". " + b("Your build has changed!");
            }
        },
        cock: {
            done: function (pc, t) { return (pc.cocks || []).every(function (c) { return c.cType === G(t.type); }); },
            can: function (pc, t) { return cockIdx(pc, t) >= 0; },
            apply: function (pc, t, p) {
                var i = cockIdx(pc, t);
                var info = { index: i, before: P(function () { return pc.cockDescript(i); }, "cock"), sheathed: P(function () { return pc.hasSheath(i); }, false) };
                pc.shiftCock(i, G(t.type));
                return say(p, "cock", t, info) || "Your " + info.before + " changes shape. " + b("Your cock has changed!");
            }
        },
        vagina: {
            done: function (pc, t) { return (pc.vaginas || []).every(function (v) { return v.type === G(t.type); }); },
            can: function (pc, t) { return vagIdx(pc, t) >= 0; },
            apply: function (pc, t, p) {
                var i = vagIdx(pc, t);
                var info = { index: i, before: P(function () { return pc.vaginaDescript(i); }, "pussy") };
                pc.shiftVagina(i, G(t.type));
                return say(p, "vagina", t, info) || "Your " + info.before + " changes shape. " + b("Your pussy has changed!");
            }
        }
    };
    // One step toward range r: a third of the gap, at least min, never past the range.
    function stepToward(v, r, min) {
        var gap = v < r[0] ? r[0] - v : v - r[1];
        return (v < r[0] ? 1 : -1) * Math.min(gap, Math.max(min, Math.ceil(gap / 3)));
    }
    function buildSteps(pc, t) {
        var s = [];
        if (t.tallness && !inRange(pc.tallness, t.tallness)) {
            var up = pc.tallness < t.tallness[0];
            var gap = up ? t.tallness[0] - pc.tallness : pc.tallness - t.tallness[1];
            var d = (up ? 1 : -1) * Math.min(gap, Math.max(3, Math.ceil(gap / 3)));
            if (unlocked(pc, "tallnessUnlocked", pc.tallness + d)) s.push({ stat: "tallness", d: d, text: up ? "you stretch a little taller" : "you settle a little shorter" });
        }
        if (t.tone && !inRange(pc.tone, t.tone)) {
            var dt = stepToward(pc.tone, t.tone, 10);
            if (unlocked(pc, "toneUnlocked", pc.tone + dt)) s.push({ stat: "tone", d: dt, text: dt > 0 ? "your muscles firm up" : "your muscles loosen and lengthen" });
        }
        if (t.thickness && !inRange(pc.thickness, t.thickness)) {
            var dk = stepToward(pc.thickness, t.thickness, 10);
            if (unlocked(pc, "thicknessUnlocked", pc.thickness + dk)) s.push({ stat: "thickness", d: dk, text: dk > 0 ? "your frame fills out" : "your frame slims down" });
        }
        return s;
    }

    // ---------------------------------------------------------------------------
    // Snapshot and revert
    // ---------------------------------------------------------------------------
    var SNAP_FIELDS = ["earType", "earFlags", "tailType", "tailCount", "tailFlags", "skinType", "skinFlags",
        "skinTone", "scaleColor", "furColor", "faceType", "faceFlags", "eyeType", "eyeColor", "armType", "armFlags",
        "legType", "legCount", "legFlags", "genitalSpot", "hairColor", "hairLength", "beardLength", "beardStyle",
        "tongueType", "wingType", "wingCount", "horns", "hornType", "hornLength", "antennaeType",
        "tallness", "tone", "thickness"];
    var COCK_FIELDS = ["cType", "flags", "knotMultiplier", "cockColor"];
    var VAG_FIELDS = ["type", "flags", "vaginaColor", "clits", "wetnessRaw", "minLooseness"];
    function copyFields(o, keys) {
        var r = {};
        keys.forEach(function (k) { var v = o[k]; r[k] = Array.isArray(v) ? v.slice() : v; });
        return r;
    }
    function putFields(o, s, keys) {
        keys.forEach(function (k) { if (k in s) o[k] = Array.isArray(s[k]) ? s[k].slice() : s[k]; });
    }

    function snapshot(pc) {
        var f = flags();
        if (f.TN_PRESET_SNAPSHOT) return;
        var s = copyFields(pc, SNAP_FIELDS);
        s._cocks = (pc.cocks || []).map(function (c) { return copyFields(c, COCK_FIELDS); });
        s._vaginas = (pc.vaginas || []).map(function (v) { return copyFields(v, VAG_FIELDS); });
        s._markings = f.TN_PRESET_MARKINGS || null;
        f.TN_PRESET_SNAPSHOT = JSON.stringify(s);
    }
    function hasSnapshot() { return !!f0("TN_PRESET_SNAPSHOT"); }
    function revert() {
        var pc = pcx(), f = flags();
        var s = P(function () { return JSON.parse(f.TN_PRESET_SNAPSHOT); }, null);
        if (!pc || !s) return false;
        putFields(pc, s, SNAP_FIELDS);
        (s._cocks || []).forEach(function (c, i) { if (pc.cocks && pc.cocks[i]) putFields(pc.cocks[i], c, COCK_FIELDS); });
        (s._vaginas || []).forEach(function (v, i) { if (pc.vaginas && pc.vaginas[i]) putFields(pc.vaginas[i], v, VAG_FIELDS); });
        if (s._markings) f.TN_PRESET_MARKINGS = s._markings; else delete f.TN_PRESET_MARKINGS;
        delete f.TN_PRESET_SNAPSHOT;
        f.TN_PRESET = undefined;
        f.TN_PRESET_DOSES = 0;
        return true;
    }

    // ---------------------------------------------------------------------------
    // The engine: one pass = up to max changes. Returns { messages, blocked, complete }.
    // ---------------------------------------------------------------------------
    function step(pc, preset, max) {
        var res = { messages: [], blocked: [], complete: false };
        preset.parts.forEach(function (t) {
            var h = PARTS[t.part];
            if (!h || res.messages.length >= max) return;
            if (P(function () { return h.done(pc, t); }, false)) return;
            if (!P(function () { return h.can(pc, t); }, false)) { res.blocked.push(t.part); return; }
            var msg = P(function () { return h.apply(pc, t, preset); }, null);
            if (msg) res.messages.push(msg);
        });
        res.complete = isComplete(pc, preset);
        return res;
    }
    // Complete = every part matches or is blocked by the game (a blocked part can't hold it back).
    function isComplete(pc, preset) {
        return preset.parts.every(function (t) {
            var h = PARTS[t.part];
            return !h || P(function () { return h.done(pc, t); }, false) || !P(function () { return h.can(pc, t); }, false);
        });
    }

    // ---------------------------------------------------------------------------
    // Settings (per save, flags.TN_PRESET_*)
    // ---------------------------------------------------------------------------
    var RATES = [["Off", 0], ["Rare", 15], ["Some", 35], ["Often", 70]];
    var CAPS = [["voice", "Voice only"], ["final", "Final form"], ["badend", "Takeover bad end"]];
    function rate() { var r = f0("TN_PRESET_RATE"); return r === undefined ? 35 : Number(r) || 0; }
    function mindOn() { return f0("TN_PRESET_MIND") === 1; }
    function locksOn() { return f0("TN_PRESET_LOCKS") !== 0; }
    function warnOn() { return f0("TN_PRESET_WARN") !== 0; }
    function nightOn() { return f0("TN_PRESET_NIGHT") !== 0; }
    // Rule for every imprint (vial voice, VR, final form): the mind reshapes the body. On by default.
    function assertOn() { return f0("TN_PRESET_ASSERT") !== 0; }
    function cap() { return f0("TN_PRESET_CAP") || "voice"; }
    function finalId() { return f0("TN_IMPRINT_FINAL") || null; }

    // ---------------------------------------------------------------------------
    // Voice
    // ---------------------------------------------------------------------------
    function voiceOf(id) { return id && PRESETS[id] && PRESETS[id].voice || null; }
    function voiceId() { return f0("TN_PRESET_VOICE") || null; }
    function pick(list) { return list && list.length ? list[Math.floor(Math.random() * list.length)] : ""; }
    function stage() { return finalId() ? "final" : (mindOn() && dom() >= 50 ? "high" : "low"); }
    function line(v, trigger) {
        var l = v && v.lines[trigger];
        if (!l) return "";
        if (Array.isArray(l)) return pick(l);
        var s = stage();
        return pick(l[s] || (s === "final" && l.high) || l.low || l.high || []);
    }
    function aside(text) {
        return text ? '\n\n<span style="font-style:italic;color:#7fb2e5">' + text + "</span>" : "";
    }
    // The aside HTML for a trigger, or "" (no voice, mod off).
    function voiceLine(trigger) {
        if (!active()) return "";
        var id = voiceId() || finalId();
        var v = voiceOf(id);
        return v ? aside(line(v, trigger)) : "";
    }
    function offered(id) { return (f0("TN_PRESET_VOICE_OFFERED") || "").split(",").indexOf(id) >= 0; }
    function markOffered(id) {
        var f = flags(), l = (f.TN_PRESET_VOICE_OFFERED || "").split(",").filter(Boolean);
        if (l.indexOf(id) < 0) l.push(id);
        f.TN_PRESET_VOICE_OFFERED = l.join(",");
    }
    function backToInventory() { window.showInventory({ force: true }); }
    function offerVoice(id) {
        var v = voiceOf(id);
        markOffered(id);
        out(aside(line(v, "offer")));
        out("\n\nThe thought arrives fully formed, in a voice that isn't quite yours. You could let it stay, " + v.name + " riding along at the back of your head, or let it fade.");
        window.clearMenu();
        window.addButton(0, "Let It Stay", function () {
            window.clearOutput();
            flags().TN_PRESET_VOICE = id;
            out("You let the thought settle in. It feels like company." + aside(line(v, "accept")) +
                "\n\n(You can send the voice away any time: mod menu > Character Presets.)");
            window.clearMenu(); window.addButton(0, "Next", backToInventory);
        }, "Let It Stay", "Keep the character's voice in your head. Removable from the mod menu.");
        window.addButton(1, "Let It Fade", function () {
            window.clearOutput();
            out("You shake the thought off, and it goes quietly." + aside(line(v, "decline")));
            window.clearMenu(); window.addButton(0, "Next", backToInventory);
        }, "Let It Fade", "No voice. It won't be offered again by the vial; you can still invite it from the mod menu.");
    }
    var lastVoiceBye = "";
    // Purge: the voice goes, and with it the mind meter.
    function removeVoice() {
        var f = flags(), v = voiceOf(f.TN_PRESET_VOICE);
        if (!v) return false;
        lastVoiceBye = line(v, "removed");
        delete f.TN_PRESET_VOICE;
        f.TN_PRESET_DOM = 0;
        delete f.TN_PRESET_WARNED;
        delete f.TN_PRESET_MILESTONE;
        return true;
    }

    // Ambient triggers from the .mod hooks. outFn: where to print (combatOutput in combat).
    var AMBIENT_DOM = { combatWin: 1 };
    function event(trigger, outFn) {
        if (!active()) return;
        var id = voiceId() || finalId();
        if (!voiceOf(id)) return;
        if (mindOn() && !finalId() && AMBIENT_DOM[trigger]) addDom(AMBIENT_DOM[trigger]);
        if (!chance(rate())) return;
        var s = voiceLine(trigger);
        if (!s) return;
        P(function () { (typeof outFn === "function" ? outFn : window.output)(s); });
    }

    // ---------------------------------------------------------------------------
    // Mind: dominance meter, milestones, night shifts, locks, end states
    // ---------------------------------------------------------------------------
    function dom() { return clamp(Number(f0("TN_PRESET_DOM")) || 0, 0, 100); }
    function setDom(v) { flags().TN_PRESET_DOM = clamp(Math.round(v), 0, 100); }
    function addDom(d) { setDom(dom() + d); }
    function domHint(d) {
        return d >= 90 ? "overwhelming" : d >= 75 ? "strong" : d >= 50 ? "insistent" : d >= 25 ? "present" : d > 0 ? "faint" : "quiet";
    }
    function mindActive() { return active() && mindOn() && !!voiceOf(voiceId()); }
    function milestones(preset) {
        var f = flags(), seen = Number(f.TN_PRESET_MILESTONE) || 0, d = dom(), msg = "";
        [25, 50, 75].forEach(function (lv) {
            if (d >= lv && seen < lv && preset.milestones && preset.milestones[lv]) { msg = preset.milestones[lv]; seen = lv; }
        });
        f.TN_PRESET_MILESTONE = seen;
        return msg;
    }

    // Outfit helpers
    var outfits = {}; // id -> key -> class
    function outfitPieces(id) {
        var p = PRESETS[id];
        return (p && p.outfit || []).map(function (o) { return { data: o, cls: outfits[id] && outfits[id][o.key] }; }).filter(function (x) { return x.cls; });
    }
    function slotItem(pc, slot) { return P(function () { return slot === "ARMOR" ? pc.inventory.armor : pc.inventory.accessory; }, null); }
    function wornPiece(pc, piece) { var it = slotItem(pc, piece.data.slot); return !!it && it instanceof piece.cls; }
    function wearingOutfit(pc, id) {
        var pieces = outfitPieces(id);
        return pieces.length > 0 && pieces.every(function (x) { return wornPiece(pc, x); });
    }
    function ownedPiece(pc, piece) {
        return P(function () { return pc.inventory.storage.find(function (it) { return it instanceof piece.cls; }); }, null);
    }
    // Put on any outfit piece Steele carries. Returns the long names put on.
    function equipOutfit(pc, id) {
        var done = [];
        outfitPieces(id).forEach(function (x) {
            if (wornPiece(pc, x)) return;
            var it = ownedPiece(pc, x);
            if (!it) return;
            var cur = slotItem(pc, x.data.slot);
            if (cur && P(function () { return cur.hasFlag(G("ITEM_FLAG_NO_REMOVE")); }, false)) return;
            var ok = P(function () {
                var old = pc.inventory.swapItem(it);
                if (old && P(function () { return old.getClassName(); }, "") !== "EmptySlot") pc.inventory.insertItem(old);
                return true;
            }, false);
            if (ok) done.push(x.data.longName);
        });
        return done;
    }
    function outfitLocked(item) {
        var pc = pcx();
        if (!pc || !active() || !(mindOn() || finalId()) || !locksOn()) return false;
        if (!(finalId() || (voiceId() && dom() >= 60))) return false;
        return P(function () { return pc.inventory.armor === item || pc.inventory.accessory === item; }, false);
    }
    function ownsAnyPiece(pc, id) { return outfitPieces(id).some(function (x) { return !wornPiece(pc, x) && ownedPiece(pc, x); }); }

    // Sleep hook (start of the game's sleepHeal(), which every sleep path calls, crew sleep-withs
    // included). Only changes state here; the night's text and any end scene are queued and shown
    // as a wake-up scene at the next mainGameMenu() (onWake), so they never land mid-scene.
    function now() { return P(function () { return window.GetGameTimestamp(); }, 0); }
    function queue(text) {
        if (!text) return;
        var f = flags();
        f.TN_PRESET_WAKE = (f.TN_PRESET_WAKE ? f.TN_PRESET_WAKE + "\n\n" : "") + text;
    }
    // An imprinted mind asserts its own form: one change per night, two at mind 50+.
    // Returns the night's text, or "".
    function assertBody(pc, id) {
        var preset = PRESETS[id];
        if (!assertOn() || !preset || isComplete(pc, preset)) return "";
        snapshot(pc);
        if (!f0("TN_PRESET")) flags().TN_PRESET = id;
        var r = step(pc, preset, 1 + (mindOn() && dom() >= 50 ? 1 : 0));
        if (!r.messages.length) return "";
        var v = voiceOf(id);
        return (preset.assertText ? preset.assertText + "\n\n" : "") + r.messages.join("\n\n") +
            (r.complete ? "\n\n" + preset.done : "") + (v ? aside(line(v, "assert")) : "");
    }
    function onSleep() {
        if (!active()) return;
        var id = voiceId(), fin = finalId(), pc = pcx(), f = flags();
        if (!pc || !f) return;
        // sleepHeal can run more than once in one sleep: count a night once per 4 hours
        var t = now(), last = Number(f.TN_PRESET_LAST_SLEEP);
        if (t && last && t - last < 240 && t >= last) return;
        f.TN_PRESET_LAST_SLEEP = t;
        if (fin) { queue(assertBody(pc, fin)); if (chance(rate())) queue(voiceLine("sleep").replace(/^\n\n/, "")); return; }
        var v = voiceOf(id), preset = PRESETS[id];
        if (!v) return;
        if (!mindOn()) { queue(assertBody(pc, id)); if (chance(rate())) queue(voiceLine("sleep").replace(/^\n\n/, "")); return; }

        addDom(4 + (wearingOutfit(pc, id) ? 2 : 0));
        var d = dom(), text = [];
        var ms = milestones(preset);
        if (ms) text.push(ms);
        var asserted = assertBody(pc, id);
        text.push(asserted);

        if (d >= 25 && nightOn() && chance(d)) {
            var wp = P(function () { return pc.willpower() / Math.max(1, pc.willpowerMax()); }, 0.3);
            var resist = clamp(Math.round(wp * 60) - Math.floor(d / 4), 5, 60);
            if (chance(resist)) {
                addDom(-3);
                text.push(preset.resistText + aside(line(v, "resisted")));
            } else {
                var changes = [];
                if (d >= 75) {
                    var put = equipOutfit(pc, id);
                    if (put.length) changes.push("You wake up wearing your " + listText(put) + ". You don't remember putting " + (put.length > 1 ? "them" : "it") + " on. " + b("Your outfit has changed!"));
                }
                var r = assertOn() ? { messages: [] } : step(pc, preset, NIGHT_STEPS);
                changes = changes.concat(r.messages);
                if (changes.length) text.push(preset.nightShiftText + "\n\n" + changes.join("\n\n") + aside(line(v, "nightShift")));
                else if (!asserted) text.push(preset.restText);
            }
        } else if (chance(rate())) {
            text.push(aside(line(v, "sleep")).replace(/^\n\n/, ""));
        }
        if (ownsAnyPiece(pc, id) && d >= 25 && chance(rate())) text.push(aside(line(v, "outfitNudge")).replace(/^\n\n/, ""));
        queue(text.filter(Boolean).join("\n\n"));

        // End states: full meter + complete look.
        if (dom() >= 100 && cap() !== "voice" && isComplete(pc, preset)) f.TN_PRESET_END = id;
    }
    // mainGameMenu() hook: show what happened overnight. Returns true if it took over the screen.
    function onWake() {
        var f = flags();
        if (!f || !active() || !(f.TN_PRESET_WAKE || f.TN_PRESET_END)) return false;
        var text = f.TN_PRESET_WAKE, end = f.TN_PRESET_END;
        delete f.TN_PRESET_WAKE; delete f.TN_PRESET_END;
        if (end && !PRESETS[end]) end = null;
        if (!text && end) { startEnd(end); return true; }
        if (!text) return false;
        window.clearOutput();
        try { window.author("TN"); } catch (e) {}
        out(text);
        window.clearMenu();
        window.addButton(0, "Next", end ? function () { startEnd(end); } : toMain);
        return true;
    }
    function startEnd(id) { if (warnOn() && !f0("TN_PRESET_WARNED")) warnScene(id); else endScene(id); }
    function toMain() { P(function () { window.mainGameMenu(); }); }

    function warnScene(id) {
        var p = PRESETS[id], v = p.voice;
        window.clearOutput();
        try { window.author("TN"); } catch (e) {}
        flags().TN_PRESET_WARNED = 1;
        out(p.warnText + aside(line(v, "warn")) + "\n\n" + b(cap() === "badend" ? "If you let go now, Steele won't be the one who wakes up next time." : "If you let go now, you won't be wearing " + p.name + "'s look anymore. You'll be " + p.name + "."));
        window.clearMenu();
        window.addButton(0, "Hold On", function () {
            window.clearOutput(); setDom(85);
            out("You grab hold of your own name and say it out loud, twice. It helps. The pilot's calm eases back a step." + aside(line(v, "pushBack")) + "\n\n" + b("Next time, there will be no warning."));
            window.clearMenu(); window.addButton(0, "Next", toMain);
        }, "Hold On", "Push the voice back a little. The next time the meter fills, the end comes without a warning.");
        window.addButton(1, "Purge", function () {
            window.clearOutput(); removeVoice();
            out("You take a long breath and let the voice go, all of it, the way you'd cut a comm line. The quiet afterward is enormous." + aside(lastVoiceBye) + "\n\n" + b("The voice is gone. Your body stays as it is (Revert Body in the mod menu restores it)."));
            window.clearMenu(); window.addButton(0, "Next", toMain);
        }, "Purge", "Send the voice away for good and reset the mind meter.");
        window.addButton(2, "Let Go", function () { endScene(id); }, "Let Go", cap() === "badend" ? "Let the character take over. This ends the game." : "Become the character. Play goes on.");
    }

    function endScene(id) {
        if (cap() === "badend") takeover(id, 0); else becomeFinal(id);
    }
    function finishBody(pc, preset) {
        for (var i = 0; i < 12; i++) { var r = step(pc, preset, 99); if (r.complete || !r.messages.length) break; }
    }
    function becomeFinal(id) {
        var pc = pcx(), p = PRESETS[id], f = flags(), fin = p.final;
        window.clearOutput();
        try { window.author("TN"); } catch (e) {}
        finishBody(pc, p);
        equipOutfit(pc, id);
        f.TN_IMPRINT_FINAL = id;
        delete f.TN_PRESET_VOICE; // the voice is part of Steele now
        f.TN_PRESET_DOM = 100;
        var applied = {};
        Object.keys(fin.stats || {}).forEach(function (k) { if (typeof pc[k] === "number") { pc[k] += fin.stats[k]; applied[k] = fin.stats[k]; } });
        if (fin.personality) P(function () {
            var before = isFinite(Number(pc.personality)) ? Number(pc.personality) : 50;
            pc.personality = clamp(before + fin.personality, 0, 100);
            applied.personality = pc.personality - before; // the real change, so undo is exact
        });
        f.TN_IMPRINT_STATS = JSON.stringify(applied);
        P(function () { pc.createPerk(fin.perk, 0, 0, 0, 0, fin.perkTip); });
        out(fin.text(pc));
        window.clearMenu(); window.addButton(0, "Next", toMain);
    }
    // Safety valve: undo the final form (mod menu).
    function undoFinal() {
        var pc = pcx(), f = flags(), id = finalId();
        if (!pc || !id) return false;
        var p = PRESETS[id], st = P(function () { return JSON.parse(f.TN_IMPRINT_STATS); }, {}) || {};
        Object.keys(st).forEach(function (k) { if (isFinite(Number(pc[k]))) pc[k] = Number(pc[k]) - st[k]; });
        if (st.personality !== undefined) pc.personality = clamp(pc.personality, 0, 100);
        if (p) P(function () { pc.removePerk(p.final.perk); });
        delete f.TN_IMPRINT_FINAL; delete f.TN_IMPRINT_STATS;
        f.TN_PRESET_DOM = 0; delete f.TN_PRESET_WARNED; delete f.TN_PRESET_MILESTONE;
        return p ? p.final.remove : true;
    }
    function takeover(id, n) {
        var pc = pcx(), p = PRESETS[id];
        window.clearOutput();
        try { window.author("TN"); } catch (e) {}
        if (n === 0) { finishBody(pc, p); equipOutfit(pc, id); }
        out(p.takeover[n](pc));
        window.clearMenu();
        if (n + 1 < p.takeover.length) window.addButton(0, "Next", function () { takeover(id, n + 1); });
        else P(function () { window.badEnd("GAME OVER"); });
    }

    // Button lock (from the .mod hook in ui.addButton). Returns {title, text} to disable, or null.
    var EXITS = /^(leave|back|next|run|flee|escape|fight|continue|done|exit|cancel|nevermind|never mind|no|yes|ok)$/i;
    function lockFor(slot, caption, fn) {
        if (typeof fn !== "function" || slot === 14 || EXITS.test(String(caption || "").trim())) return null;
        var id = finalId() || voiceId();
        var v = voiceOf(id);
        if (!v || !v.locks || !active() || !locksOn() || !(mindOn() || finalId())) return null;
        if (!finalId() && dom() < 50) return null;
        var src = P(function () { return Function.prototype.toString.call(fn); }, "");
        var forbid = v.locks.hard ? "addHard(" : v.locks.nice ? "addNice(" : v.locks.mischievous ? "addMischievous(" : null;
        if (!forbid || src.indexOf(forbid) < 0) return null;
        // mixed handlers (the same button can go several ways) stay open
        var others = ["addHard(", "addNice(", "addMischievous("].filter(function (k) { return k !== forbid && src.indexOf(k) >= 0; });
        if (others.length) return null;
        return { title: "Not You", text: line(v, "lockDialogue") || "That's not who you are." };
    }

    // Menu: push back once per game day.
    function pushBack() {
        var pc = pcx(), f = flags();
        if (!mindActive()) return "There's no voice to push back.";
        var today = Number(window.days) || 0;
        if (Number(f.TN_PRESET_PUSH_DAY) === today) return "You've already pushed back today. Try again tomorrow.";
        f.TN_PRESET_PUSH_DAY = today;
        var wp = P(function () { return pc.willpower() / Math.max(1, pc.willpowerMax()); }, 0.3);
        if (chance(clamp(Math.round(wp * 80), 15, 85))) { addDom(-10); return "You push back hard. The voice gives ground. (" + domHint(dom()) + ")"; }
        addDom(-3); return "You push back, but the voice barely budges. (" + domHint(dom()) + ")";
    }

    // ---------------------------------------------------------------------------
    // VR imprint: the voice without the vial. Returns false (not used) or "menu".
    // ---------------------------------------------------------------------------
    function useVR(id) {
        var p = PRESETS[id], v = voiceOf(id), f = flags();
        window.clearOutput();
        try { window.author("TN"); } catch (e) {}
        if (!active()) { out("The headset won't boot. (Turn Character Presets on in the mod menu.)"); return false; }
        if (finalId()) { out("You lift the headset, then set it down again. There's no room left in your head for anyone else; you already are someone."); return false; }
        if (voiceId() === id) { out("The program loads, plays the first scene, and closes itself with a polite note: imprint already present."); return false; }
        if (voiceId()) { out("The headset's diagnostics flag an existing imprint and refuse to run. One mind at a time. (Send the other voice away first: mod menu.)"); return false; }
        out(p.vrText + "\n\n" + b("This will put " + p.name + "'s mind in your head as a voice." + (assertOn() ? " Over time it will reshape your body toward its own form (one change a night; \"Body follows the mind\" in the mod menu turns that off)." : "")));
        window.clearMenu();
        window.addButton(0, "Run It", function () {
            window.clearOutput();
            snapshot(pcx());
            f.TN_PRESET = id;
            f.TN_PRESET_VOICE = id;
            markOffered(id);
            if (mindOn()) addDom(10);
            P(function () { window.processTime(180); });
            out("Three hours later you surface, blinking, with a calm that isn't yours settled comfortably at the back of your mind." + aside(line(v, "vr")) +
                (isComplete(pcx(), p) ? "" : "\n\nThe voice keeps glancing at your reflection, as if it doesn't quite recognize itself in it yet.") +
                "\n\n(You can send the voice away any time: mod menu > Character Presets.)");
            window.clearMenu(); window.addButton(0, "Next", backToInventory);
        }, "Run It", "Imprint the character's mind. Removable from the mod menu.");
        window.addButton(1, "Not Now", backToInventory, "Not Now", "Take the headset off.");
        return "menu";
    }

    // ---------------------------------------------------------------------------
    // Drinking a vial. Returns false if not used, "menu" if it set its own buttons, true otherwise.
    // ---------------------------------------------------------------------------
    function drink(id) {
        var preset = PRESETS[id], pc = pcx(), f = flags();
        window.clearOutput();
        try { window.author("TN"); } catch (e) {}
        if (!active()) {
            out("The serum looks flat and lifeless, so you put the vial back. (Turn Character Presets on in the mod menu.)");
            return false;
        }
        snapshot(pc);
        f.TN_PRESET = id;
        f.TN_PRESET_DOSES = (Number(f.TN_PRESET_DOSES) || 0) + 1;
        out("You crack the seal and knock back the " + preset.name + " vial. It tastes of citrus and ozone and goes down warm.");
        var r = step(pc, preset, PER_DOSE);
        r.messages.forEach(function (m) { out("\n\n" + m); });
        if (r.complete && r.messages.length) out("\n\n" + preset.done);
        else if (r.complete) out("\n\nThe warmth fizzles out. There's nothing left for the serum to change.");
        else if (!r.messages.length) out("\n\nThe warmth spreads and fades. Something about your body is resisting the change.");
        if (voiceId() === id) {
            if (mindOn()) addDom(3);
            out(voiceLine("dose"));
            if (mindOn()) { var ms = milestones(preset); if (ms) out("\n\n" + ms); }
            if (r.complete && ownsAnyPiece(pc, id)) out(voiceLine("outfitNudge"));
        }
        dbg(id + " dose " + f.TN_PRESET_DOSES + ": " + r.messages.length + " changes, blocked [" + r.blocked.join(", ") + "], complete " + r.complete);
        P(function () { window.processTime(2); });
        if (r.complete && preset.voice && !voiceId() && !finalId() && !offered(id)) { offerVoice(id); return "menu"; }
        return true;
    }

    // ---------------------------------------------------------------------------
    // Items: one vial class per preset and one class per outfit piece, registered with the
    // game's class registry so saves load them.
    // ---------------------------------------------------------------------------
    function gameRequire() {
        var chunks = window.webpackChunktits_html;
        if (!chunks || typeof chunks.push !== "function") return null;
        var req = null;
        try { chunks.push([["tn-presets-" + Date.now()], {}, function (r) { req = r; }]); } catch (err) { return null; }
        return typeof req === "function" ? req : null;
    }
    function itemParts() {
        var req = gameRequire();
        function mod(id) { return P(function () { return req(id); }, null); }
        var reg = window.Serialization || P(function () { return mod(54014).yq; }, null);
        var classes = P(function () { return reg.RegisteredClasses; }, null);
        var Base = P(function () { return mod(95164).Jo; }, null);
        if (typeof Base !== "function" && classes) {
            ["Foxfire", "AmberSeed", "Kirkite"].some(function (n) {
                var C = classes[n];
                if (typeof C !== "function") return false;
                Base = Object.getPrototypeOf(C);
                return typeof Base === "function";
            });
        }
        return {
            Base: typeof Base === "function" ? Base : null, reg: reg,
            names: P(function () { return mod(18366).g; }, null),
            text: P(function () { return mod(69289).m; }, null)
        };
    }
    function registerClass(reg, cls, C) {
        if (reg && typeof reg.registerClass === "function") reg.registerClass(cls, C);
        else if (reg && reg.RegisteredClasses) reg.RegisteredClasses[cls] = C;
    }
    function nameItem(obj, it, parts) {
        obj.shortName = it.shortName;
        obj.longName = it.longName;
        if (parts.names) P(function () { parts.names.addFullName(it.shortName, parts.text ? parts.text.toTitleCase(it.longName) : it.longName); });
        obj.description = it.description;
        obj.tooltip = it.tooltip;
        if (parts.names) P(function () { parts.names.addTooltip(it.shortName, it.tooltip); });
        obj.basePrice = it.price;
    }

    var items = {};
    function defineVial(id, parts) {
        var preset = PRESETS[id], Base = parts.Base, cls = "TnPreset_" + id, g = window.GLOBAL;
        var existing = P(function () { return parts.reg.RegisteredClasses[cls]; }, null);
        if (typeof existing === "function") { items[id] = existing; return; }
        var it = preset.item;
        class TnPresetVial extends Base {
            constructor() {
                super();
                this.stackSize = 10;
                this.type = g.PILL;
                nameItem(this, it, parts);
                this.customIcon = "cream";
                this.combatUsable = false;
                this.targetsSelf = true;
                // drink() removes the vial itself, so a vial used while the mod is off isn't lost
                this.addFlag(g.NOT_CONSUMED_BY_DEFAULT);
            }
            getClassName() { return cls; }
            static getClassName() { return cls; }
            useFunction(target) {
                if (!target || P(function () { return target.getClassName(); }, "") !== "PlayerCharacter") {
                    window.clearOutput();
                    out("They don't seem interested in the vial.");
                    return false;
                }
                var used = drink(id);
                if (used) P(function () { target.inventory.removeItemByClass(TnPresetVial, 1); });
                return used === "menu"; // false: the game adds a Next button
            }
        }
        Object.defineProperty(TnPresetVial, "name", { value: cls });
        new TnPresetVial(); // make one to be sure the class works before the game sees it
        registerClass(parts.reg, cls, TnPresetVial);
        items[id] = TnPresetVial;
    }
    var vrItems = {};
    function defineVR(id, parts) {
        var Base = parts.Base, cls = "TnImprint_" + id, g = window.GLOBAL, it = PRESETS[id].vr;
        var existing = P(function () { return parts.reg.RegisteredClasses[cls]; }, null);
        if (typeof existing === "function") { vrItems[id] = existing; return; }
        class TnImprintVR extends Base {
            constructor() {
                super();
                this.stackSize = 1;
                this.type = g.PILL;
                nameItem(this, it, parts);
                this.combatUsable = false;
                this.targetsSelf = true;
                this.addFlag(g.NOT_CONSUMED_BY_DEFAULT); // reusable headset
            }
            getClassName() { return cls; }
            static getClassName() { return cls; }
            useFunction(target) {
                if (!target || P(function () { return target.getClassName(); }, "") !== "PlayerCharacter") {
                    window.clearOutput(); out("They'd rather not put that on."); return false;
                }
                return useVR(id) === "menu";
            }
        }
        Object.defineProperty(TnImprintVR, "name", { value: cls });
        new TnImprintVR();
        registerClass(parts.reg, cls, TnImprintVR);
        vrItems[id] = TnImprintVR;
    }
    function defineOutfit(id, o, parts) {
        var Base = parts.Base, cls = "TnOutfit_" + id + "_" + o.key, g = window.GLOBAL;
        outfits[id] = outfits[id] || {};
        var existing = P(function () { return parts.reg.RegisteredClasses[cls]; }, null);
        if (typeof existing === "function") { outfits[id][o.key] = existing; return; }
        class TnPresetOutfit extends Base {
            constructor() {
                super();
                this.stackSize = 1;
                this.type = g[o.slot];
                this.isUsable = false;
                nameItem(this, o, parts);
                var keys = ["attack", "defense", "shieldDefense", "shields", "sexiness", "critBonus", "evasion", "fortification", "resolve"];
                for (var i = 0; i < keys.length; i++) this[keys[i]] = (o.stats && o.stats[keys[i]]) || 0;
                var self = this;
                Object.keys(o.resist || {}).forEach(function (k) { P(function () { self.resistances[k].resistanceValue = o.resist[k]; }); });
            }
            getClassName() { return cls; }
            static getClassName() { return cls; }
            // The personality keeps the outfit on (mind layer, high meter or final form).
            hasFlag(fl) {
                if (fl === window.GLOBAL.ITEM_FLAG_NO_REMOVE && outfitLocked(this)) return true;
                return super.hasFlag(fl);
            }
        }
        Object.defineProperty(TnPresetOutfit, "name", { value: cls });
        new TnPresetOutfit();
        registerClass(parts.reg, cls, TnPresetOutfit);
        outfits[id][o.key] = TnPresetOutfit;
    }
    function allRegistered() {
        return Object.keys(PRESETS).every(function (id) {
            return items[id] && (!PRESETS[id].vr || vrItems[id]) && (PRESETS[id].outfit || []).every(function (o) { return outfits[id] && outfits[id][o.key]; });
        });
    }

    var lastError = null;
    function ensureItems() {
        if (!window.GLOBAL) return false;
        if (allRegistered()) return true;
        try {
            var parts = itemParts();
            if (!parts.Base) throw new Error("the game's item class wasn't found");
            Object.keys(PRESETS).forEach(function (id) {
                if (!items[id]) defineVial(id, parts);
                if (PRESETS[id].vr && !vrItems[id]) defineVR(id, parts);
                (PRESETS[id].outfit || []).forEach(function (o) { if (!(outfits[id] && outfits[id][o.key])) defineOutfit(id, o, parts); });
            });
        } catch (err) {
            if (!lastError || String(lastError) !== String(err)) {
                lastError = err;
                try { console.warn("[TN] Character Presets items couldn't register", err); } catch (e) {}
                dbg("items couldn't register: " + String(err && err.message || err));
            }
        }
        return allRegistered();
    }
    // Register at start-up so saves holding a vial or outfit load. Tries for about a minute.
    (function registerItems(tries) {
        if (ensureItems()) { dbg("items ready"); return; }
        if (tries < 120) setTimeout(function () { registerItems(tries + 1); }, 500);
    })(0);

    function giveItem(C, label) {
        var pc = pcx();
        if (!pc || !pc.inventory || !ensureItems() || !C) return "The game isn't ready yet: load a save first.";
        var it = new C();
        if (!pc.inventory.hasSpaceForItem(it)) return "Your inventory is full.";
        pc.inventory.insertItem(it);
        return "Added " + label + " to your inventory.";
    }
    function give(id) { ensureItems(); return giveItem(items[id], "one " + PRESETS[id].name + " vial"); }
    function giveVR(id) { ensureItems(); return giveItem(vrItems[id], "the " + PRESETS[id].name + " VR program"); }
    function giveOutfit(id) {
        ensureItems();
        return outfitPieces(id).map(function (x) { return giveItem(x.cls, "the " + x.data.longName); }).join(" ");
    }

    // Shop hook: adds each preset's vial and outfit to a vanilla vendor's list.
    function sells(id, shopId) {
        var s = PRESETS[id] && PRESETS[id].shop && PRESETS[id].shop[shopId];
        return !!s && Number(P(function () { return pcx().level; }, 0)) >= (s.level || 0);
    }
    function stockFor(id) {
        var l = [];
        if (items[id]) l.push(items[id]);
        if (vrItems[id]) l.push(vrItems[id]);
        outfitPieces(id).forEach(function (x) { l.push(x.cls); });
        return l;
    }
    // Jade's main Buy list. With the catalog hook in place (Look-Alikes button) the presets live
    // there instead, so the Buy list stays readable; an older .mod without it still gets the items.
    var catalogHooked = false;
    function shop(shopId, list) {
        if (!active() || !Array.isArray(list) || !ensureItems()) return;
        if (shopId === "jade" && catalogHooked) return;
        Object.keys(PRESETS).forEach(function (id) {
            if (!sells(id, shopId)) return;
            stockFor(id).forEach(function (c) { if (list.indexOf(c) < 0) list.push(c); });
        });
    }

    // ---------------------------------------------------------------------------
    // Jade's Look-Alike catalog: series -> character -> a small shop with that character's
    // vial, VR program and outfit. Presets missing from CATALOG land under "Other".
    // ---------------------------------------------------------------------------
    var CATALOG = [
        ["Star Fox", ["fox_mccloud", "krystal", "falco", "peppy", "slippy", "wolf_o_donnell", "leon", "andross"]],
        ["Game Icons", ["bowser", "king_dedede", "king_k_rool", "wario", "tails", "ganon_beast_form"]],
        ["Zootopia", ["clawhauser", "nick_wilde", "chief_bogo", "mayor_lionheart"]],
        ["Brawlers", ["rocksteady", "bebop", "tiny_tiger", "tai_lung"]],
        ["Digimon", ["guilmon", "growlmon", "renamon", "weregarurumon", "wargreymon", "leomon", "gaomon"]],
        ["Pok\u00e9mon", ["dragonite", "charizard", "goodra"]],
        ["Monsters and Spirits", ["godzilla", "kurama"]]
    ];
    function catalogSeries() {
        var listed = {}, out = [];
        CATALOG.forEach(function (c) { c[1].forEach(function (id) { listed[id] = 1; }); });
        var other = Object.keys(PRESETS).filter(function (id) { return !listed[id]; });
        CATALOG.concat(other.length ? [["Other", other]] : []).forEach(function (c) {
            var ids = c[1].filter(function (id) { return PRESETS[id] && sells(id, "jade"); });
            if (ids.length) out.push([c[0], ids]);
        });
        return out;
    }
    function catalogMenu(back) {
        var series = catalogSeries();
        window.clearOutput();
        P(function () { window.jade.showAll(); });
        out("Jade taps her holo-console and a second catalog slides up over the first, every page a famous face. <i>\u201cMy look-alike line,\u201d</i> she says, a little proud and a little sheepish. <i>\u201cCosmetic splices, imprint programs, the outfits to go with them. Pick a set and I\u2019ll pull up the whole kit.\u201d</i>"
            + (series.length ? "" : "\n\n<i>\u201cNothing\u2019s cleared for your license yet. Come back once you\u2019ve got a little more experience out there.\u201d</i>"));
        window.clearMenu();
        series.forEach(function (c, i) {
            if (i < 14) window.addButton(i, c[0], function () { seriesMenu(i, back); }, c[0], c[1].map(function (id) { return PRESETS[id].name; }).join(", "));
        });
        window.addButton(14, "Back", back);
    }
    function seriesMenu(i, back) {
        var c = catalogSeries()[i];
        if (!c) return catalogMenu(back);
        window.clearOutput();
        P(function () { window.jade.showAll(); });
        out("<b>" + c[0] + "</b>\n\n" + c[1].map(function (id) {
            var p = PRESETS[id];
            return p.name + ": vial " + p.item.price + " credits" + (p.vr ? ", VR program " + p.vr.price : "") + ((p.outfit || []).length ? ", outfit " + p.outfit.map(function (o) { return o.price; }).reduce(function (a, b2) { return a + b2; }, 0) : "") + ".";
        }).join("\n"));
        window.clearMenu();
        c[1].forEach(function (id, j) {
            if (j < 14) window.addButton(j, PRESETS[id].name, function () { kitShop(id, i, back); }, PRESETS[id].name, PRESETS[id].item.tooltip);
        });
        window.addButton(14, "Back", function () { catalogMenu(back); });
    }
    function kitShop(id, i, back) {
        if (!ensureItems()) return;
        window.showShop({ items: stockFor(id), shopkeeper: window.jade, shopReturn: function () { window.closeShop(); seriesMenu(i, back); } });
    }
    // Called by the .mod while Jade's menu is built: adds the Look-Alikes button.
    function jadeButton(slot, back) {
        catalogHooked = true;
        if (!active() || !ensureItems() || !catalogSeries().length) return;
        window.addButton(slot, "Look-Alikes", function () { catalogMenu(back); }, "Look-Alikes", "Jade's look-alike catalog: vials, VR imprint programs and outfits modeled on famous characters.");
    }

    // ---------------------------------------------------------------------------
    // Appearance line (called by the .mod hook after the face paragraph)
    // ---------------------------------------------------------------------------
    var AREA_NEEDS = {
        muzzle: function (pc) { return P(function () { return pc.hasMuzzle(); }, false); },
        "tail tip": function (pc) { return pc.tailCount > 0; }
    };
    function appearanceLine(creature) {
        var pc = pcx();
        if (!pc || creature !== pc || !active()) return "";
        var s = "", m = getMarkings();
        var markable = pc.skinType === G("SKIN_TYPE_FUR") || pc.skinType === G("SKIN_TYPE_SCALES");
        if (m && markable) {
            var isScales = pc.skinType === G("SKIN_TYPE_SCALES");
            var areas = (m.areas || []).filter(function (a) { return !AREA_NEEDS[a] || AREA_NEEDS[a](pc); }).map(function (a) {
                return a === "tail tip" ? (pc.tailCount > 1 ? "the tips of your tails" : "the tip of your tail") : "your " + a;
            });
            if (areas.length) {
                var base = isScales ? (pc.scaleColor || "scaly") + " scales" : pc.furColor + " fur";
                s += " Your " + base + " gives way to " + m.color + " on " + listText(areas) + ".";
            }
        }
        var fin = finalId();
        if (fin && PRESETS[fin]) return s + " " + PRESETS[fin].final.appearance;
        var v = voiceOf(voiceId());
        if (v) {
            s += " " + line(v, "appearance");
            if (mindOn()) s += " Its hold on you feels " + domHint(dom()) + ".";
        }
        return s;
    }

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    var lastNote = "";
    // The TN menus pull every <button> out of a page into one row at the bottom, so buttons are
    // only used for actions; settings are checkboxes and dropdowns that stay next to their labels.
    // The page body is white-space:pre-line: build it without stray newlines.
    function ensureStyle() {
        if (document.getElementById("tnPresetStyle")) return;
        var st = document.createElement("style");
        st.id = "tnPresetStyle";
        st.textContent = ".tnPS{max-width:640px;white-space:normal;}"
            + ".tnPS h4{margin:1.1em 0 0.3em;font-size:1.05em;border-bottom:1px solid var(--paleColor,#53677B);padding-bottom:0.2em;}"
            + ".tnPSStatus{margin:0.4em 0 0.6em;padding:0.4em 0.7em;border-left:0.2em solid var(--highlightColor,#8D31B0);}"
            + ".tnPSNote{margin:0.2em 0 0.4em 1.9em;opacity:0.8;font-size:0.95em;}"
            + ".tnPSRow{display:flex;align-items:center;gap:0.7em;margin:0.5em 0 0.1em;}"
            + ".tnPSRow select{font-size:1em;padding:0.15em 0.3em;}"
            + ".tnPSCheck{cursor:pointer;font-weight:bold;}"
            + ".tnPSCheck input{appearance:none;-webkit-appearance:none;width:1.2em;height:1.2em;margin:0;flex:0 0 auto;border:0.12em solid var(--paleColor,#53677B)!important;border-radius:0.2em;background:var(--foregroundColorB,#2C3649)!important;}"
            + ".tnPSCheck input:hover{border-color:var(--focusColor,#00F5EF)!important;}"
            + ".tnPSCheck input:checked{background:var(--highlightColor,#8D31B0)!important;border-color:var(--focusColor,#00F5EF)!important;box-shadow:inset 0 0 0 0.22em var(--foregroundColorB,#2C3649);}"
            + ".tnPSSub{margin-left:1.9em;}"
            + ".tnPSSub.tnPSOff{opacity:0.45;pointer-events:none;}"
            + ".tnPSActions{margin-top:1.1em;opacity:0.85;}";
        document.head.appendChild(st);
    }
    function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
    function statusHtml() {
        var f = flags();
        if (!f || !pcx()) return "Load a save to use the presets. Settings are saved in your save file.";
        var cur = f.TN_PRESET && PRESETS[f.TN_PRESET];
        var l = [(cur ? "<b>Preset:</b> " + cur.name + " (" + (Number(f.TN_PRESET_DOSES) || 0) + " vials)" : "<b>Preset:</b> none yet") + (hasSnapshot() ? ". Your original body is saved." : ".")];
        var fin = finalId();
        if (fin) l.push("<b>Final form:</b> you have become " + PRESETS[fin].name + ".");
        else {
            var v = voiceOf(f.TN_PRESET_VOICE);
            l.push("<b>Voice:</b> " + (v ? PRESETS[f.TN_PRESET_VOICE].name + " (" + v.name + ") is with you." : "none."));
            if (v && mindOn()) l.push("<b>Its hold on you:</b> " + domHint(dom()) + " (" + dom() + "/100).");
        }
        return l.join("<br>");
    }
    function check(key, on, label, note) {
        return '<label class="tnPSRow tnPSCheck"><input type="checkbox" data-tn-ps="' + key + '"' + (on ? " checked" : "") + "><span>" + label + "</span></label>"
            + (note ? '<div class="tnPSNote">' + note + "</div>" : "");
    }
    function choose(key, label, list, cur, note) {
        var h = '<div class="tnPSRow"><span>' + label + '</span><select data-tn-ps="' + key + '">';
        list.forEach(function (x) { h += '<option value="' + x[0] + '"' + (String(cur) === String(x[0]) ? " selected" : "") + ">" + x[1] + "</option>"; });
        return h + "</select></div>" + (note ? '<div class="tnPSNote">' + note + "</div>" : "");
    }
    function settingsHtml() {
        var h = "<h4>Voice</h4>";
        h += choose("rate", "How often it talks:", RATES.map(function (r) { return [r[1], r[0]]; }), rate(),
            "Comments on vials, fights, sleep and flights.");
        h += "<h4>Body</h4>";
        h += check("assert", assertOn(), "Body follows the mind",
            "While a character's mind is in you (vial voice, VR program or final form), it reshapes your body toward its own form: one change each night you sleep, two once the mind meter is at 50+.");
        h += "<h4>Mind layer</h4>";
        h += check("mind", mindOn(), "Mind layer on",
            "Needs the voice. A meter rises while you sleep, drink vials and wear the outfit. Push Back and Send the Voice Away lower or clear it.");
        h += '<div class="tnPSSub' + (mindOn() ? "" : " tnPSOff") + '" data-tn-ps-sub="1">';
        h += check("night", nightOn(), "Night shifts", "From 25: some nights the character dresses you (75+) and, if Body follows the mind is off, finishes your look.");
        h += check("locks", locksOn(), "Locks", "From 50: cruel choices are disabled. From 60: the outfit can't be taken off.");
        h += choose("cap", "At 100:", CAPS, cap(), "Voice only: nothing more. Final form: you become the character, play goes on. Takeover: a bad end.");
        h += check("warn", warnOn(), "Warn me first", "One last chance to hold on or purge before the end state.");
        h += "</div><h4>Testing</h4>";
        h += choose("pick", "Character:", Object.keys(PRESETS).map(function (id) { return [id, PRESETS[id].name]; }), testPick(),
            "The Get vial / VR program / outfit buttons below give items for this character.");
        return h;
    }
    var pickedId = null;
    function testPick() { return PRESETS[pickedId] ? pickedId : (PRESETS[f0("TN_PRESET")] ? f0("TN_PRESET") : Object.keys(PRESETS)[0]); }
    var SETTING_FLAGS = { assert: "TN_PRESET_ASSERT", mind: "TN_PRESET_MIND", night: "TN_PRESET_NIGHT", locks: "TN_PRESET_LOCKS", warn: "TN_PRESET_WARN" };
    function bindSettings(root) {
        if (!root || !root.querySelectorAll) return;
        Array.prototype.forEach.call(root.querySelectorAll("[data-tn-ps]"), function (el) {
            var key = el.getAttribute("data-tn-ps");
            el.addEventListener("change", function () {
                var f = flags();
                if (!f) return;
                if (key === "pick") { if (PRESETS[el.value]) pickedId = el.value; return; }
                if (key === "rate") f.TN_PRESET_RATE = Number(el.value) || 0;
                else if (key === "cap") { if (CAPS.some(function (x) { return x[0] === el.value; })) f.TN_PRESET_CAP = el.value; }
                else if (SETTING_FLAGS[key]) f[SETTING_FLAGS[key]] = el.checked ? 1 : 0;
                if (key === "mind") {
                    var sub = root.querySelector("[data-tn-ps-sub]");
                    if (sub) sub.className = "tnPSSub" + (el.checked ? "" : " tnPSOff");
                }
            });
        });
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Look-alike transformatives: vials (or a VR imprint) reshape you toward a character's look, for 34 characters (Star Fox, Mario, Zootopia, TMNT and more, Digimon, Pokemon). Jade on Tavros sells them. You stay Steele unless you choose otherwise below.",
            supportsToggle: true,
            onEnabledChange: function () { return true; },
            getHtml: function () {
                ensureStyle();
                var html = '<div class="tnPS"><div class="tnPSStatus">' + statusHtml() + (lastNote ? "<br><i>" + esc(lastNote) + "</i>" : "") + "</div>";
                if (flags() && pcx()) html += settingsHtml() + '<div class="tnPSActions">Actions (buttons below): get items for testing, revert your body, or deal with the voice.</div>';
                html += "</div>";
                // One set of test buttons for the character picked in the Testing dropdown (34 presets x 3 buttons would flood the button row).
                html += '<button type="button" data-mod-act="give">Get vial</button><button type="button" data-mod-act="vr">Get VR program</button><button type="button" data-mod-act="outfit">Get outfit</button>';
                if (hasSnapshot()) html += '<button type="button" data-mod-act="revert">Revert Body</button>';
                if (voiceOf(voiceId())) {
                    html += '<button type="button" data-mod-act="voice-off">Send the Voice Away</button>';
                    if (mindOn()) html += '<button type="button" data-mod-act="push">Push Back</button>';
                }
                var cur = f0("TN_PRESET");
                if (cur && voiceOf(cur) && offered(cur) && !voiceId() && !finalId())
                    html += '<button type="button" data-mod-act="voice-on">Invite ' + PRESETS[cur].name + "'s Voice</button>";
                if (finalId()) html += '<button type="button" data-mod-act="unfinal">Undo the Imprint</button>';
                return html;
            },
            onBind: function (root) { P(function () { bindSettings(root); }); },
            onAct: function (act) {
                act = String(act || "");
                var f = flags(), m;
                if (act === "give" || act === "vr" || act === "outfit") act += ":" + testPick();
                if (act.indexOf("give:") === 0) lastNote = give(act.slice(5));
                else if (act.indexOf("outfit:") === 0) lastNote = giveOutfit(act.slice(7));
                else if (act.indexOf("vr:") === 0) lastNote = giveVR(act.slice(3));
                else if (act === "voice-off") lastNote = removeVoice() ? "The voice is gone, and its hold with it. Its last words: " + lastVoiceBye : "No voice to send away.";
                else if (act === "voice-on") { var c = f.TN_PRESET; if (voiceOf(c)) { f.TN_PRESET_VOICE = c; lastNote = "The voice is back."; } }
                else if (act === "push") lastNote = pushBack();
                else if (act === "revert") lastNote = revert() ? "Your body is back to how it was before the first vial." : "No saved body to restore.";
                else if (act === "unfinal") { var r = undoFinal(); lastNote = r ? String(r) : "Nothing to undo."; }
                else if ((m = /^(rate|mind|night|locks|cap|warn|assert):(.+)$/.exec(act)) && f) {
                    if (m[1] === "rate") f.TN_PRESET_RATE = Number(m[2]) || 0;
                    else if (m[1] === "mind") f.TN_PRESET_MIND = m[2] === "1" ? 1 : 0;
                    else if (m[1] === "night") f.TN_PRESET_NIGHT = m[2] === "1" ? 1 : 0;
                    else if (m[1] === "locks") f.TN_PRESET_LOCKS = m[2] === "1" ? 1 : 0;
                    else if (m[1] === "warn") f.TN_PRESET_WARN = m[2] === "1" ? 1 : 0;
                    else if (m[1] === "assert") f.TN_PRESET_ASSERT = m[2] === "1" ? 1 : 0;
                    else if (m[1] === "cap" && CAPS.some(function (x) { return x[0] === m[2]; })) f.TN_PRESET_CAP = m[2];
                    lastNote = "";
                }
                return true;
            }
        });
        return true;
    }
    (function waitForModMenu(tries) {
        if (register()) return;
        if (window.tnModMenuActive === false && tries >= 6) return;
        if (tries < 240) setTimeout(function () { waitForModMenu(tries + 1); }, 500);
    })(0);

    // Entry points for TN_CharacterPresets_v3.3.mod (each falls back to nothing on error).
    window.tnPresetMarkings = function (creature) { return P(function () { return appearanceLine(creature); }, ""); };
    window.tnPresetVoice = function (trigger) { return P(function () { return voiceLine(trigger); }, ""); };
    window.tnPresetEvent = function (trigger, outFn) { P(function () { event(trigger, outFn); }); };
    window.tnPresetSleep = function () { P(onSleep); };
    window.tnPresetWake = function () { return P(onWake, false) === true; };
    window.tnPresetShop = function (shopId, list) { P(function () { shop(shopId, list); }); };
    window.tnPresetJade = function (slot, back) { P(function () { jadeButton(slot, back); }); };
    window.tnPresetLock = function (slot, caption, fn) { return P(function () { return lockFor(slot, caption, fn); }, null); };

    window.tnPresets = {
        presets: PRESETS,
        // for testing from the console
        _give: give,
        _giveOutfit: giveOutfit,
        _giveVR: giveVR,
        _useVR: useVR,
        _assert: function (id) { return assertBody(pcx(), id); },
        _drink: drink,
        _step: function (id) { return step(pcx(), PRESETS[id], PER_DOSE); },
        _revert: revert,
        _removeVoice: removeVoice,
        _dom: function (v) { if (typeof v === "number") setDom(v); return dom(); },
        _sleep: onSleep,
        _wake: onWake,
        _warn: warnScene,
        _final: becomeFinal,
        _takeover: function (id) { takeover(id, 0); },
        _undoFinal: undoFinal,
        _lock: lockFor,
        _equip: function (id) { return equipOutfit(pcx(), id); },
        _items: function () { ensureItems(); return { vials: items, outfits: outfits, vr: vrItems }; }
    };
    dbg("loaded");
})();