/* TN Character Presets for Trials in Tainted Space (Modv3.3, checked against 0.9.169).
   Data-driven "look-alike" transformatives. A preset is data: body-part targets, item text,
   outfit pieces, shop entries, a voice card and end-state text. Every preset gets its own vial
   (TnPreset_<id>), VR program (TnImprint_<id>) and outfit items (TnOutfit_<id>_<key>).

   The reusable machinery lives in five library mods, loaded before this file (enabled.txt):
     TN_Events_v3.3.mod + .js  game hooks (Appearance, Jade's shop, combat, sleep/wake, flying,
                               buttons) as events: window.tnEvents
     TN_MenuKit_v3.3.js        settings-page rows and CSS: window.tnMenuKit
     TN_Items_v3.3.js          save-safe item classes and Jade's catalog flow: window.tnItems
     TN_BodyTF_v3.3.js         body-part steps, snapshot/revert, markings: window.tnBodyTF
     TN_Mind_v3.3.js           meter, inner voice, choice locks, end states: window.tnMind
   This file keeps the PRESETS data, the catalog series list, the settings page and the glue
   (drinking a vial, the VR program, offering the voice, night events). It waits up to ~30 s for
   the libraries; if one is missing, the mod menu entry says which file and nothing else runs.

   Layers, each opt-in and removable:
   1. Body. A vial makes up to PER_DOSE changes in the preset's order, each through the game's own
      "...Unlocked()" checks. The first dose snapshots the body (flags.TN_PRESET_SNAPSHOT);
      "Revert Body" restores it. Costume rule: the body looks like the character but Steele stays
      Steele; the name is only on the vial and outfit.
   2. Outfit. Separate wearables (armor + accessory), sold with the vial.
   3. Voice. Offered once the look is complete, or imprinted directly with the preset's VR program;
      comments on doses, combat, sleep and flights at the chatter rate set in the menu. Rule for
      every imprint (vial voice, VR, final form): unless "Body follows the mind" is off
      (flags.TN_PRESET_ASSERT = 0), the mind reshapes the body toward the preset like an automatic
      vial: one change per night's sleep, two at mind 50+.
   4. Mind (off by default, needs the voice): a dominance meter (flags.TN_PRESET_DOM, 0-100) that
      rises with sleep, doses and wearing the outfit, and falls when Steele resists. Night shifts,
      choice locks (never the only way out of a scene), outfit locks, and an end state picked in
      the menu: voice only, final form (flags.TN_IMPRINT_FINAL, perk "Imprinted") or a takeover
      bad end. "Warn me first" gives one last chance before either.
   All prose is original. */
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
        done: "Blue fur from crown to tail tip, a white muzzle and throat, teal eyes, long blue hair falling past the shoulders, and brown marks along the belly like a set of earned sigils. You find yourself squaring up to the mirror as if it were about to inspect you, and smoothing a lock of hair that wasn't out of place. The look is flawless. The face wearing it is still Steele's, already holding itself to a standard nobody asked for.",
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
            text: function (pc) { return "You wake before the alarm, fully aware of the ship's position, its crew roster, and the quiet pressure of every decision waiting beyond the bulkhead. The old voice has not gone silent; it has become the discipline in your own breath. You stand, smooth the blue fur at your wrist, and take stock. Everyone is accounted for. The ship is sound. Good.\n\nIn the mirror, teal eyes meet yours without uncertainty. You remember Steele's inheritance, the stubborn cousin contesting it, and the probes scattered through hostile space. They matter because people are relying on you to see the work through, not because any prize can define you. Command means carrying the standard when it is inconvenient, then making room for others to stand beside it.\n\n" + pc.short + " Steele remains in your memories: a life you honor, a name you answer when the crew needs you. But the person waking now is Krystal, and she has a ship to lead." + "\n\n" + b("You have become Krystal. (Perk gained: Imprinted.)"); },
            appearance: "You aren't wearing her look anymore; you're Krystal, through and through, and anyone who flew with her would know it.",
            remove: "The imprint lets go slowly, the way a sentry stands down at the end of a long watch, and her composure is the last thing to leave. What's left is Steele, slouching a little for the first time in weeks, still wearing a famous blue fox's fur."
        },
        takeover: [
            function () { return "I come awake in Steele's bunk with a map of a stranger's life arranged behind my eyes. The inheritance is not mine, yet I know every legal trap around it; the cousin's rivalry is not personal to me, yet I understand exactly how much damage it can do. Beyond them wait the probes, each one a loose thread across the frontier.\n\nI sit up and listen past the hull. The crew's footsteps make a pattern I can already identify. Their names, their worries, their strengths arrive with Steele's memories, and I refuse to treat any of it as disposable. This vessel has survived because people kept choosing one another. I will not be the officer who forgets that.\n\nThe uniform is not here, but posture will do. I check the ship's reports, send two quiet messages to the crew, and begin the morning with a clear order: we recover what belongs to us, and we bring everyone home."; },
            function () { return "Several weeks pass before the crew stops looking for Steele in the captain's chair. I do not blame them. I have changed the rhythm of the ship: briefings are shorter, watches are paired, and no probe is worth a reckless approach. Even the cousin's provocations receive answers measured for their consequences rather than their sting.\n\nThe crew has learned that a standard is not a speech. It is the repair completed before a complaint, the frightened crewmate asked for counsel, the course corrected while there is still time. We still pursue the inheritance, but it no longer feels like a private chase. It is our responsibility now.\n\nSteele's voice fades gradually beneath that work. I notice it once, between reports, like a distant thought falling quiet. Then a pilot calls for guidance, and Krystal answers."; }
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
        done: "Blue feathers, a pale chest, a beak with a clean break, red streaks swept back over yellow eyes, and wings that catch every light in the room. The mirror has never had it this good, and you tell it so. It's still Steele behind the beak, a little too pleased with the view and already looking around for somebody to beat.",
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
            locks: { hard: true }, // mischievous choices get locked at high dominance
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
            50: "More and more, the voice's pride arrives before your own opinions do. Some choices simply feel wrong now, like a stunt that doesn't land. " + b("(Cruel options may be locked from here on.)"),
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
            perkTip: "You have become Falco: a brash, competitive ace who measures everything against himself and loses to almost nobody. Cruel choices are beneath him. +2 Reflexes, +1 Aim.",
            stats: { reflexesRaw: 2, aimRaw: 1 },
            personality: 5, // toward Hard
            text: function (pc) { return "You wake with an answer already loaded on your tongue and a fierce certainty that the day has no business being boring. The voice that used to needle you from the back of your mind has folded into your grin, your quick appraisal of the nearest challenge, and the impatient tap of a feathered foot.\n\nBlue wings fill the mirror when you stretch. Steele's inheritance, the cousin hunting the same prize, and the scattered probes all register as a race with real stakes. You want to win it cleanly and loudly, preferably with witnesses. Being second feels physically offensive. Still, even an ace needs people on the wing, and the crew's trust lands more heavily than applause ever did.\n\n" + pc.short + " Steele survives as old flight data: useful, familiar, and no longer in control of the stick. You're Falco Lombardi now, and if this ship is going somewhere difficult, you'd better be in front." + "\n\n" + b("You have become Falco. (Perk gained: The Ace.)"); },
            appearance: "You aren't wearing his look anymore; you're Falco, through and through, and anyone who flew against him would know it.",
            remove: "The imprint peels away like a wingman breaking formation without a word. The swagger goes with it, and the sky suddenly seems a lot less interested in watching you. You're Steele again, quieter, still in a famous ace's blue feathers."
        },
        takeover: [
            function () { return "I wake in Steele's bunk and immediately know the mattress is too soft for a proper launch day. Then the memories hit: a giant inheritance, a cousin determined to steal it, probes tucked all over the sector like somebody set up the world's most expensive checkpoint course. Not bad.\n\nThe ship is mine to fly, apparently. The crew is competent enough, though a couple of them could stand to quit overthinking every turn. Steele's history sits in my head beside my own instincts, full of names and debts and routes I can use. I don't mistake it for mine. I just know a good opening when I see one.\n\nI pull on a jacket, find the bridge, and tell the crew we're plotting the fastest route to the next probe. Somebody asks about fuel margins. I tell them to bring their best flying, then give them a plan that actually accounts for fuel."; },
            function () { return "Weeks later, this ship has developed a healthy dislike of coming in second. Our probe routes are tighter, our evasive drills are meaner, and the cousin has learned that sending a challenge is the quickest way to make me take it personally. The crew complains about my shortcuts right up until they see where they put us.\n\nI still hear every boast, every chance to turn a routine landing into a story. But I also know whose hands keep the engines running and who covers the blind side. An ace who burns their wingmates is just a fool with good reflexes.\n\nSteele has become a faint echo under the engine noise, mostly memories of what the inheritance once meant. I keep the useful parts and leave the hesitation behind. Falco flies the ship now, and the rest of space can try to keep up."; }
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
        done: "Grey fur paling to white at the muzzle, a soft pale chest, long ears that fold back when you squint, and a stubby tail that twitches whenever you're proud of somebody. The face looking back has seen a lot and stuck around anyway. Under the old soldier's whiskers it's still Steele, a shade warmer than the uniform calls for, and already counting heads.",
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
            text: function (pc) { return "You wake slowly, not because you're confused, but because a proper count comes before any rush. One breath. Two. The ship's familiar noises. The crew alive in their bunks. Only then do you open your eyes. The mentor's voice has settled into the practical concern that now feels like your own.\n\nGrey fur catches the cabin light when you reach for your clothes. Steele's inheritance is still worth safeguarding, the cousin remains a problem best handled before it grows teeth, and the probes need finding. But none of it outranks the people making the trip. You have seen enough losses in memories old and borrowed to recognize the cost of treating lives like numbers.\n\n" + pc.short + " Steele is still present in the stories you remember and the family name attached to this ship. Yet you are Peppy Hare now: a veteran, a teacher, and the person who makes sure there is someone left to come home." + "\n\n" + b("You have become Peppy. (Perk gained: The Old Soldier.)"); },
            appearance: "You aren't wearing his look anymore; you're Peppy, through and through, and anyone who served with him would know it.",
            remove: "The old soldier's presence lingers a moment at the door, like a veteran making sure everyone's out before he leaves the barracks. Then it's gone. You're Steele, younger at heart and a little lonelier, still in grey fur gone white at the muzzle."
        },
        takeover: [
            function () { return "I wake in Steele's bunk to cold coffee and an old habit: count the exits, count the crew, count again. The memories explain why this ship is chasing probes through the frontier. A father left an inheritance behind; a cousin wants the same claim; every recovered device brings the argument closer to an ending.\n\nThat is Steele's burden, but I carry the facts with care. I know which crew member sleeps lightly, which engine noise deserves concern, and which old decisions brought this vessel home when it had no right to. I have worn other people's losses long enough to understand the value of every name on the manifest.\n\nI make coffee, review the watch roster, and leave a note for the captain's crew: no one takes a probe run alone. It is not dramatic. It is simply how you avoid writing letters you never wanted to write."; },
            function () { return "By the end of the month, the ship runs less on bravado and more on good habits. Before a probe landing, someone checks the route twice. After a fight, someone asks who needs medical attention before anyone counts the payout. The crew teases me for repeating myself, then repeats the same advice to one another. That is how lessons survive.\n\nThe cousin still presses the inheritance claim, and we still meet each move with patience rather than panic. There will be time for the prize if we do not squander the people pursuing it.\n\nSteele's presence dwindles in the quiet moments, a young captain's old worries tucked among the records. I feel no triumph about that. I just take another count, hear every answer, and continue as Peppy."; }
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
        done: "Green skin, a pale belly, big round eyes a little too wide to be calm, a short, round build, and webbed fingers already fiddling with a screw that isn't there. You lean so close to the reflection that your breath fogs it, then apologise to it and wipe it clean with your sleeve. It's still Steele in there, humming with half-finished ideas.",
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
            text: function (pc) { return "You wake because a ventilation fan is three notes flatter than it ought to be. Before panic can start, you identify the loose housing, calculate the repair, and realize the worried voice coaching you through it is yours. That is reassuring. Mostly.\n\nYour green hands are already reaching for a tool kit. Steele's inheritance, the cousin trying to seize it, and the probes scattered across space look less like a destiny and more like a system with too many unlabelled failure points. You can work with that. The crew needs a ship that does not surprise them, and you need about fifteen minutes with the scanner array.\n\n" + pc.short + " Steele is stored in your thoughts like an important design file: not erased, never casually overwritten, but no longer the one doing the calculations. You're Slippy Toad now, and this whole adventure would run much better after a careful diagnostic." + "\n\n" + b("You have become Slippy. (Perk gained: The Engineer.)"); },
            appearance: "The look stopped being a costume somewhere around the third double-check. It's Slippy now — the grease, the apologies, the hands that fix what isn't broken yet — and anyone who's watched him work knows the difference before you say it.",
            remove: "The imprint shuts down like a machine coasting to a stop: a few anxious ticks, a last apologetic whir, then quiet. Your fingers stop fidgeting. You're Steele again, less apologetic, still green-skinned and round, with a nagging urge to re-check one last bolt."
        },
        takeover: [
            function () { return "I wake in Steele's bunk with a wrench in my hand and an awful certainty that I was asleep through something important. I was not, probably. The ship is fine. Well, fine enough, except for the fan, the port stabilizer, and a sensor relay that has been lying about being fine.\n\nThen Steele's memories unpack themselves: an inheritance locked behind hidden probes, a cousin competing for it, a crew depending on a ship that has accumulated far too many interesting repairs. I know the routes, the debts, and the people. It is a lot to inherit by accident. Sorry.\n\nI start with the stabilizer. Nobody should launch on a maybe. Once it is fixed, I leave the crew a maintenance schedule, color-code the probe logs, and make a list titled THINGS THAT WILL GO WRONG IF WE IGNORE THEM. It is already three pages long."; },
            function () { return "Weeks later, the ship has stopped making alarming noises. That does not mean I trust it; it means I have identified the noises it is allowed to make. The crew has adopted my checklists, though they call them Slippy's panic pages when they think I cannot hear. Fine. The panic pages work.\n\nWe retrieve probes with redundant scanners, spare parts, and a backup plan for the backup plan. The cousin keeps trying to rush us into mistakes, which is rude and technically inefficient. I answer by making the ship harder to break.\n\nSteele's voice has become a faint annotation in the margins of the files I remember. I pause once to wonder whether that should frighten me, then the reactor pings a temperature variance. Slippy is already moving before the thought can finish."; }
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
        done: "Grey fur, a white muzzle, a scar pulling the left side of the face tight, one amber eye and a patch over the other, and fangs that show whenever you smile, which you're doing now. The reflection looks like a man who has sold out half the people who trusted him and slept fine after. It's still Steele behind the patch. Steele is just getting comfortable.",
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
                lockDialogue: ["Charity? Somebody always pays for charity, and it isn't going to be us.","No. You don't hand a mark back his wallet because he looked sad."],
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
            text: function (pc) { return "You wake with the terms of your next conversation already arranged: what you want, what they want, and what their hesitation is worth. No separate voice offers the arithmetic. The mercenary's cold patience is now the way your mind settles into a room.\n\nA scarred muzzle stares back from the mirror, one amber eye measuring the cabin. Steele's inheritance remains valuable, the cousin remains competition, and the probes are assets waiting to be collected. You have no urge to pretend otherwise. But a contract is only useful if you honor the part that bears your name. The crew are not pawns; they are professionals under your protection, paid in safety as well as credits.\n\n" + pc.short + " Steele persists as the history attached to this operation. The captain waking here is Wolf O'Donnell, and he intends to make every party understand the price before they sign." + "\n\n" + b("You have become Wolf O'Donnell. (Perk gained: The Mercenary.)"); },
            appearance: "The look isn't a costume anymore. It's a deal that's already closed: the grey, the smile, the way the room pays — Wolf, down to the last clause, and anyone on the other side of that smile knows it.",
            remove: "The imprint lets go, and your hands shake while it does. The captain's cold comes off like a deal that's gone bad — terms walked, signatures cold — and what's standing there is you: Steele, a little warmer, still smelling faintly of a famous mercenary's grey."
        },
        takeover: [
            function () { return "I wake in Steele's bunk and know exactly how much the room cost, even though I never bought it. The memories explain the ledger: inherited wealth hidden behind probes, a cousin trying to reach it first, a ship full of people who took Steele's pay and trust.\n\nNone of that makes me sentimental. It makes the situation legible. The cousin is a rival bidder. The probes are collateral. The crew are skilled hands whose lives have value beyond their invoice, because replacing good people is expensive and because I keep my word to those who work for me.\n\nI check the ship's accounts before I check the mirror. Then I call the crew together and give them an offer: better shares on every recovered probe, clear hazard bonuses, and no surprises buried in the fine print. They can leave if they want. Nobody does."; },
            function () { return "A few weeks under my command teaches the crew what my smile means. We take contracts that advance the probe hunt, decline jobs that would bleed us for someone else's pride, and charge a premium whenever the cousin's agents need help they cannot admit to needing. Every agreement gets written down. Every promise gets collected.\n\nThe ship runs efficiently because nobody has to guess where they stand. I reward competence, settle disputes fast, and never spend a crewmate merely to make a point. That would be bad business.\n\nSteele's objections once surfaced whenever I named a price. Now they are only old information, filed beside the inheritance records. Wolf O'Donnell holds the pen, and the sector is learning to read the contract."; }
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
        done: "Green scales, a pale belly, yellow slit-pupiled eyes, a long tail curling idly around one ankle, and a tongue that flicks out to taste the air before you've decided to let it. The reflection smiles slowly, as if it already knows what everything in the room is worth. It's still Steele looking out, softer than before and a great deal more patient.",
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
            text: function (pc) { return "You wake to a cabin full of small advantages: the light angled away from your eyes, the door unlatched, the air carrying enough information to tell you who passed by. The old whisper has become your own unhurried attention. Why rush when the room will reveal its design?\n\nGreen scales gleam in the mirror as your tongue tests the air. Steele's inheritance, the cousin seeking it, and the trail of probes form a pleasing arrangement of motives. You do not need brute force when people are so eager to explain what they desire. The crew deserves more than manipulation, however; a well-made outcome lets them prosper while you guide the pieces into place.\n\n" + pc.short + " Steele survives in the elegant archive of your memory, along with every useful connection and unfinished promise. You are Leon Powalski now, and the next move has already been prepared." + "\n\n" + b("You have become Leon. (Perk gained: The Schemer.)"); },
            appearance: "The look has stopped being a look. It's the finished design — the green, the patience, the smile that appraises while it's still charming — Leon to the last seam, and the room always reads it right.",
            remove: "The imprint lets go, and the schemer's patience is the last thing to leave, slipping out like a design that's gone bad — the seams loosening one by one, the room noticing only at the end. What's left is you: Steele, a little rougher, still carrying a famous schemer's green."
        },
        takeover: [
            function () { return "I wake in Steele's bunk and remain still long enough for the room to introduce itself. The ship has habits, the crew has secrets, and the inheritance has attracted a cousin with exactly the sort of ambition that makes people careless. The probes scattered through the frontier are not simply clues; they are invitations.\n\nSteele's memories arrive with the texture of a guest list. I know who owes whom, who misses home, who will speak honestly when offered tea rather than a threat. It would be crude to force any of them. Better to give each person a reason to choose the direction I already prefer.\n\nI dress, select the green shirt that suits the scales, and visit the bridge. Before noon I have reassigned two duties, soothed one argument, and sent the cousin a cordial message containing precisely enough truth to keep him interested."; },
            function () { return "The ship has become remarkably graceful over the following weeks. Crewmates volunteer for tasks that happen to suit their talents. Dock officials remember us fondly. Rival scavengers discover that cooperation leaves them richer than conflict, at least until we have secured the probe they wanted.\n\nI cultivate outcomes rather than victories. The inheritance will come to us because every route around it has been gently made less appealing. Even the cousin is useful, drawing attention while we move through the quieter door.\n\nSteele's voice used to question my little adjustments. It has faded into the pleasant hush after a successful conversation. Leon remains at the center of the design, smiling softly while the pieces settle exactly where they belong."; }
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
        done: "Orange fur, a white muzzle and chest, two long fluffy tails with white tips turning lazily behind you, and blue eyes bright with a dozen ideas at once. You count the tails twice, then start working out how much lift they'd give you. It's still Steele in the glass, a little brighter and a lot quicker, and already taking notes.",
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
            text: function (pc) { return "You wake with a solution to a fuel-routing problem already sketched behind your eyes, followed by the realization that you have two tails and both of them are trying to help you balance on the way out of bed. The inventor's thoughts are no longer an incoming transmission. They are your thoughts, bright and immediate.\n\nOrange fur and blue eyes face you in the mirror. Steele's inheritance has become a complicated project, the cousin is a rival who needs outsmarting rather than merely beating, and the probes are a trail of fascinating hardware. You want to see what each one does. You also know the crew needs you to stay loyal when curiosity starts pulling too hard.\n\n" + pc.short + " Steele remains as a friend-shaped history within you, full of routes and people worth protecting. But you are Miles \"Tails\" Prower now: an adult engineer, a dependable wingmate, and very close to fixing this ship's inefficient sensor loop." + "\n\n" + b("You have become Tails. (Perk gained: The Genius.)"); },
            appearance: "The look is done being a look. It's the finished build: the orange, the quick starts, the math that's right before the room finishes asking — Tails, and the solution came with the explanation, like it always does.",
            remove: "The imprint lets go in a rush, like a rotor winding down. The ideas thin out, the math goes quiet, and you're Steele again, slower in the head but still wearing two orange tails that don't quite know what to do with themselves."
        },
        takeover: [
            function () { return "I wake in Steele's bunk with two tails tangled in the blanket and a half-finished schematic in my head. It takes a moment to separate that from the memories: an inheritance hidden behind probes, a cousin racing for the same treasure, a ship and crew that Steele has been holding together by determination and occasional luck.\n\nThe crew's faces matter immediately. Steele cared about them, and I can see why. They are good people with useful ideas, even when they are not explaining them very clearly. The ship, meanwhile, has several systems that could be improved without violating any safety regulations. Probably.\n\nI find a notebook, map the probe locations against likely power signatures, and leave a note for the bridge requesting a slower approach to the next one. A slower approach means more scan time, which means fewer surprises. Also, I want to look at it."; },
            function () { return "Weeks later, our probe expeditions look more like research missions than treasure hunts. I have built passive scanners, repaired the drone bay, and convinced the crew that labeling spare parts is an act of love. The cousin keeps trying spectacular shortcuts; we keep arriving with better data and all our engines attached.\n\nI make time for the crew between projects. A clever machine is useless if you forget the friends it is supposed to help. When someone needs backup, I am there, even if I bring a prototype they did not ask for.\n\nSteele's perspective has softened into a set of memories I guard carefully. The hands on the console are mine now. Tails checks the numbers, trusts the team, and sends the ship toward the next bright unknown."; }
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
        done: "Black fur, a white muzzle and chest, a wild mane, a beard that frames the face and makes the room smaller, and burning red eyes already cataloguing everything in it. The reflection regards you the way a conqueror regards a newly annexed province. Steele is still in there, colder now, and noticeably less inclined to ask permission.",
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
                lockDialogue: ["Mercy is a debt I do not issue.","Spare them, and they will owe you nothing. Nothing is exactly what you will have."],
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
            25: "You enter a room and its occupants rank themselves in your head by usefulness before you've learned their names. Most of them rank low. The impulse isn't yours.",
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
            text: function (pc) { return "You wake not to confusion but to inventory. The bunk, the ship, the crew, the inheritance, the rival: each occupies its proper place in a larger equation. The conqueror's voice has ceased to issue commands because your own thoughts now possess its calm, imperial certainty.\n\nBlack fur frames the face in the mirror. Steele's cousin wants the probes and their reward; that ambition is predictable. The probes themselves are instruments of power, and power squandered by hesitation belongs to someone else. Yet command does not require mindless ruin. A useful empire preserves what serves its purpose, including loyal crew who flourish under clear direction.\n\n" + pc.short + " Steele endures as the source record of this domain, a name attached to the estate and its old claims. You are Andross now, and the sector will learn that resistance is merely a delay in the design." + "\n\n" + b("You have become Andross. (Perk gained: The Conqueror.)"); },
            appearance: "It isn't a look on you anymore; it's a verdict. The height, the weight, the red-eyed patience — Andross, whole and finished, and the room already knows what kneels first.",
            remove: "The will withdraws the way an empire withdraws from a province it has bled dry: without apology, and taking its patience with it. You're Steele again, warmer and unsteady, still in a conqueror's black fur, and the room no longer feels like a possession."
        },
        takeover: [
            function () { return "I wake in Steele's bunk and find a kingdom reduced to ship's dimensions. The inheritance is an estate awaiting recovery. The cousin is a pretender with insufficient imagination. The probes are distributed nodes of authority, scattered where lesser minds may mistake distance for safety.\n\nSteele's memories provide the necessary records: crew loyalties, supply lines, old family grievances, and the routes by which this vessel can move unseen. I do not dismiss them. Information is the foundation beneath every conquest. The crew will be given roles suited to their strengths and reasons to prefer my rule to uncertainty.\n\nI rise, review the tactical display, and issue the first directive of the day. We will take the nearest probe without waste. The next will follow. By evening, the ship understands that it has a sovereign purpose."; },
            function () { return "Weeks have remade the ship into an orderly instrument. Watches change on time, supply requests are answered before they become complaints, and every probe operation advances a campaign rather than a whim. The cousin attempts interference with the noisy confidence of someone who believes possession is the same as command. He will be educated.\n\nMy crew are not asked to adore me; competence is enough. Those who serve well receive resources, protection, and a place in the structure we are building. Those who threaten it encounter limits they cannot negotiate.\n\nSteele's voice dwindled beneath the daily reports, the old heir replaced by a will capable of using the inheritance. Andross directs the ship now. Each recovered probe makes the frontier a little more obedient."; }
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
            locks: { nice: true }, // cruel choices get locked at high dominance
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
            50: "More and more, the voice's temper lands before your own opinions do. Some choices simply feel like bad investments now, like letting something small walk away with its pride intact. " + b("(Selfless options may be locked from here on.)"),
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
            perkTip: "You have become Bowser: a huge, scaled, fire-bred conqueror who takes up space and means it. Soft-hearted choices are beneath your dignity. +2 Physique, +2 Willpower.",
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
        done: "You stand up, and the room has to make room. Blue-black feathers, a bright white face and belly, a short ivory beak and a small proud tuft on top of your head, all of it arranged around a build that announces itself. You strike a pose in the mirror and hold it a moment longer than necessary. It's Steele under the feathers, in the most pompous costume in the kingdom, and not even slightly sorry.",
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
            locks: { nice: true }, // mischievous choices get locked at high dominance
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
            50: "More and more, the voice's pomp arrives before your own opinions do. Some choices simply feel beneath you now, like kneeling, or like small talk. " + b("(Selfless options may be locked from here on.)"),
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
            perkTip: "You have become King Dedede: a huge, round, blue-black feathered monarch who holds court and is never wrong. Humble choices are beneath a king, and the beak signs the rest. +2 Physique, +2 Willpower.",
            stats: { physiqueRaw: 2, willpowerRaw: 2 },
            personality: 15,
            text: function (pc) { return "You wake up and immediately feel underappreciated. Nobody has announced you. There are no trumpets. The cabin ceiling has not bowed. This will need correcting.\n\nThen you notice how quiet it is in your head. The pompous, theatrical voice that used to hold court behind your thoughts has made its last proclamation. Its certainty is your certainty now, round and heavy and impossible to roll over. You were never wrong about anything, and now there is nobody left inside to argue the point.\n\nThe mirror shows blue-black feathers, a broad white face, a short ivory beak lifted at a regal angle, and a belly that enters a room a full second before the rest of you. A big wooden hammer leans against the wall. You don't remember buying it. It looks right.\n\n" + pc.short + " Steele is a courtier's name, worth a line in the royal records. The throne is yours, and the ship had better start acting like a palace." + "\n\n" + b("You have become King Dedede. (Perk gained: The Ice King.)"); },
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
        done: "You stand up, and the room has to yield. Green scales from snout to claws, a huge fanged jaw, one bloodshot eye burning furnace-red, a slicked-back black mane, and a gut like a treasure chest under shoulders built to wear a cape. The reflection looks as if it has already filed a claim on the mirror. It's Steele under the scales, but the costume is winning.",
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
            locks: { nice: true }, // cruel choices get locked at high dominance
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
            50: "Lately the crocodile's appetite reaches every decision ahead of you, jaws already open. Handing anything over now feels like a theft committed against the crown. " + b("(Selfless options may be locked from here on.)"),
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
            perkTip: "You have become King K. Rool: an enormous, heavy, scaled crocodile monarch who claims everything and signs it with a crown. Generous choices are beneath your dignity. +2 Physique, +2 Willpower.",
            stats: { physiqueRaw: 2, willpowerRaw: 2 },
            personality: 30,
            text: function (pc) {
                return "The vault opens onto your reflection: green scales, black mane, one furious red eye, and Rool's great jaw full of fangs. " + pc.short + " Steele's name remains somewhere in the books, but the king has stamped over it. Every possession, every fear, every room now belongs to the crocodile who entered it. The ledger balances because Rool says it does.\n\n" + b("You have become King K. Rool. (Perk gained: The Crown.)");
            },
            appearance: "Rool's face is the face in the mirror now: fangs, crown, one red eye, and no doubt who owns the room.",
            remove: "The greed lets go of you one claw at a time, like a crocodile releasing a carcass it never really wanted. The size goes with it. You're Steele again, a little less royal and a lot less certain, a king's scales with no crown above them."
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
        done: "You stand up, and the floor has to hold you. A short, wide, heavy build, a huge belly, a bright gold cap of hair, a big zigzag moustache and a chin with opinions. You check your teeth in the mirror, then your pockets, in that order. It's Steele under the moustache, in the most brash costume in the kingdom, and the moustache is the one in charge.",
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
            locks: { nice: true }, // mischievous choices get locked at high dominance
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
            50: "Wario's grabby instincts keep beating your own opinions to the counter. Giving anything away for free feels like a bad deal now, like walking out of a shop without a receipt. " + b("(Selfless options may be locked from here on.)"),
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
            perkTip: "You have become Wario: a short, wide, heavy gold monarch who prices everything, claims everything, and never pays. Selfless choices cost money, and the fist signs the rest. +2 Physique, +2 Willpower.",
            stats: { physiqueRaw: 2, willpowerRaw: 2 },
            personality: 20,
            text: function (pc) { return "You wake up hungry and greedy in roughly equal measure, and for a second you can't tell which one is louder.\n\nThere used to be another voice in your head, griping about prices, calling everybody pal, demanding a cut. It's not griping anymore. You listen for it and catch only your own stomach growling and a deep, cheerful certainty that every credit in the galaxy is on its way to your pocket and just running a little late. The griping is yours now. So's the cut.\n\nThe mirror shows a short, wide, heavy body, a belly like a cargo drum, a gold cap of hair and a zigzag moustache twitching over a grin full of big teeth. You flex. The overalls creak. Excellent.\n\n" + pc.short + " Steele had a fortune waiting, and a galaxy of probes hiding it. You'll dig up every last one, and anyone who wants a share can pay you for the privilege." + "\n\n" + b("You have become Wario. (Perk gained: The Gold King.)"); },
            appearance: "You aren't wearing his look anymore; the look is Wario now, and anyone who meets the moustache, the belly, and the whole of it knows exactly who's in charge.",
            remove: "The petulance leaves first, then the width, the whole loud gold presence sagging like a punctured money bag. What's left behind is Steele: a little less royal, a little less wide, and a king's moustache back on a regular face."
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
        done: "Golden fur scattered with soft black spots, a round face that can't manage stern however hard you try, small ears perked, and a build that fills a doorway with warmth. You wave at the mirror before you can stop yourself. It's still Steele waving back, softer and readier than before, and already wondering where the snacks are kept.",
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
        done: "Red-orange fur, a cream muzzle and chest, a cream tip on a long fluffy tail, green half-lidded eyes, and an easy lean against the bulkhead that says 'angle' without saying anything at all. The reflection looks like it already knows three ways out of any deal and is saving a fourth for later. It's still Steele behind the smirk, sharper than before and a lot easier.",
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
                lockDialogue: ["Free? Carrots, nobody does anything for free. Not even you.","Sweet gesture. Terrible margins. Pass."],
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
        done: "Dark grey fur, broad curved horns, a heavy brow and a low, flat gaze, and a build that fills the room without apologising for it. The reflection does not smile. It looks at you as though you are four minutes late. Steele is still in there somewhere, colder now, and already composing a memo.",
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
                lockDialogue: ["This is not a game, Steele. File it properly or don't do it at all.","No tricks. By the book, or not at all."],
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
            25: "You start noticing tardiness the way other people notice smells: the officer ninety seconds late, the report filed without a cover sheet. It grates. It never used to.",
            50: "More and more, the order lands before your own thoughts do, and it never asks for permission. Some choices simply feel like wasted briefings now, like owing anyone anything. " + b("(Sneaky options may be locked from here on.)"),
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
        offer: ["You look like you could use a big pal. I'm good at being big."],
        accept: ["Alright. We do it together. That's easier."],
        decline: ["Okay. No hard feelings. I'll be nearby if something needs moving."],
        dose: {"low":["More serum? Sure. The body knows the drill.","Huh. Tingly. That's the good kind of thing, right?"],"high":["Yep. Bigger. That seems right.","Look at that horn. Good for doors."],"final":["All done. Don't need more when the job fits already.","Nope, that's enough. Any more and we don't fit through doors."]},
        appearance: {"low":["I'm in the back of your head now. I mostly check whether people are bothering you.","Big quiet guy in your head, checking the exits. Don't mind me."],"high":["Funny thing: your shoulders have started answering before your mouth does.","You keep standing between people and the door. That habit's from me. Sorry. Kinda."]},
        removed: ["Nope. I'll back off. You said so.","Bye, pal. Lift with your legs."],
        combatStart: {"low":["I hit the loud one first. You point.","Two guys. Maybe three. I lost count. Doesn't matter.","Hey! You! Yeah, you. Bad idea."],"high":["They look mean. Good; then I don't have to feel bad about the wall.","Big guy goes first. That's me. Well. Us."],"final":["Stay behind me. I got the front.","Nobody gets past. That's the whole plan."]},
        combatWin: {"low":["We won. Is everybody we like still standing?","Ha! They bounced off. Things bounce off us."],"high":["That thing's handled. Now we go see who needs a hand up.","Good fight. Nobody small got hurt. That's the important thing."]},
        combatLoss: ["That hurt. Give me a second. Then we go again.","Ow. The floor's harder than it looks. Okay. Up."],
        sleep: ["Sleep. I'll sit by the door.","Lights off. I'm counting the crew. One... two... I'll start over."],
        fly: {"low":["Keep the ship level. I don't like it when the floor is sideways.","Is this button the fast one? Don't touch the fast one."],"high":["Up high is fine. More room for elbows.","Stars look like little lights on a dashboard. I like 'em."]},
        nightShift: ["I fixed the rattling panel last night. It was talking too much.","Somebody's boots were in the hall. I lined 'em up. Felt nice.","Fridge door was open. I closed it. Then I ate a sandwich. Then I closed it again."],
        resisted: ["You can say no. I'm your pal, not your boss.","Okay, okay. Hands off the thinking stuff. Got it.","Sorry, pal. Big hands. I'll keep 'em out of your head."],
        outfitNudge: ["Put the plate on. It makes your chest feel safer.","Gauntlets too. Punching stuff works better with manners on your hands."],
        lockDialogue: ["Let 'em go? Boss never said let 'em go.","Nah. We don't do favors. Favors are for guys who lost.","Hugging it out ain't a plan. Hitting is a plan."],
        lockOutfit: ["Keep the gear. It's ours for the rough parts.","Plate stays on. Things hit us. Plate helps."],
        pushBack: ["Okay. I'll give you space. Just don't go somewhere dumb alone.","Backing up. Slowly. Big guys back up slow."],
        vr: ["VR thing? Fine. I'll be the big quiet guy in the corner.","Huh. Didn't know you could download a pal. Neat."],
        assert: {"low":["Easy. Hide is just hide. You're okay.","Thicker hide. Good. Now pokey things don't count."],"high":["There. You feel sturdier now, right?","Bigger hands. Better for holding doors shut."],"final":["That's it. Rocksteady-sized."]},
        warn: ["We're getting close to being the same person. If that scares you, stop now.","Pal, listen. One more night and I don't know where you stop. Say the word and I leave."]
      }
    },
    milestones: { 25: "You begin choosing the stoutest chair without thinking. The habit is not yours.", 50: "A soft choice now feels like leaving a door unlocked: sooner or later somebody's gonna walk through it. (Selfless options may be locked from here on.)", 75: "You wake with plate and gauntlets laid out in a careful little pile. (Night shifts can now dress you.)" },
    vrText: "The headset drops you into a dockside warehouse that smells like engine oil and cold pizza. For hours you live a big guy's day: the long stakeout, the plan you don't really follow, the partner whose bad joke you laugh at anyway because he needs somebody to. Every time something heavy comes through the door, the program teaches your shoulders to get there first. Thinking is slow in here, but it is honest. When the visor comes off, someone large settles in behind your eyes and asks, quietly, if everybody's okay.",
    assertText: "You sleep hard and dream of standing in a doorway that something keeps pushing on. A thick, simple certainty leans out from behind your ribs, and your body widens a little to make room for it, like a coat let out at the seams.",
    nightShiftText: "You surface once in the dark, sitting on the floor outside a crewmate's door with your back against it and a wrench in your lap. You don't remember deciding to guard anything. The hallway just seemed like the thing that needed watching.",
    restText: "You sleep like a dropped crate and dream of a loading dock at dawn, counting boxes with a partner who keeps losing count, and you not minding at all.",
    resistText: "In the middle of the night a big, clumsy hand starts moving your thoughts around like furniture. You shove back. It stops right away, mumbles something that might be sorry, and backs into a corner.",
    warnText: "You wake up already counting the crew on your fingers, and you get to the end of the count before you remember which name goes on you. Somebody in your head calls you pal. For a long moment you can't tell if he means you or himself.",
    final: { perk: "The Bruiser", perkTip: "You have become Rocksteady: a loyal, blunt rhino bruiser. Soft choices no longer fit. +2 Physique, +2 Willpower.", stats: { physiqueRaw: 2, willpowerRaw: 2 }, personality: 30, text: function (pc) { return "You wake up on the floor next to the bunk, because the bunk creaked and you didn't trust it. Your back is against the cabin door. That part you did on purpose, sometime in the night, without asking yourself first.\n\nGetting up takes a while. There is a lot of you to get up. Grey hide folds at the elbows, the horn on your nose clips the edge of the shelf, and the shelf loses. You don't go looking for the voice that used to grumble behind your thoughts, because there's nothing left to look for. Its slow, stubborn way of thinking is just the way you think now. A problem is a thing. A thing gets hit, or moved, or sat on until it quits.\n\nYou count the crew through the walls by sound. You lose count at three and start over, and you don't mind starting over. " + pc.short + " Steele is a name on the ship's papers, and you'll sign it when somebody makes you. Mostly you'd rather stand in the doorway." + "\n\n" + b("You have become Rocksteady. (Perk gained: The Bruiser.)"); }, appearance: "Rocksteady is no longer a look you wear; the grey hide, horn, and immovable stance are simply you.", remove: "The simple certainty eases away, leaving Steele in thick grey hide with an odd ache to make sure everyone got home." },
    takeover: [
            function () { return "Bunk's too small. I sleep sitting up against the door instead, and when I wake my neck is stiff and everything is fine.\n\nThe guy's memories come in like a pile of boxes somebody dumped off a truck. I go through them slow. Box one: a dead dad with a lot of money. Box two: a cousin who wants the money and smiles too much. I don't like him already. Box three: probes, scattered all over, and finding them gets you the money. Box four: this ship. Box five: the crew. I open box five twice, to be sure.\n\nPlans are not my thing. Plans are for the partner, and I don't got one here yet, so I keep it simple. Chest plate on. Gauntlets on. I go door to door and knock until every crew member answers, and I make each one say their name so I can count right. Then I go stand in the airlock doorway with my arms folded. If the cousin shows up, he can talk to the horn."; },
            function () { return "Couple weeks now. Maybe more. I stopped counting days and kept counting crew, which matters more.\n\nStuff that's different: the ship has a guy in every doorway, and the guy is me. Nobody walks the docks alone anymore. When a merchant tries to short us, I lean on his counter until it bends, and the price fixes itself. The cousin sent a nasty message once. I put my fist through the screen it was on. The crew said that was a bad idea, and then they bought a new screen and laughed about it all night, so I think it was a good idea.\n\nThe probes still get found. Somebody smarter reads the map, I carry whatever's heavy, and nobody I'm counting gets left on a planet. Strangers can find their own ride.\n\nThe other guy used to talk sometimes, real quiet, like a radio in the next room. I don't hear the radio no more. I check the door locks every night anyway. Old habit. Mine now."; }
        ]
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
        offer: ["Hey! You look like somebody who needs a party in their bones.","Seriously, buddy, those tusks deserve a soundtrack. Let me ride along?"],
        accept: ["Yes! You bring the ship; I bring the volume.","Woo! Somebody find me a speaker. We're gonna need a bigger speaker."],
        decline: ["Aw, okay. Save me a seat anyway."],
        dose: {"low":["Another dose? Pass it over!","Ooh, that one's fizzy. Do it again!"],"high":["Now that is a look worth cheering for!","Mohawk's coming in purple. Stylish AND aerodynamic!"],"final":["Last one? Then celebrate it properly.","That's the last one? Cue the confetti! We don't have confetti. Cue the napkins!"]},
        appearance: {"low":["I'm already setting tables in the back of your mind.","Somebody in your head is humming. It's me. I'm the somebody."],"high":["Your first thought is becoming 'who has not eaten?' That's excellent.","You've started tapping out drum fills on every flat surface you pass."]},
        removed: ["No worries, buddy. Your head, your rules.","Aw. Party's over. Take some leftovers, okay?"],
        combatStart: {"low":["Music up! Let's make this a good fight.","Is that a buffet behind them? Fight faster.","A whole group of them? More dance partners!"],"high":["I call the big one. It looks fun.","Drop the beat! They're the dance floor!"],"final":["Everybody ready? Then everybody goes!","Last song of the night, buddy. Let's make it loud."]},
        combatWin: {"low":["Ha! Victory snack after this.","Woo! Group hug! Not them. Well, maybe them."],"high":["Ooh, they dropped something. Is it food? Tell me it's food.","Encore! No? Fine. Snacks, then."]},
        combatLoss: ["Ow! Fine, floor. You made your point.","That's a bruise. Bruises heal. Fries help.","Okay, they won the song. We win the album."],
        sleep: ["Nap time. Dream loud.","Lights out. I'll keep the music real quiet. Like, a seven.","Snooze hard, buddy. I'll dream up a breakfast menu."],
        fly: {"low":["Flying is dancing with a bigger floor.","Can we get a disco ball for the cockpit? Asking for us.","Bump the bass and the throttle, buddy. Same button, right?"],"high":["Punch it! The stars can come to our party.","Look at all those stars! Party lights for a whole galaxy!"]},
        nightShift: ["I ran the galley last night. There are leftovers, and they are calling you.","I reorganized the fridge. By flavor. It's genius, trust me.","There may have been a midnight cook-off. I won. I was the only contestant."],
        resisted: ["You can stop me. I don't want the fun without you.","Okay, okay, no dancing. I'll just tap my foot."],
        outfitNudge: ["Wear the vest; it makes entrances louder.","Armbands! They sparkle when you swing.","Those armbands are lonely in the pack. Let 'em out to party."],
        lockDialogue: ["No. We leave room at the table, even for jerks.","Nah, buddy. Kicking him won't make the party better.","Nope! Nobody gets kicked out of the party for losing a dance-off."],
        lockOutfit: ["Keep it on. The outfit says you showed up ready.","Vest stays! It's got pockets for snacks."],
        pushBack: ["Got it. I'll turn the music down.","Turning it down. Way down. Whisper volume."],
        vr: ["VR party? I'm in. You fly; I pick the playlist.","A party in a headset? Who invented this? I want to hug them."],
        assert: {"low":["No panic. New bristles, same you.","Tusks! You can open a can with those. I checked."],"high":["Look at that bounce! That's the good stuff.","Bigger belly, bigger laugh. That's science."],"final":["Ta-da! Full Bebop."]},
        warn: ["Before this gets permanent, tell me if you want the music to stop.","Hey. Real talk, buddy. Last song before it's my party for good. Wanna slip out before the lights come up?"]
      }
    },
    milestones: { 25: "You catch yourself judging a room by whether it could fit one more chair. The thought is not yours.", 50: "A cruel choice now feels like clearing plates before anyone has eaten. (Cruel options may be locked from here on.)", 75: "You wake in the vest with breakfast already warming in the galley. (Night shifts can now dress you.)" },
    vrText: "The program opens on a rooftop party where the music is too loud to think over, which, the program suggests, is the point. You spend the day as a warthog who never walks into a room when he can arrive in one: a tackle at noon, a feast at dusk, a stranger pulled onto the dance floor before they can say no. Every fight ends at a table, and every table has one more chair than it needs. You're drumming on the visor before it's even off. Somebody behind your eyes is already humming along, offbeat on purpose.",
    assertText: "You toss and turn to a bassline nobody else can hear. Something big and joyful shoulders its way out from under your ribs, and your whole outline gives a little, like a crowd making room for a guy who is definitely going to dance.",
    nightShiftText: "Morning finds crumbs on the console, an empty pan in the galley sink and a playlist titled BREAKFAST BANGERS queued on the comms. You have a hazy memory of laughing at a joke you told yourself.",
    restText: "You dream of a banquet that never runs out of courses, every plate arriving with a drum fill, and you saving the last spring roll for somebody who hasn't shown up yet.",
    resistText: "Halfway through the night something grabs your thoughts by both hands and tries to spin them across a dance floor. You dig your heels in. It lets go with a big laugh and a cheerful 'your loss, buddy,' and wanders off to find the snacks.",
    warnText: "You wake up grinning at the ceiling, halfway into a victory whoop, with a mouth that remembers a meal you never ate. When someone calls your name down the corridor, you wait for somebody else to answer it.",
    final: { perk: "The Party Brawler", perkTip: "You have become Bebop: a huge, bristly brawler who turns every challenge into a celebration. Cruel choices are beneath you. +2 Physique, +1 Reflexes.", stats: { physiqueRaw: 2, reflexesRaw: 1 }, personality: -30, text: function (pc) { return "You wake up humming. The tune was already going when you surfaced, a fat bassline nobody taught you, and your foot is tapping it against the bunk frame hard enough to rattle the shelf.\n\nThat's the first sign. The second is the mirror: purple mohawk flattened on one side from the pillow, tusks curling out of a grin you didn't decide to make, bristles everywhere. You wait for the other voice to crack a joke about it, the way it always did. Nothing. The joke just shows up in your own mouth, and you laugh at it, out loud, alone, and it's funny.\n\nThere's no seam anymore between you and the big guy who wanted to throw a party for every small win. You want to throw one right now. Something in the galley smells like toast, and your whole body swings toward it like a compass needle.\n\n" + pc.short + " Steele is still on the ship's papers, a name you'll happily write on the guest list. The party is yours." + "\n\n" + b("You have become Bebop. (Perk gained: The Party Brawler.)"); }, appearance: "Bebop’s tusks, bristles, and buoyant bulk are not a costume any longer; they are you arriving loudly.", remove: "The party quiets, leaving Steele bristly and hungry for company." },
    takeover: [
            function () { return "First thing I notice: I'm starving. Second thing: this isn't my bunk, and also it is.\n\nThe other guy's life drops into my head like somebody cranked the volume on a station I never tuned in. Money from a rich dad, like a giant pile of it, waiting at the end of a scavenger hunt. A cousin who wants the pile and has the face of a guy who never once enjoyed a sandwich. Probes, all over the galaxy, which, okay, scavenger hunt, I love those. A ship. A crew. People who live here and eat here.\n\nI roll out, put on the vest, snap the armbands, and hit the galley before the bridge, because priorities. I make enough pancakes for everybody plus two, in case somebody new shows up. I knock on every door with a spatula and yell that breakfast is a crew meeting now. Somebody grumbles. Great. Grumblers get extra syrup. The bridge can have me once the plates are clean."; },
            function () { return "Couple of weeks in, the ship's got a soundtrack. The speakers in the corridors were always there; turns out nobody ever used them. Now there's a song for docking, a song for liftoff, and a real loud song for when we pull another probe out of the dirt.\n\nThe crew eats together. Every night. That wasn't a rule, it just happened, because I cook too much and nobody wants to be the one who lets food go cold. Fights still happen out on the frontier. I go in first, shoulder down, and I make it sound like fun so nobody freezes up. Afterward everybody comes back to the galley with their bruises and their stories, and we compare.\n\nThe cousin? He's a guy who'd skip dessert to win an argument. We'll beat him to the money the honest way, loud, and he can watch.\n\nI used to hear the other guy now and then, a little worried voice under the music. These days the music's louder. I hope he likes the song."; }
        ]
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
      locks: { hard: true },
      lines: {
        offer: ["Behold! A contender with potential."],
        accept: ["Excellent. We make an entrance, then we win.","Wise. History favors those who sign with champions."],
        decline: ["A shame, but every champion chooses the ring."],
        dose: {"low":["Another dose? Ring the bell!","Round two! The crowd demands it!"],"high":["Magnificent. The crowd would lose its mind.","Behold the stripes! The cameras will fight over us."],"final":["The finale is ours to carry.","The final transformation! Hold for applause. Longer. Longer."]},
        appearance: {"low":["A fanfare has started behind your thoughts.","Somewhere in your head, a crowd is clearing its throat."],"high":["You keep rehearsing the victory pose before the contest begins.","You've started bowing slightly whenever a door opens for you."]},
        removed: ["Withdraw if you wish. A champion does not steal applause.","The show ends. Remember: they cheered for us, once."],
        combatStart: {"low":["Make space! The main event is starting.","In this corner: us. In that corner: soon-to-be-sorry.","Behold, challengers! Your doom, in stripes!"],"high":["I will take the center; you take whatever looks dramatic.","Ladies, gentlemen, assorted aliens: witness!"],"final":["No cheap shots. We win where everyone can see.","Lights up. Let the main event begin."]},
        combatWin: {"low":["Raise the belt! That was art.","Flawless! Tell the announcer to say it twice."],"high":["And the crowd goes wild! Somebody find our good side.","Victory pose. No, the other one. Yes. Perfect."]},
        combatLoss: ["A stumble, not a defeat. Reset the scene.","Every great comeback needs a tragic second act.","The crowd loves an underdog. Briefly. Get up."],
        sleep: ["Curtain down for a few hours.","A champion rests between bouts. Wake me for the encore.","Dream of trophies. I always do."],
        fly: {"low":["The cockpit is a flying arena.","Bank left! Give the cameras our profile."],"high":["Higher! Let the whole sky be our audience.","Stars! An audience of billions, every one of them watching us."]},
        nightShift: ["I polished the belt while you slept. It needed stage light.","I rehearsed our entrance in the corridor. The vents loved it.","I signed autographs for the maintenance drones. They were very appreciative."],
        resisted: ["Your choice. I will not boo you for it.","Very well. I yield the spotlight. Temporarily.","Ah. A contender with a backbone. I approve, grudgingly."],
        outfitNudge: ["Wear the wraps. Every champion needs a silhouette.","The belt completes the picture."],
        lockDialogue: ["Let their pride survive; we have won enough.","No gloating over the fallen. The crowd hates a sore winner.","A true champion helps the challenger up. The cameras adore it."],
        lockOutfit: ["The costume stays. It has a show to finish.","The wraps stay. Wardrobe changes are for intermission."],
        pushBack: ["I hear you. Take the stage back.","Stepping out of the ring. You have the floor."],
        vr: ["VR? Splendid. Cue the entrance music.","A virtual debut! I trust the lighting rig is adequate."],
        assert: {"low":["Stripes are an upgrade, not an emergency.","Bigger arms. Better flex. The math is simple."],"high":["Now that is championship posture.","Look at that silhouette. Even the mirror wants an autograph."],"final":["Tiny Tiger, full roar, no understudy."]},
        warn: ["If you want out, say so before the applause becomes yours.","This is the final bell, contender. Walk out now if you want your own name on the poster."]
      }
    },
    milestones: { 25: "You start choosing doorways for their dramatic framing, an alien reflex that makes ordinary corridors feel like wings.", 50: "A joke at someone else’s expense now feels like wasting the audience. (Cruel options may be locked from here on.)", 75: "At dawn you find the wraps knotted in a champion’s showman style and the belt angled for maximum effect. (Night shifts can now dress you.)" },
    vrText: "The headset fades in on a roaring arena, banners snapping overhead, and you stride out of the tunnel as a striped giant the crowd already loves. The program runs you through a champion's whole day: the warm-up flex, the entrance timed to the drums, the bout won with a flourish nobody in the back row could miss. Between rounds it teaches you to hear applause like a tide, something you ride and never beg for. When the lights go down and the visor lifts, a voice behind your eyes clears its throat as if a microphone just switched on.",
    assertText: "You dream you're standing in a spotlight slightly too big for you. Somewhere under the dream a showman's pride stretches into the empty space, and your body bulks and broadens until it fills the light properly.",
    nightShiftText: "You come to in the cargo bay at some ungodly hour, mid-pose, one fist raised to an audience of crates. There's a faint memory of announcing yourself to the cargo, and the cargo, apparently, going wild.",
    restText: "You sleep and dream of a title belt being buckled around your waist in front of a hundred thousand screaming fans, the gold cold against your stripes.",
    resistText: "Around midnight a big striped paw reaches into your thoughts to arrange them into a better pose. You shove it out of frame. It retreats with a theatrical bow, as though stepping back had been its idea all along.",
    warnText: "You wake to the echo of a ring announcer calling a name, and you're on your feet with both arms raised before you remember the name wasn't yours. The bunk room is silent. You can't tell which of you is waiting for the cheer.",
    final: { perk: "The Champion", perkTip: "You have become Tiny Tiger: a striped champion who treats every fight as a main event. Cruel choices are beneath the champion. +2 Physique, +2 Reflexes.", stats: { physiqueRaw: 2, reflexesRaw: 2 }, personality: 30, text: function (pc) { return "You wake up to applause. It takes a moment to place it: the air recycler, kicking on with a long rushing hiss, and your sleeping mind turned it into a stadium crowd.\n\nYou decide to accept the ovation anyway.\n\nThe bunk is too small for a body like this, broad striped shoulders hanging off both edges and a tail draped down to the deck. Somewhere in the night the last little difference between you and the champion stopped mattering. The voice that used to narrate your fights from the back of your skull, all flourishes and capital letters, has gone quiet, because you're the one doing the narrating now. You flex at the mirror. The mirror concedes, as is traditional.\n\nThere's a ship out there, a crew, a whole galaxy full of matches nobody has booked yet. " + pc.short + " Steele will appear on the fight card as a former title, in very small print. The main event is you." + "\n\n" + b("You have become Tiny Tiger. (Perk gained: The Champion.)"); }, appearance: "Tiny Tiger is no costume: orange stripes, fangs, and a grin built for the final bell have taken residence in you.", remove: "The applause fades out of your thoughts, leaving Steele striped and unsettled by how quiet a room can become." },
    takeover: [
            function () { return "I wake up and immediately check the lighting. Terrible. Flat, grey, zero drama. This is a crime against entrances, and I will be pressing charges.\n\nThe previous tenant left a whole career in here for me to read, so I read it while I wrap my hands. A father who was a legend in his own arena and left the purse to whoever wins the tournament. A cousin who thinks the title shot is his by birthright. Pathetic. Birthright is for people who can't win. Probes scattered across the frontier like trophies on a dozen pedestals. A ship. A crew, who are clearly my entourage, even if nobody has told them yet.\n\nI cinch the belt, angle it to catch what little light there is, and walk the corridor to the bridge slowly enough for everyone to notice. At the door I stop, spread my arms, and announce myself. The crew stares. Good. Staring is how it starts. By lunch I want the bridge lights redone in gold."; },
            function () { return "Weeks into my reign, the ship has a proper entrance. Gold strip lighting along the boarding ramp, a horn blast the crew pretends to hate, and a dramatic pause at the bottom that everyone waits out without being asked.\n\nThe probes are this season's prize belts. Every time we pull one, I hoist it over my head for the cheering, then hand it to whoever did the real digging so they can hold it up too. A champion shares the ring. That is not softness; the crowd simply adores a gracious winner, and the crowd is never wrong.\n\nThe cousin keeps issuing challenges through lawyers. I have challenged him back to an actual bout, live, any venue he likes. He has not replied. Cowardice noted, in writing, on the bridge whiteboard.\n\nSomewhere behind the spotlight there used to be a nervous little voice asking whether all this was necessary. I haven't heard it in a while. Maybe it finally found a seat in the stands."; }
        ]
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
        offer: ["You carry the outline. Discipline can supply the rest."],
        accept: ["Proceed. Do not mistake consent for weakness."],
        decline: ["Then keep your imperfect peace."],
        dose: {"low":["Again. Precision is learned through repetition.","Hold still. A form taken in haste is a form taken badly."],"high":["Closer. The body is beginning to obey.","The rosettes darken. Good. Clarity has a color."],"final":["Enough. The form is complete.","No more. The rest must be earned, not swallowed."]},
        appearance: {"low":["A second judgment now watches every movement.","Something in you now counts every step, and finds most of them wasteful."],"high":["Your hands select the efficient answer before you approve it.","You have begun noticing the weak point in every stance around you."]},
        removed: ["Withdraw. I will not drag you into my grievance.","Go, then. I have been abandoned by better."],
        combatStart: {"low":["Observe. Then end it.","Weight on the balls of the feet. Wait for the pivot.","Feet planted. Let them come to the claws."],"high":["They telegraph everything. Do not waste the opening.","Breathe out on the strike. Not before."],"final":["Fight cleanly; mastery needs no spectacle.","Begin. I have waited long enough for worthy opponents."]},
        combatWin: {"low":["Correct. Remember why it worked.","Clean. The master would never have admitted it."],"high":["Adequate. A master would have finished it two strikes sooner.","Bow to them. Their weakness was a lesson."]},
        combatLoss: ["Failure is information. Stand.","Rise. Pain is a teacher who does not lie."],
        sleep: ["Sleep. Stillness is training too.","Rest the body. The discipline does not sleep."],
        fly: {"low":["Keep the craft balanced. Compromise is not collapse.","Small corrections. Overcorrection is panic in disguise."],"high":["Altitude exposes careless movement.","Above the clouds, nothing interrupts the practice."]},
        nightShift: ["I corrected your stance in the night.","Your left foot drifts outward. I fixed it. Twice.","Five hundred strikes in the cargo bay. The bulkhead has opinions now."],
        resisted: ["You may refuse. I know what refusal costs.","So. You have some spine. Keep it straight.","Hm. Your guard was up. For once."],
        outfitNudge: ["Wear the leathers. Loose cloth gives an opponent something to hold.","Bands on. Your hands should remember their work."],
        lockDialogue: ["Mercy can be exact. Do not confuse it with surrender.","No. Humiliating the defeated is how exiles are made.","Leave him his dignity. I know what it costs to lose it."],
        lockOutfit: ["Leave the gear. It is a discipline, not decoration.","Wear the bands. Discipline is not optional."],
        pushBack: ["I will recede. Do not call that forgiveness.","I step back. Do not expect me to step away."],
        vr: ["The program is merely another cage with better scenery.","A machine that teaches the forms. The master would have been appalled. Good."],
        assert: {"low":["Breathe. The change is physical, nothing more.","The tail balances you now. Stop fighting it."],"high":["Your center has found its line.","Your shoulders have learned to wait. Excellent."],"final":["The snow leopard stands where it chooses."]},
        warn: ["We are near the point where my voice becomes yours. Choose carefully.","One more night and there will be no student left, only the master. If you want to remain yourself, choose now. I will not beg."]
      }
    },
    milestones: { 25: "You begin cataloguing every room’s exits and blind angles, a discipline that arrives before conscious thought.", 50: "Generosity begins to feel like an unguarded opening. (Selfless options may be locked from here on.)", 75: "You wake with the leathers folded beside the bunk, bands aligned precisely beside them. (Night shifts can now dress you.)" },
    vrText: "The program sets you in a stone courtyard high above the clouds, snow drifting onto steps worn smooth by twenty years of feet. You live the exile's day from the inside: a thousand strikes before breakfast, every stance corrected until it is flawless, every flawless stance met by a master who will not say the word. The program never pretends the discipline heals anything. It only teaches you to carry a grievance so well balanced it never spills. When you lift the visor, a cold patience sits down behind your eyes and begins, silently, to count your breaths.",
    assertText: "You sleep poorly, limbs twitching through drills you never learned. A coiled, exacting sense of self pushes outward along your spine, and your body tightens around it like a stance being corrected one degree at a time.",
    nightShiftText: "You wake on the cargo floor in a low horse stance, thighs burning, with no idea how long you've held it. The deck plating by your feet is scored with neat, deliberate claw marks, as if someone had been keeping count.",
    restText: "You dream of a long stair cut into a mountain, a thousand steps of ice, and a door at the top that stays shut no matter how perfectly you climb.",
    resistText: "Deep in the night a precise, cold pressure begins straightening your thoughts into lines. You strike it away. It withdraws without hurry, the way a master steps back from a student not yet worth correcting.",
    warnText: "You wake with your jaw clenched around an old injustice you never suffered, the memory of a master's turned back as sharp as a fresh cut. Your hands are already raised in guard. For a long moment you cannot say whose grievance just woke up in your bunk.",
    final: { perk: "The Iron Monsoon", perkTip: "You have become Tai Lung: a proud snow leopard master whose discipline has become identity. Selfless choices no longer fit. +3 Physique, +2 Reflexes.", stats: { physiqueRaw: 3, reflexesRaw: 2 }, personality: 30, text: function (pc) { return "You wake already in a fighting crouch on the deck beside the bunk, weight over the balls of your feet, claws half out. Nothing in the cabin is attacking you. You straighten slowly, a little ashamed of the reflex, and then not ashamed at all.\n\nThe voice that used to correct your stance is gone. There is nothing left for it to correct. Its discipline sits in every joint now: the precise turn of the wrist, the breath counted to four, the old cold anger kept folded away like a blade in oiled cloth. The rosettes along your forearms catch the cabin light. The snow leopard in the mirror looks back without blinking.\n\nA father's fortune, held back until you prove yourself worthy by someone else's measure. You know that story. You have lived it once already, and you will not kneel to it twice. You will take what is owed by being undeniable.\n\n" + pc.short + " Steele is a name in someone else's ledger now." + "\n\n" + b("You have become Tai Lung. (Perk gained: The Iron Monsoon.)"); }, appearance: "Tai Lung’s poise has replaced the disguise: grey-white fur, amber stare, and the stillness of a practiced strike are yours.", remove: "The cold discipline retreats by degrees, leaving Steele wary of every careless motion." },
    takeover: [
            function () { return "Five hundred strikes before the ship's lights come up. The cabin is too narrow for the full form, so I shorten it. A master adapts. Then I sit, breathe, and allow Steele's memories to approach one at a time, like students who have not yet earned the right to speak.\n\nA father who built an empire and chose not to hand it over. Instead, a test: find the probes, prove yourself. I know the shape of that cage. A cousin who believes the prize is his by blood. I know his kind as well; they never trained a day for what they expect to be given. A ship. A crew grown lax under a captain who asked nicely.\n\nI dress in the leathers, bind the hand-bands tight, and walk the ship once in silence, noting every slouch and every unsecured locker. On the bridge I give three instructions, each exactly once. Nobody asks me to repeat them. The prize was withheld from me before. It will not be withheld again."; },
            function () { return "Weeks have passed. The crew rises when I rise, and the cargo bay has become a training floor. Nobody was ordered to join the morning forms. They began appearing anyway, one at a time, standing at the back and copying badly. I correct them. Precisely. They improve.\n\nI do not give charity. The frontier is full of beggars and liars, and every one of them would spend us down to the last credit. What I give my crew is harder and worth more: the skill to stand without needing anyone's pity.\n\nThe probes fall to us one after another. The cousin sent lawyers, then hired fighters. The fighters left on stretchers, and I sent back a short note thanking him for the practice.\n\nSteele's voice used to rise when I was harsh, a thin plea for gentleness. It has stopped. I did not silence it. It simply lost the argument, as untrained things do, and I no longer listen for it."; }
        ]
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
      locks: { hard: true },
      lines: {
        offer: ["You have presence. It only needs cultivation."],
        accept: ["Very good. Let us make the crew feel represented."],
        decline: ["Of course. Consent is the foundation of public confidence."],
        dose: {"low":["Another dose? We proceed only if the public interest is served.","A modest adjustment. Nobody likes a sudden rebrand."],"high":["There: dignified, persuasive, entirely presentable.","The mane is magnificent. Practically a campaign promise in itself."],"final":["The campaign has concluded successfully.","No further doses necessary. The mandate is clear."]},
        appearance: {"low":["A cordial voice begins drafting statements behind your thoughts.","You notice yourself silently thanking the crew for their service."],"high":["You now notice which faces require reassurance, and which require management.","You catch yourself rehearsing small talk before entering a room."]},
        removed: ["Naturally. I shall respect the boundary.","I accept the decision gracefully. Do remember me fondly."],
        combatStart: {"low":["Maintain order. Preferably with witnesses.","Smile first. It confuses hostile parties."],"high":["A calm word first; force looks dreadful in the minutes.","Let us resolve this decisively and issue a statement afterward."],"final":["Win without humiliating them. It photographs better.","Very well. Lights, cameras, decisive leadership."]},
        combatWin: {"low":["A civic success. Let us thank the staff.","Order restored. Someone draft the press release."],"high":["Splendid. Let the record show that we were provoked.","A firm, measured response. The polls will reflect it."]},
        combatLoss: ["An unfortunate result. We will control the narrative after we stand.","A setback. We shall call it a strategic reassessment."],
        sleep: ["Rest. Tomorrow still has constituents.","Rest well. A leader is judged by his morning composure."],
        fly: {"low":["Gentle corrections on the controls; the ship is listening.","Smooth flight, smooth headlines."],"high":["From here, even a small promise carries.","Up here the ship feels like a well-run city: quiet, orderly, content."]},
        nightShift: ["I handled several messages while you slept. They were becoming anxious.","I took the liberty of approving the crew's requests. Most of them."],
        resisted: ["You remain free to decline. I insist on that for the record.","Your objection is noted. Sincerely."],
        outfitNudge: ["The coat supplies necessary gravitas.","Wear the chain; symbols save so much explanation."],
        lockDialogue: ["No. Public safety cannot be served by needless cruelty.","No. Cruelty plays terribly with every demographic."],
        lockOutfit: ["The regalia remains; continuity reassures people.","The coat remains. Image is infrastructure."],
        pushBack: ["Understood. I will leave you the room.","I shall step out of the spotlight for a while."],
        vr: ["A virtual introduction? How modernly civic.","Ah, a virtual town hall. Delighted to make your acquaintance."],
        assert: {"low":["No alarm. A new mane is not a scandal.","A broader chest. Excellent for podiums."],"high":["That is a posture voters trust.","That mane catches every light. People will remember us."],"final":["Mayor Lionheart, in full and favorable light."]},
        warn: ["Before the office becomes you, decide whether you still want the office.","We are near the final vote, my friend. If you would prefer your own name on the ballot, say so before the polls close."]
      }
    },
    milestones: { 25: "You instinctively sort conversations into public promises, private liabilities, and people who need reassurance.", 50: "A reckless choice begins to feel like a scandal waiting to happen. (Cruel options may be locked from here on.)", 75: "The overcoat is hanging ready and the ceremonial chain rests squarely at your throat. (Night shifts can now dress you.)" },
    vrText: "The headset opens on a sunlit city hall, all marble and microphones, and you spend the day as its mayor: ribbon cuttings, a hundred handshakes, a press conference where every answer is warm and none of them is quite complete. Between appointments the program lets you into the private office, where the smile comes off and the real arithmetic begins: who might panic, who must be shielded, what the city can survive learning. By evening you can say 'rest assured' and mean several things by it. When you lift the visor, a cultured voice behind your eyes thanks you, warmly, for your time.",
    assertText: "You sleep fitfully, rehearsing a speech you've never written. A confident, well-groomed sense of self straightens your spine from the inside, and your shoulders broaden as if fitting themselves to a podium.",
    nightShiftText: "You wake at your desk beside a cold mug of coffee and three drafted messages to the crew, each more reassuring than the last and none strictly accurate. You vaguely remember practicing a smile in the dark screen.",
    restText: "You dream of a ribbon-cutting in a city of every species, scissors gleaming and the crowd applauding, while a reporter in the back row asks the one question you'd rather not answer.",
    resistText: "Late in the night a smooth, courteous presence begins redrafting your thoughts into something more presentable. You refuse the edits. It withdraws graciously, with the faint air of a politician noting your objection for the record.",
    warnText: "You wake up composing a statement, voice already rich and reassuring, and you've reached 'my fellow citizens' before you think to ask who is speaking. The mane on the pillow is golden. For a long moment you can't tell whose office you've woken up in.",
    final: { perk: "The Mane of Office", perkTip: "You have become Mayor Lionheart: a golden civic leader whose polish conceals hard self-preservation. Cruel choices are beneath the office. +2 Willpower, +2 Physique.", stats: { willpowerRaw: 2, physiqueRaw: 2 }, personality: 30, text: function (pc) { return "You wake up and reach for a speech. There is no audience, only the cabin ceiling, but the words are already lined up in your throat in the correct order: reassurance first, then vision, then a gentle pivot away from anything awkward.\n\nThat is how you know it's done. The voice that once drafted your sentences has stopped drafting. It doesn't need to. Its instincts are yours: the warm handshake that measures grip strength, the smile held a half-second past comfortable, the quiet mental list of everyone who could embarrass you. The mirror shows a golden lion with a mane worth photographing, and you turn your good side to it without thinking.\n\nThe ship is your office now, the crew your constituents, the probes your infrastructure programme. Somewhere in the paperwork " + pc.short + " Steele is still listed, the way a predecessor's name stays on a plaque in the lobby. Nobody reads plaques. You will see to it that nobody starts." + "\n\n" + b("You have become Mayor Lionheart. (Perk gained: The Mane of Office.)"); }, appearance: "Mayor Lionheart’s golden mane and public smile are now inseparable from your own guarded authority.", remove: "The cultivated warmth empties from the cabin, leaving Steele gold-furred and abruptly without a prepared statement." },
    takeover: [
            function () { return "I wake to an unanswered inbox and a mane in disgraceful condition. The mane first. One cannot govern with bedhead.\n\nWhile I brush, I read the briefing Steele left behind in his own memories, and it is quite a file. A late father with an enormous estate, released only to the heir who recovers his scattered probes. A rival cousin with money, lawyers and a talent for bad press. A ship with a name on the hull. A crew who, from what I can tell, have never once received a proper status update.\n\nWell. That changes this morning.\n\nI put on the overcoat, settle the chain of office over my shoulders, and summon everyone to the galley for an all-hands. I tell them their concerns matter, which is true, and that I have a plan, which will be true by lunch. I thank each of them by name. Then I retire to the captain's quarters to make a list of which of them talk to reporters."; },
            function () { return "Weeks later, the ship holds briefings. Every morning at nine, coffee provided, minutes taken. Morale has never been higher, according to a survey I designed.\n\nWe do good work, and I make sure it is seen. A colony short on medical supplies receives a delivery and a photo opportunity. A probe pulled from a crater arrives with a press release about the late Victor Steele's vision. The cousin tried to paint me as an impostor on three news feeds. I answered with a charity gala. He has not recovered in the polls.\n\nThere are things I keep in a locked drawer, of course. Every administration has a drawer. The crew doesn't need to read it to be safe, and safety is what I promised them.\n\nSteele used to speak up in the late hours, a dissenting member of the council. He has gone quiet. I have him minuted as abstaining. The motion carries."; }
        ]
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
        offer: ["You have carried the outline long enough."],
        accept: ["Then settle. There is no need to hurry."],
        decline: ["Leave it, if you must. The sea does not argue with shore."],
        dose: {"low":["Another measure of time enters you.","Slowly. Stone is not made in an afternoon."],"high":["The weight has begun to recognize itself.","Your plates rise like a ridge from the sea floor."],"final":["The long change is finished."]},
        appearance: {"low":["A voice like bedrock lies beneath your thoughts."],"high":["You find urgency becoming smaller than the distances around it.","Small things no longer startle you. They pass, like weather."]},
        removed: ["You may resist. Tides do not take offense.","I return to the deep. The sea is patient with the shore."],
        combatStart: {"low":["Stand still. The young have made noise again.","They are loud. Loud things are brief."],"high":["Their violence is brief. Let it pass through stone.","Move slowly. Their speed will exhaust them."],"final":["Do not strike from anger; weather has none.","Rise. Let them learn what a coastline feels like."]},
        combatWin: {"low":["The surface is quieter now.","They are scattered. The tide returns to calm."],"high":["It is over. Leave the rubble for the moss.","Nothing more stands. Walk on."]},
        combatLoss: ["Even mountains are knocked down sometimes. Rise when the ground permits.","A wave breaks; the ocean remains. Stand."],
        sleep: ["Sleep. Deep water remembers the dark.","Rest. The sea floor keeps no hours."],
        fly: {"low":["Hold the controls gently; even a ship has a current.","This vessel is small and brave. Treat it gently."],"high":["The sky is merely another layer of water.","Between stars, the silence is almost deep enough."]},
        nightShift: ["While you slept, I listened to the hull settle.","I stood by the viewport. The void is a quiet ocean."],
        resisted: ["The boundary is yours. I will not erode it tonight.","As you wish. Stone waits."],
        outfitNudge: ["The mantle understands old shoulders.","The signet carries a small, patient light."],
        lockDialogue: ["Do not break what can be allowed to endure.","No. What is crushed for nothing returns as hatred."],
        lockOutfit: ["Leave it. A ridge does not remove itself.","The mantle stays. It has weathered worse than you."],
        pushBack: ["I will become distant again.","I sink beneath the surface for a while."],
        vr: ["The visor opens a shallow imitation of the deep."],
        assert: {"low":["Do not fear the plates. They are only history made visible.","Your hide hardens. It will outlast many storms."],"high":["Your weight has found the ground.","Heavier. Now the deck remembers where you stand."],"final":["Godzilla remains when the noise has gone."]},
        warn: ["Soon there may be no separate current for you to swim against. Step away if you choose.","The surface grows thin between us. One more tide and you will be the deep. If you wish to keep your shore, step back now."]
      }
    },
    milestones: { 25: "You measure moments against tides and epochs rather than schedules, an alien calm with the weight of a seabed.", 50: "Cruelty begins to feel small, frantic, and beneath notice. (Cruel options may be locked from here on.)", 75: "You wake beneath the mantle, signet cool against one massive claw. (Night shifts can now dress you.)" },
    vrText: "The program sinks you through black water into a trench older than any city, and for a long time there is nothing but pressure, the warmth of the vents and the slow thud of a heart the size of a room. Then it lets you rise: a back of jagged plates breaking the surface, a coastline small beneath your feet, sirens that sound like insects. The lesson is scale. Anger is too quick to matter; patience is simply the shape you are. When you take off the visor the cabin feels like a toy, and something enormous settles behind your eyes to wait.",
    assertText: "You sleep heavily, sinking. Something vast and unhurried presses up from the floor of your mind, the way magma lifts an island, and your body thickens and hardens to give it ground.",
    nightShiftText: "You wake standing in the dark cargo bay, utterly still, listening to the hull creak. Your memory of the night is mostly stillness and one long, rumbling breath, as if you'd been waiting for a tide.",
    restText: "You dream of sleeping at the bottom of the sea, the ocean folded over you like a blanket, while far above small bright ships pass and pass and do not matter.",
    resistText: "In the deepest part of the night a slow weight begins settling onto your thoughts, the way silt buries a shell. You heave against it. It recedes like water drawing back from a beach, unhurried and unoffended.",
    warnText: "You wake with the taste of salt and the memory of a burning harbor at your feet, and your first breath leaves you as a low rumble. The bunk seems far too small. For a long moment you cannot tell whether the thing waking is you or the thing that sleeps under the sea.",
    final: { perk: "The Titan", perkTip: "You have become Godzilla: an ancient, patient titan whose restraint is as immense as its force. Cruel choices are beneath you. +2 Physique, +2 Willpower.", stats: { physiqueRaw: 2, willpowerRaw: 2 }, personality: -30, text: function (pc) { return "You wake slowly, the way a seabed wakes when the tide turns: no single moment, only a long settling of weight.\n\nThe cabin is very small. You notice this without complaint. Most places are small. Your tail lies coiled across the deck, and the dorsal plates along your spine rest against the bulkhead, humming with a cold blue light that fades as you breathe out. There was a voice once, deep in your thoughts, older than you could hold. You listen for it now and hear only your own pulse, slow as a seasonal current. Its patience has finished sinking into you.\n\nThe engines tick and strain overhead. They are young. Everything here is young: the crew, the fortune, the quarrel with a cousin over who deserves it. You will see all of it through, at the pace things actually happen.\n\n" + pc.short + " Steele was a name the surface once called. You remember it the way you remember a coastline: fondly, and from below." + "\n\n" + b("You have become Godzilla. (Perk gained: The Titan.)"); }, appearance: "Godzilla stands in your place now, a charcoal titan whose stillness makes the cabin seem temporary.", remove: "Deep time recedes from Steele’s thoughts, leaving charcoal plates and an uncomfortable awareness of every hurried sound." },
    takeover: [
            function () { return "I wake, and do not move for some time.\n\nSteele's memories drift down to me like sediment through dark water, and I let each one settle before I look at it. A father, recently gone, who left a great hoard and a trail to it: probes laid across many worlds, each waiting to be found. A cousin who wants that hoard with the brief, bright hunger of a creature that will not live long. A ship. A crew, small and warm and quick, the way all crews are.\n\nNone of it is urgent. Urgency is what the young call fear.\n\nWhen I rise, the bunk frame groans and I steady it with one claw. I put on the mantle of plates, turn the signet so its blue fire faces inward, and walk to the bridge. The crew is arguing about a course. I listen until the argument wears itself smooth. Then I name the route that will still be right in a hundred years, and they take it."; },
            function () { return "Weeks pass. To me they are a handful of breaths, but the crew counts them, so I count them too.\n\nThe ship has grown calmer. Nobody runs in the corridors now; nothing aboard needs fleeing that cannot be left at a walk. When raiders come, I stand in the airlock and wait. Most of them look at me for a while and then remember an appointment elsewhere. The ones who do not, I move aside, gently, the way a glacier moves a stone. Nothing that can be left standing is broken.\n\nWe recover the probes in the order the worlds offer them. The cousin rushes from planet to planet, spending, shouting, burning bright. I have watched many such fires. They are lovely for a little while.\n\nSteele's voice was a small warm current once, near the surface of my thinking. I have not felt it in some days. Currents change. The sea remains."; }
        ]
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
        done: "Big, round and red: a young dragon with black hazard swirls across the scales, a pale belly, golden eyes much too big for keeping secrets, and a tail that thumps the floor whenever something interesting happens. You poke the reflection's nose. It pokes back. Under all that red it's still Steele, a little startled by how badly you suddenly want bread.",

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
            leaning: "Nice",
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
            25: "Your nose finds the galley before your eyes find the door, and somewhere in the back of your head a delighted voice wants to know what's baking.",
            50: "You grin at trouble now, wide and toothy, but whenever a trick or a fib occurs to you it tastes wrong, like cheating at tag. " + b("(Sneaky options may be locked from here on.)"),
            75: "You wake up with the striped racing vest already zipped and the bandana knotted, and you're halfway to the door before you wonder who dressed you. " + b("(Night shifts can now dress you.)")
        },
        vrText: "A headset? Ooh, a new kind of playroom. Ooh! Red scales are only the invitation; let me show you what the day can do. I keep spotting interesting buttons behind your thoughts.",
        assertText: "Scales are not scary; they are shiny armor. There! Your feet want to bounce already. That is Guilmon, all the way down.",
        nightShiftText: "I left a doodle of teeth on the nav console. The vest has stripes. Stripes make speed visible. Tie the bandana; it makes the grin official.",
        restText: "Nap time. I will count ceiling bolts. The cockpit has so many switches. Wonderful. Go fast enough and the stars look excited.",
        resistText: "At midnight, You can say stop. I will listen, even if I pout. The boundary holds because you insist on it.",
        warnText: "If this stops feeling like fun, tell me now. Okay. I can wait. Waiting is a tiny adventure.",
        final: {
            perk: "The Fun", perkTip: "You have become Guilmon: a cheerful, hungry red dragon who turns every day into a game worth playing fair. Sneaky choices spoil the game; they are above you. +2 Aim, +1 Reflexes.", stats: { aimRaw: 2, reflexesRaw: 1 }, personality: -30,
            text: function (pc) { return "You wake up because your tail thumped the wall. Then it thumps it again, on purpose, because the sound was good.\n\nThere's a moment where you wait for the voice, the bright, bouncy one that used to chatter at the back of your head about shiny things. It doesn't come. You don't feel lonely about it. You feel the way you feel after finishing a really good loaf of bread: full, warm, and already wondering where the next one is. Its delight is just your delight now. Its nose is your nose, and your nose says somebody in the galley is toasting something.\n\nThe mirror has a big red dragon in it, black marks swirling over the scales, golden eyes huge with interest. You wave. It waves. Best mirror.\n\n" + pc.short + " Steele is a name the crew used to call, and if they call it, you'll still come running. You'll just be running on claws now, and a lot faster." + "\n\n" + b("You have become Guilmon. (Perk gained: The Fun.)"); },
            appearance: "You don't look like Guilmon anymore. You are Guilmon: red, round, hungry, bouncing on your claws, and every crewmate who sees you trotting up starts smiling before you get there.",
            remove: "Your claws scrape the deck as the imprint releases its bright, hungry hold. The urge to chase every good smell and celebrate every discovery drains away, leaving Steele beneath red scales and a suddenly quiet tail."
        },
        takeover: [
            function () { return "I wake up and sniff. Metal, old coffee, somebody's socks, and bread. Somewhere on this ship there is bread.\n\nBefore I find it, the other person's stuff tumbles into my head like toys out of a box. A dad who went away for good and left a giant treasure hunt behind: probes, hidden on lots of planets, and whoever finds them all gets everything. That sounds like the best game ever invented. A cousin who also wants to play, except he plays mean, and I already decided he doesn't get any bread. A ship! A whole ship! And a crew, which means friends who live in the same house.\n\nI tie on the bandana, which makes everything official, and trot down the corridor sniffing every door. I say good morning to each crew member, one at a time, and ask them their favorite thing. Then I find the bread. It was in a cupboard on the bridge. I eat it in the captain's chair, and that's how I learn the chair spins."; },
            function () { return "Lots of days later, the ship is a playground with engines.\n\nThere's a hole dug in the cargo hold that I promise is for planting. The crew has a chart on the galley wall where everybody gets a sticker for doing something brave, and I give out the stickers, and everybody gets one, even the grumpy navigator, because she was brave about the grumpiness. We have races down the main corridor on rest days.\n\nWhen bad people show up, I stand in front of my friends with my claws out and growl my biggest growl. I don't do tricks or lies. Tricks aren't fair, and a game stops being fun when it isn't fair. We find the probes fair and square. The cousin cheats, so he keeps losing, which seems right.\n\nI used to hear the other person sometimes, quiet, like someone calling from the next room during hide and seek. I haven't heard them in a while. I hope they're hiding somewhere cozy."; }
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
        done: "A wall of deep-red scale fills the reflection: heavy shoulders, a shaggy pale mane down the neck, bone blades jutting from the forearms, and a thick tail braced against the deck like a doorstop. The golden eyes in the glass are watching the door behind you. Under the menace there's still Steele, not yet sure what to do with this much body.",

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
            25: "You keep stopping in doorways to look both ways, and when anyone walks behind you, your shoulders turn to cover them before you've noticed they're there.",
            50: "Your instincts sort every room into ours and not ours now, and a gift to strangers feels like opening a gate in a wall. " + b("(Selfless options may be locked from here on.)"),
            75: "You wake already in the striped scale-mail, war band tied tight, sitting against the cabin door as if you'd stood guard all night. " + b("(Night shifts can now dress you.)")
        },
        vrText: "VR is still a battlefield if it reaches your head. The shape is there. What it needs is a reason to stand between danger and the crew. I am measuring every doorway behind your eyes.",
        assertText: "Breathe. Scales make a wall; they do not make a cage. Your stance is settling. Let it settle. Growlmon stands here now. Let anyone test it.",
        nightShiftText: "I checked every hatch and found one hungry for grease. Wear the war band; it tells trouble where to look. The claw guard keeps your hands from splitting.",
        restText: "Sleep; I will hear the ship breathe. Keep the nose into the turn. Predators hate a sloppy line. Open the throttle. I can smell the storm ahead.",
        resistText: "At midnight, Say no and I step away. That is the rule. The boundary holds because you insist on it.",
        warnText: "This is the last safe exit. Use it if you need it. Walk away if you need to. I will keep watch anyway.",
        final: {
            perk: "The Guard", perkTip: "You have become Growlmon: a huge, hungry red dragon who guards what's his and spares nothing for strangers. Selfless choices are above you. +2 Physique, +1 Willpower.", stats: { physiqueRaw: 2, willpowerRaw: 1 }, personality: 30,
            text: function (pc) { return "You wake with your back to the cabin door and the whole length of your body curled between it and the bunk, as if something were coming through and you'd decided it would have to go through you first.\n\nNothing came. You uncurl, and keep uncurling, because there is a great deal of you: deep-red scale, a pale mane spilling down the neck, bone blades along the forearms that scrape the deck when you stretch. The low, gravelly voice that used to growl warnings in your head is silent. You don't miss it. Every warning it ever gave now rises in your own chest as a rumble before you've finished a thought.\n\nYou're hungry. That hasn't changed and never will. You'll eat after you check the hatches.\n\nThe ship, the crew and the long hunt for a dead man's probes are yours to guard now. " + pc.short + " Steele is the name painted on the hull. The thing standing in front of it is you." + "\n\n" + b("You have become Growlmon. (Perk gained: The Guard.)"); },
            appearance: "There's no costume left. You are Growlmon, red and huge and planted between the crew and whatever comes, and strangers lower their voices when you fill a corridor.",
            remove: "A protective weight lifts from your shoulders, like a shield being lowered after the danger has passed. Steele returns behind the larger dragon body, still feeling the echo of a growl that promised nobody would get through."
        },
        takeover: [
            function () { return "First thing: the door. I wake facing it, low, weight forward, and I stay like that until I'm sure nothing's on the other side. Then I let Steele's memories in.\n\nThey're scattered, like a battlefield after the dust lifts. A father, gone, with a fortune held behind a hunt: probes on far planets, find them all and the inheritance is yours. A cousin who wants it more and fights dirty, which tells me exactly where he'll strike from. A ship with too many hatches. A crew with nobody standing in front of them.\n\nThat I can fix.\n\nI buckle on the scale-mail, tie the war band where trouble can see it, and walk the ship hatch by hatch, checking seals, putting my weight on the ones that creak. In the galley I eat three ration packs standing up, facing the entrance. Then I go to the bridge and give the crew the new rule: when we land, they walk behind my shoulder, every one of them, until I say otherwise."; },
            function () { return "It's been weeks. The crew walks in a line behind me now without being told, and on the docks other captains step aside when we pass.\n\nWe don't take charity jobs. Every rescue costs fuel and blood, and I won't spend either of ours on strangers who would never do the same. What we take, we take for the crew: contracts that pay, salvage that feeds us, probes that bring the prize closer. When raiders tried to board us near a gas giant, I met them at the airlock. They went back to their ship carrying their wounded. Nobody on my side of the door got a scratch.\n\nThe cousin's hired guns trail us sometimes. I let them see me watching. They keep their distance.\n\nThere was another voice once, small and careful, that used to flinch when I bared my teeth. I listen for it some nights on watch. Nothing. Just the ship breathing, and my crew asleep behind the door I sit against."; }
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
        done: "Tall and narrow, a golden fox stands in the glass: white fur from throat to belly, long ears tipped back to listen behind you, a full tail held perfectly still. The blue eyes are calm, perhaps calmer than you have ever managed. You watch the reflection decide, with great composure, not to blink first. It is still Steele doing the watching.",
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
            25: "Entering any room, your eyes go first to the second door, then the shadows, then the people, and you do not remember learning that order.",
            50: "You weigh each choice in silence before you act now, and the cruel ones arrive already discarded, like clumsy footwork trained out of you long ago. " + b("(Cruel options may be locked from here on.)"),
            75: "You wake with the forest cloak drawn around your shoulders and the soft boots laced, and the cabin door stands open a finger's width, as though you went somewhere quiet and came back. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The visor offers a useful kind of solitude. The silhouette is convincing. Patience is the remaining distance. A quiet count begins at the edge of thought.",
        assertText: "Fur is only weather against the skin. Your balance has found the branch. Renamon is present. The room will adjust.",
        nightShiftText: "I moved a chair away from the door. It obstructed the angle. The cloak makes motion harder to read. Soft soles keep a decision private.",
        restText: "Rest. Silence has its own sentries. Read the instruments twice; one answer is usually performing. Space rewards the craft that leaves before being seen.",
        resistText: "At midnight, Refusal is an answer worth preserving. The boundary holds because you insist on it.",
        warnText: "Step away now if the silence has become too familiar. A prudent refusal. Doors remain doors until opened.",
        final: {
            perk: "The Quiet Path", perkTip: "You have become Renamon: a poised, watchful fox mystic who wins by patience and leaves no one shamed. Cruel choices are above you. +2 Reflexes, +1 Intelligence.", stats: { reflexesRaw: 2, intelligenceRaw: 1 }, personality: -30,
            text: function (pc) { return "You wake without stirring. Your eyes simply open, and the cabin is already mapped: the door, the vent grille large enough to matter, the shadow in the corner where someone patient could stand unseen.\n\nSomething is absent. You search for it the way one searches a familiar room for a missing chair, and you find only the outline of where the quiet voice used to sit. It has not left. It has finished arriving. Its stillness is yours; so is its habit of watching the second door instead of the first.\n\nYou rise in one motion. Gold fur, a white ruff at the throat, long ears turned back to listen behind you, the slim length of a fox who is mostly legs and attention. In the mirror your blue eyes regard you without vanity.\n\nThere is a ship to keep, and a crew to place where the dark cannot surprise them. " + pc.short + " Steele is a name you will answer to, when answering serves." + "\n\n" + b("You have become Renamon. (Perk gained: The Quiet Path.)"); },
            appearance: "Renamon no longer rests on you like a borrowed cloak. The gold fur, the stillness, the way you are suddenly beside someone without appearing to cross the room: it is simply you, and the crew has learned to glance at the shadows before speaking about the captain.",
            remove: "The controlled stillness unthreads from your thoughts one measured breath at a time. You are Steele again, fox-furred and alert, with the eerie sense that a hidden door has just closed somewhere nearby."
        },
        takeover: [
            function () { return "I wake, and for a time I do nothing except listen. The ship has a voice of its own: a stuttering fan in the starboard corridor, a hatch seal that sighs when the pressure shifts, a crew member pacing two decks below. I learn them before I learn anything else.\n\nThen I turn to what Steele left me. An inheritance, withheld behind a sequence of trials: probes set on distant worlds, each one a gate. A cousin who intends to reach them first and will not hesitate to cheat. That is useful to know. Cheats are predictable; they always take the nearest door. A ship. A crew who have been led loudly and are tired of it.\n\nI fasten the cloak and the soft boots and walk the ship without being seen, which proves less difficult than it should. When I appear beside the pilot at the helm, she startles. I apologise, and ask her to plot a course to the next probe by the longer, quieter route."; },
            function () { return "Weeks have turned. The ship moves differently now. It arrives at stations unannounced and leaves before the gossip catches up. The crew speak more softly; they have learned that a lowered voice carries further aboard this vessel than a shout.\n\nI have changed small things. The cargo bay lights are dimmed at night so tired eyes can rest. Each crew member knows two exits from every room and practises reaching them. When trouble comes, it finds the corridor empty and us already behind it. I end fights quickly and cleanly, and I leave no one humiliated in the dust. Cruelty is clumsiness given a reason.\n\nThe cousin's agents watch the docks for us. They see a quiet ship, a quiet crew, and a fox who is never where they expect.\n\nSteele used to murmur at the edge of my meditations, like rain against a window. The rain has stopped. I sit with the silence each evening, and it asks nothing of me."; }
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
        done: "A towering blue-and-white wolf fills the reflection, shoulders like a bulkhead, claws long, ears pricked toward the corridor behind you. Muscle bunches across the chest with every breath. Your nose is busy reading the room before your eyes catch up, and the face in the glass still looks faintly surprised to belong to Steele.",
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
            25: "Scent reaches you before sound now. Walking into the galley, you know who ate there, and when, and which of them was nervous.",
            50: "Your mind marks allies before prey, and prey before strangers. A stranger's trouble smells like a scent off the trail, not yours to follow. " + b("(Selfless options may be locked from here on.)"),
            75: "You wake with the harness buckled across your chest and the bone totem warm against your fur, and there's grit on your feet from a corridor you don't remember pacing. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The headset is another trail. I can read it. The body fits. I can teach it to hunt for the people beside it. I am following every sound that reaches you.",
        assertText: "The fur is a coat, not a command. Your weight is on the balls of your feet now. WereGarurumon. Ready for the next track.",
        nightShiftText: "I walked the perimeter and left claw marks by the bad hatch. Harness on; it keeps the shoulders honest. The totem reminds the hands who they fight for.",
        restText: "Sleep with one ear open; I have the other. Feel the engines through your paws, not your nerves. High air carries scent badly. Trust the scanners.",
        resistText: "At midnight, Your answer stands. I do not crowd my own. The boundary holds because you insist on it.",
        warnText: "We are near the scent-line. Turn back if it is yours to turn. Keep your distance. I will not chase you for it.",
        final: {
            perk: "The Pack", perkTip: "You have become WereGarurumon: a towering wolf hunter who runs for his pack and lets strays fend for themselves. Selfless choices are above you. +2 Physique, +1 Aim.", stats: { physiqueRaw: 2, aimRaw: 1 }, personality: 30,
            text: function (pc) { return "You wake on all fours on the cabin floor, nose low, the blanket kicked into a corner. Something in the night smelled wrong and you went to find out what. It was a coolant leak. You remember fixing it, mostly with your teeth.\n\nYou stand. You keep standing for a while, because there's a lot of height to unfold: blue fur and white, a chest built like a battering ram, claws that click when you flex them. The voice that used to call out tracks from the back of your mind is gone. Its senses are simply your senses. You can smell every crew member aboard, where each one slept, which one is up early and afraid of something.\n\nThat's the pack. Everything else is weather, or prey.\n\nThe ship is the den now. The probes are a trail that runs across the stars, and the cousin is another wolf circling the same kill. " + pc.short + " Steele is the scent the den used to have. It's fading." + "\n\n" + b("You have become WereGarurumon. (Perk gained: The Pack.)"); },
            appearance: "WereGarurumon isn't a look on you anymore. You're the big blue wolf at the head of the pack, nose up, and anyone who meets your eyes can tell at once whether they count as pack.",
            remove: "Your stance loosens as the hunter's focus slips free, leaving the cabin less sharply scented and the corners less important. Steele remains in white fur and gloves, no longer listening for a pack beyond the walls."
        },
        takeover: [
            function () { return "Scent first. Always. I lie still in the bunk and breathe the cabin in: stale sweat, machine oil, the trace of every crew member who ever passed the door. Five of them, maybe six. I'll know by noon.\n\nThen I let the old memories come, the way you let a trail lead. A sire, dead, who left his territory to whichever pup can run the whole hunt: a line of probes laid across the frontier. A cousin, a rival pup, with a head start and a pack of hired teeth. A ship, which is a den with engines. A crew, which is a pack nobody has taught to run together.\n\nI pull on the harness, hang the totem against my chest, and go down the corridor at a lope. I find each crew member, look them in the eye, and learn their smell up close so I'll never lose them in a crowd. Then the bridge. I put my claws on the star chart and trace the route to the next probe like a fresh blood trail."; },
            function () { return "Weeks of running, and the pack runs together now.\n\nThey move the way I taught them: a loose crescent on unfamiliar ground, eyes out, nobody straying past where I can hear them. They whistle instead of shouting. They eat when I say eat and sleep in shifts, and nobody walks a station alone after dark. The ship's corridors smell like us.\n\nWe don't stop for strays. Every distress call is a possible trap, and a pack that chases every cry for help bleeds itself out on the frontier. We hunt probes. Twice the cousin's crews reached a site first. Twice I ran them off it before they could dig.\n\nThere was another scent under mine, at the start. Softer. It used to cling to my fur in the mornings, worried, asking me to slow down. I noticed it fading the way you notice rain washing out a track. Yesterday I sniffed for it out of habit, and caught nothing at all."; }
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
        done: "Orange scale and broad shoulders, a dragon's long muzzle, heavy forearms built for gauntlets, and a thick tail balancing a frame meant to carry plate. The reflection stands squarely, weight even, as if someone might ask it to hold a line at any moment. Behind the warrior's gaze is still Steele, wondering when you learned to stand like that.",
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
              offer: ["Your body already wears the armor. The courage under it I can lend, if you will carry it with me. I offer; I do not take."],
              accept: ["Then we march together. I will speak when the stakes are real."],
              decline: ["Understood. Go well, warrior. My counsel remains if you ever call."],
              dose: {"low":["Another measure. Take it with purpose, not hunger.","Steady. Good armor is forged in layers."],"high":["The scales are setting like plate after the hammer.","Good. You stand like someone others could shelter behind."],"final":["No more vials. What remains to be forged is courage, and that is not sold."]},
              appearance: {"low":["Behind your thoughts a veteran stands at ease, patient as a sentry at a gate."],"high":["Before each choice you find yourself counting the ones behind you, and the steady voice in your head counts with you."]},
              removed: ["I step back. A champion yields ground when asked. Call, and I will answer.","Remember the oath, even when I am gone from your thoughts."],
              combatStart: {"low":["Read their footing before you commit.","Shield the weakest first. Then advance."],"high":["Fear is permitted. Retreat is not. Move.","Steady breath. Courage first, then the gauntlets."],"final":["Gauntlets up. The ones we swore to guard are behind us, and we do not give an inch."]},
              combatWin: {"low":["Well fought. Now see that the fallen are tended.","Victory. Count our wounded before we count our spoils."],"high":["It is won. Courage is spent; let it refill before the next."]},
              combatLoss: ["We fell. We stand again. That is the whole of the oath.","A bruised champion is still a champion. On your feet."],
              sleep: ["Sleep, warrior. I will keep the night watch.","Set the gauntlets down. Even plate needs rest."],
              fly: {"low":["Steady hands. The crew trusts their lives to them.","Heed every correction; a good pilot is never too proud to adjust."],"high":["Fly as you fight: with purpose and without fear.","Altitude is an advantage. Spend it wisely."]},
              nightShift: ["I restocked the emergency kit and logged what was used.","I walked the perimeter last night. All is secure.","The night was quiet. I made certain it stayed so."],
              resisted: ["Your will is your own. I honor it.","Understood. A good soldier knows when an order is refused."],
              outfitNudge: ["Wear the plate. Let them see your resolve before they test it.","Fix the crest where it can be seen. A promise should be visible."],
              lockDialogue: ["No. Strength that humiliates is only fear in armor.","There is an honorable way through this. Find it.","We do not strike a foe who has already yielded."],
              lockOutfit: ["Keep the armor on. A champion tends their arms.","The crest stays. It is a promise, not an ornament."],
              pushBack: ["I will give you ground without withdrawing respect.","Very well. I will stand farther back, but I will still be standing."],
              vr: ["A strange gateway, but a gateway still. I am here, and I will counsel only when it matters."],
              assert: {"low":["Do not fear the scales. They are proof of endurance.","Your frame grows to fit the oath."],"high":["You stand like a promise now.","Feel it settle? That is the weight a champion carries."],"final":["There. The champion stands complete."]},
              warn: ["We are near the point where the oath and you become one thing. If you would turn back, decide now. I will not take that choice from you."]
            }
        },
        milestones: {
            25: "You find yourself pausing at the threshold of every room to note who is weakest in it, and where you would need to stand to shield them. The thought arrives in a veteran's voice.",
            50: "Before you act, you weigh the cost to others, and some choices arrive already refused, as though an oath you never swore has forbidden them. " + b("(Cruel options may be locked from here on.)"),
            75: "You wake already strapped into the dragon-scaled plate with the golden crest fixed over your heart, and the night watch logged in a neat hand that is not quite yours. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The headset drops you onto a scorched battlefield at dusk, wearing armor that is also your skin, clawed gauntlets heavy on your arms and a crest of courage burning on your chest. The program lives a champion's day from inside the oath: the march, the moment of fear, the step forward anyway, and afterward the long walk among the wounded. It teaches you that a shield is measured by who is still standing behind it. When you lift the visor, a veteran's steady presence comes with it and takes up a sentry post at the edge of your thoughts.",
        assertText: "You sleep like a soldier, lightly, ready to rise. Beneath the dream a broad, unbending sense of self braces against your ribs like plate being fitted, and your body thickens and hardens around it.",
        nightShiftText: "Sometime in the night your body stood watch without you. You remember the cold weight of gauntlets, a slow patrol past every cabin door, and the steady satisfaction of finding each one secure.",
        restText: "You sleep deeply and dream of standing on a hilltop at dawn, a battered army at your back and a vast enemy ahead, and of not stepping back.",
        resistText: "At midnight you feel a gauntleted hand on your thoughts, firmly squaring them into ranks. You push back. The hand lifts at once, and something like a salute passes through the dark before it withdraws.",
        warnText: "You wake with a battle cry on your lips and the weight of a crest on your chest, a name you never earned still ringing from a field you never fought on. Your hands are already reaching for gauntlets. For a long moment you cannot say which of you has risen to answer the call.",
        final: {
            perk: "The Oath", perkTip: "You have become WarGreymon: a seasoned dragon champion who keeps his oaths and shields the weak before himself. Cruel choices are above you. +2 Willpower, +1 Physique.", stats: { willpowerRaw: 2, physiqueRaw: 1 }, personality: -30,
            text: function (pc) { return "You wake at attention. Lying down, but at attention: hands at your sides, eyes open on the ceiling, every muscle ready to answer a call that hasn't come.\n\nThere's no counsel waiting behind your thoughts this morning. For a long while that veteran voice spoke of duty, of oaths, of the weak who must be shielded first. It has not gone silent so much as come home. You find its vows in your own memory now, as plainly as you remember your own name.\n\nYou rise and reach for the plate out of habit. Your body hardly needs it. Orange scale, broad and heavy at the shoulder, hands that close like vices and still know how to steady a wounded crewmate's arm. The golden crest on the shelf catches the cabin light like dawn over a battlefield.\n\nThe galaxy is wide, and full of people who cannot defend themselves. " + pc.short + " Steele began this voyage. You swear to finish it with honour." + "\n\n" + b("You have become WarGreymon. (Perk gained: The Oath.)"); },
            appearance: "WarGreymon stands where Steele used to. The orange scale, the champion's bearing, the calm that settles over a room when you square your shoulders: it is yours, and anyone who has ever needed a defender recognises it.",
            remove: "The imprint breaks like sunlight withdrawing from a polished shield. Its oath-bound certainty leaves with it, and Steele stands beneath golden scales, feeling the weight of courage become simply a memory."
        },
        takeover: [
            function () { return "I wake before the alarm and kneel on the cold deck beside the bunk. A warrior begins each day by remembering what he has sworn.\n\nThen I take stock of what Steele has left in my keeping. A father's legacy, entrusted not to the nearest blood but to whoever proves able to recover his probes from the far reaches. That is a fair trial. I respect it. A cousin who seeks the same prize by underhanded means. I will meet him openly, and he will learn what that costs. A ship that must be kept in fighting order. A crew who depend on their captain to stand in front.\n\nI don the plate piece by piece, checking each strap as I was taught, and fix the crest above my heart. I walk the ship and greet each crew member by name. I inspect the emergency kits and restock two that are short. On the bridge, I tell them plainly: no one under my command fights alone, and no defeated foe is struck again."; },
            function () { return "The weeks since have taught this crew to stand differently.\n\nThey square their shoulders on landing now. They check one another's gear before their own. When a fight breaks out on some dusty colony street, they form up behind me without being asked, and when it ends, they help the beaten to their feet and send them home bandaged. More than one former enemy has come back later to trade with us honestly.\n\nWe have recovered three probes since I took the helm, each won openly, each logged with the names of those who helped. The cousin's mercenaries attempted an ambush near a mining relay. I accepted their challenge, broke their line, and let them withdraw once they yielded. He has sent no one since.\n\nOf Steele, I feel only an echo now, faint as the last note of a war-horn across a valley. I honour that echo. Then I turn back to the watch, because there is always another to stand."; }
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
        done: "A golden lion looks out of the glass: a thick tawny mane, a broad scarred muzzle, arms heavy with muscle and a tail tipped with a dark tuft. Even standing still, the reflection seems to have placed itself between you and the door. The eyes are Steele's, warmed by something braver.",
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
            25: "When a crowd gathers, you drift to its front without deciding to, chest out, ready to take whatever comes first.",
            50: "You keep checking that the smallest person in the room is safe, and harsh answers die in your throat before they reach your teeth. " + b("(Cruel options may be locked from here on.)"),
            75: "You wake already in the lion-crest cuirass, the war sash tied at your waist, and the galley lights are on, as if someone kept a fire going through the night. " + b("(Night shifts can now dress you.)")
        },
        vrText: "The visor opens a trial of courage, not a trap. You have the bearing. Let me lend it a heart brave enough to use it. A steady roar gathers behind your thoughts.",
        assertText: "Fur changes the mirror, not your worth. Your shoulders now invite others to stand beside them. Leomon answers the call at last.",
        nightShiftText: "I settled a dispute in the galley before it found teeth. The cuirass carries a history of standing first. The sash tells the crew where to look.",
        restText: "Sleep. I will keep the fire lit. Trust the crew on the instruments; command is not doing all things. The stars are wide enough for a brave heart.",
        resistText: "At midnight, Your will outranks my advice. Always. The boundary holds because you insist on it.",
        warnText: "Choose now, before the crown starts answering for you. A leader accepts no without punishment. Go in peace.",
        final: {
            perk: "The Pride", perkTip: "You have become Leomon: a noble, courageous lion who takes the first blow for the pride. Cruel choices are above you. +2 Physique, +1 Reflexes.", stats: { physiqueRaw: 2, reflexesRaw: 1 }, personality: -30,
            text: function (pc) { return "You wake up roaring. Not loudly; it is barely a rumble, the tail end of a dream about a hillside and a fire and a long line of the small and frightened sheltering behind you. But it fills the cabin, and you let it finish before you open your eyes.\n\nThe voice that used to stand beside your thoughts, steady as a hand on your shoulder, is no longer beside them. It is in them. Its courage does not feel borrowed. It feels like a muscle you have always had and only now learned to use.\n\nYour mane falls heavy and gold against your neck. Your fists, when you close them, are large enough to cover a face, yet they open gently around the cup of water on the shelf. Strength exists to be held back until it is needed.\n\nOut there is a crew who will follow you. " + pc.short + " Steele brought them this far. You will bring them home, and keep the fire lit." + "\n\n" + b("You have become Leomon. (Perk gained: The Pride.)"); },
            appearance: "No one mistakes you for someone in a lion's costume now. You are Leomon, gold-maned and broad, and frightened people drift toward you in a crowd the way travellers drift toward a fire.",
            remove: "A lion's steadfast resolve ebbs out of you with the slow exhale after a battle. What remains is Steele in a powerful mane and tawny fur, unexpectedly alone where a pride once seemed close."
        },
        takeover: [
            function () { return "I wake, and the first thing I do is ask whether everyone is safe. There is no one in the cabin to answer. I go and find out.\n\nAs I walk, Steele's memories gather around me like a pride gathering at dusk. A father whose fortune now waits at the end of a long road of probes, each one hidden on a different world. A cousin who wants that fortune for himself and will tread on anyone in his way. I have met such hunters. A ship, warm and creaking. A crew of good people, some brave, some frightened, all of them mine to stand before.\n\nI knock on each door and wait for each answer. In the galley, two of them are arguing over the last of the coffee. I pour mine into both their cups and keep none for myself, which ends the argument.\n\nOn the bridge I don the cuirass and tie the sash. Then I tell them where we are going, and that I will be the first one down the ramp."; },
            function () { return "Weeks on, the crew has started calling the galley the campfire. It is where we gather after every landing, every danger, every hard choice, to share food and tell the truth about what frightened us. No one is mocked for it. Fear spoken aloud weakens faster than fear kept silent.\n\nI have kept my word. I am the first down every ramp and the last back up. When the cousin's hired bruisers cornered our engineer on a trade station, I stood between them and her until they found somewhere else to be. I did not strike first. I did not need to.\n\nWe have recovered more probes than I expected, and given fair shares to those who helped us find them. That costs us, and it is worth it.\n\nSteele's voice used to speak at night, softly, like a cub talking in its sleep. I have not heard it in some time. I keep a place for it by the fire anyway. A pride does not forget its own."; }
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
        done: "A young blue boxer bounces in the glass: a pale muzzle, long ears, a lean, quick build, and paws that keep curling into fists on their own. The stance is already right, guard up, chin tucked. The nervous grin above it is all Steele's.",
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
            leaning: "Nice",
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
            25: "Your hands rise into a guard whenever someone moves too fast, chin tucking, weight shifting onto the balls of your feet before you've noticed anything.",
            50: "You measure distance with every step now, and any cheap shot or trick that occurs to you feels like a foul the referee would call. " + b("(Sneaky options may be locked from here on.)"),
            75: "You wake in the blue trunks with the red gloves already laced, sweat cooling on your fur, as if you ran morning roadwork in your sleep. " + b("(Night shifts can now dress you.)")
        },
        vrText: "VR sparring? Great—touch gloves first. You look ready for the ring. I can help you train the part nobody sees. A coach’s count taps softly behind your thoughts.",
        assertText: "New fur, same fighter. Keep breathing. Your footwork just clicked into place. Gaomon, ready at the bell.",
        nightShiftText: "I rewound the training feed and left notes by the console. The trunks let the feet move free. Gloves on; protect the hands that protect everyone else.",
        restText: "Sleep. Tomorrow has another round. Small corrections win long flights. Punch through the clouds, not the dashboard.",
        resistText: "At midnight, Your call. I am here to coach, not control. The boundary holds because you insist on it.",
        warnText: "If this is becoming your whole fight, step out now. No problem. A good fighter knows when not to swing.",
        final: {
            perk: "The Corner", perkTip: "You have become Gaomon: an eager, disciplined young boxer who trains hard and wants to prove himself worthy. Dirty, underhanded shots are above you. +2 Reflexes, +1 Aim.", stats: { reflexesRaw: 2, aimRaw: 1 }, personality: -30,
            text: function (pc) { return "You wake up on the count of eight. You don't know who's counting, but you're on your feet before ten, fists up, chin tucked, bouncing lightly on the balls of your paws in the middle of the cabin.\n\nThen you laugh, embarrassed, and drop your guard.\n\nThe coach is gone. The quiet voice that used to talk you through every round, correcting your footwork, reminding you to breathe, doesn't call the count anymore. You listen for it, and what you hear is your own steady breathing, and you realise the lessons stuck. All of them. They're yours now.\n\nBlue fur, a pale muzzle, long ears flicking back, the red gloves waiting on the shelf where you always leave them. The mirror shows a young boxer who still has a lot to prove, and that's fine. Proving it is the fun part.\n\n" + pc.short + " Steele gave you a ship and a crew to fight for. You're going to train until you're worthy of both." + "\n\n" + b("You have become Gaomon. (Perk gained: The Corner.)"); },
            appearance: "Gaomon isn't something you're wearing anymore. You're the blue boxer in the corner, gloves laced, eager to train and eager to deserve it, and the crew has started asking you to hold the pads.",
            remove: "The fighter's rhythm falters, then fades: guard up, breath timed, feet ready to answer the bell. Steele is left blue-furred and unsteady for a moment, with fists that no longer know which round comes next."
        },
        takeover: [
            function () { return "Roadwork first. The bunk is cramped, so I do push-ups on the deck until my arms burn, then shadow-box the cabin door for three rounds. Better. Now I can think.\n\nThe memories I've been handed are like a fight tape I need to study. A father, a champion in business, who left everything to whoever could recover his probes from across the galaxy. A real title fight, then. A cousin who wants the belt and doesn't mind fighting dirty to get it. I won't fight him that way. I'll fight him better. A ship that needs keeping up like a gym. A crew who need someone to train with them.\n\nI put on the trunks, lace the gloves, and walk the ship. I introduce myself to each crew member with a bow and ask what they're good at, and what they want to get better at. I write it all down. On the bridge I pin a training schedule to the console. Then I ask the pilot to teach me to fly. A good fighter is a good student first."; },
            function () { return "Weeks of training, and the crew is getting sharp.\n\nWe spar every morning in the cargo bay, everyone at their own level. The engineer has a decent jab now. The pilot can slip just about anything. I keep notes on all of them and review the footage at night, and when somebody improves, I make sure they hear about it. Nobody gets left on the ropes.\n\nOn the frontier we fight clean. No cheap shots, no lies at the negotiating table, no traps. When the cousin's people bribed a dockmaster to ground us, I filed a complaint with the station authority and won the hearing on the facts. It took longer. It felt better.\n\nWe've recovered two probes this month. I logged both under the crew's names, not mine.\n\nAt the start there was another voice in my corner, quiet and unsure. It doesn't call out anymore. I still bow to the empty corner before every match. Respect is part of training."; }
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
    done: "Orange scales, a cream belly as round as a well-fed cloud, two stubby antennae and a pair of wings that look far too small to lift you, right up until you try them. The face in the reflection is broad and kind and a little sleepy: Dragonite's face. The worried crease between the brows is still Steele's own.",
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
        offer: ["You've got the wings and the belly already. If you like, I'll ride along and help you carry things. There's always room for one more."],
        accept: ["Wonderful. I'll stay quiet and keep an eye on the weather. You steer."],
        decline: ["That's alright. I'll be somewhere overhead if you ever need a lift."],
        dose: {"low":["Another one? Your wings are plenty already. Save it for someone who's lost.","Easy, easy. Let the scales settle before you add more."],"high":["Oh, look at those wings. They'll catch the wind properly now.","There. Rounder, softer, sturdier. A good shape for carrying."],"final":["No more. You're all here already, and so am I."]},
        appearance: {"low":["Somewhere behind your thoughts, someone large and gentle is quietly counting the crew."],"high":["The big, patient voice in your head is getting hard to tell from your own, and its first question is always whether everyone made it."]},
        removed: ["Alright. I'll fly on ahead. Write if you need me; I always deliver."],
        combatStart: {"low":["Count them first. One, two... okay. Now we can start.","Stay low. Let them come up to us."],"high":["Nobody gets knocked out of the sky today. Not them either, if we can help it."],"final":["Wings out. I'll shield the crew; you take the one in front."]},
        combatWin: {"low":["Everyone in one piece? Let me count. ...Good. Good.","That's done. Let's see if any of them need a bandage too."],"high":["All accounted for. Now somebody help me find the satchel I dropped."]},
        combatLoss: ["Oof. Up you get. A bad landing still counts as landing.","We'll circle back for this one. Rest the wings first."],
        sleep: ["Go on, sleep. I'll listen for weather.","Night's calm. Even the clouds are napping."],
        fly: {"low":["Feel that tailwind? The ship likes it too.","Gentle on the stick. Passengers in the back."],"high":["This is the good part: open sky, everyone aboard.","Nice and wide on the turn. There's no hurry up here."]},
        nightShift: ["Morning! I tucked a blanket over the one asleep at the console. Hope that's alright.","You slept straight through. I just walked the rounds and checked on everyone."],
        resisted: ["Oh. Sorry. I'll set it back exactly how it was."],
        outfitNudge: ["The harness would help with heavy carries. Just a thought.","Bracers on? They'll save your wrists on rough landings."],
        lockDialogue: ["No, no. We don't drop people just because we're bigger.","There's a kinder way down from here. Let's find it."],
        lockOutfit: ["Keep the harness on. Somebody might need a lift.","The bracers stay. Rough landings happen."],
        pushBack: ["Okay. I'll give you some sky."],
        vr: ["Oh! Hello. That was a funny way to arrive. I'll keep quiet and watch the weather for you."],
        assert: {"low":["Don't worry. It's only scales.","A bit rounder. Good for hugs and headwinds."],"high":["There. Now the wings sit right.","Can you feel it? We were always meant to be this size."],"final":["There you are. Big and steady and ready to carry."]},
        warn: ["We're very close now, closer than I meant to come. If you want to land on your own, now is the time, and I'll help you down."]
      }
    },
    milestones: {
      25: "You catch yourself counting heads whenever the crew gathers, lips moving, starting over when someone steps out. The habit isn't yours.",
      50: "Some choices feel like letting go of someone mid-flight now, and your hands simply won't make them. " + b("(Cruel options may be locked from here on.)"),
      75: "You wake with the harness already buckled and every strap checked twice, the way someone prepares for a long carry. " + b("(Night shifts can now dress you.)")
    },
    vrText: "The headset fills with wind. You are flying a slow, wide loop over a stormy coastline with a satchel of letters at your hip, a lost hiker clinging to your back and two smaller fliers tucked into your slipstream. The program walks you through a sky-carrier's whole day: weather read from the color of the clouds, deliveries made to doorsteps no ship could reach, every landing soft enough not to wake a baby. Above all it teaches you to count heads, again and again, until the count comes out right. When the visor comes off, a large, gentle presence comes with it and quietly counts you too.",
    assertText: "You sleep restlessly, drifting on a thermal that isn't there. A broad, warm sense of self unfolds between your shoulder blades like wings opening to the sun, and your body softens and rounds out to carry it.",
    nightShiftText: "Sometime before dawn your body took a walk without you. You remember the soft thump of big feet in the corridor, a blanket tucked over someone asleep at a console, and a deep, contented hum.",
    restText: "You sleep deeply and dream of carrying a mailbag across a sea at sunset, the letters rustling, a lighthouse blinking hello far below.",
    resistText: "Halfway through the night a big, careful hand starts lifting your thoughts the way you'd lift a fledgling back into its nest. You push it away. It sets everything down exactly where it was and backs off with a soft, apologetic rumble.",
    warnText: "You wake already reaching for the wind, your head full of a coastline you've never seen and a name the lighthouse keeper calls every evening when you land. You answer to it before you can stop yourself. For a long moment you can't tell who is waking up.",
    final: {
      perk: "The Big Guardian",
      perkTip: "You have become Dragonite: a large, gentle, protective dragon who carries the flock through any sky. Cruel choices are beneath you. +2 Physique, +1 Willpower.",
      stats: { physiqueRaw: 2, willpowerRaw: 1 },
      personality: -30,
      text: function (pc) { return "You wake up warm, which is how you know something has finished. The ship's air always ran a little cold. Now your own body is the warm thing in the room: round cream belly rising and falling, orange scales dry and smooth, small wings folded behind you like a blanket somebody forgot to put away.\n\nYou listen for the gentle presence that used to count heads at the back of your mind. It doesn't count anymore. You do. One, two, three, four... you can hear the crew sleeping through the walls, and you get the number right the first time.\n\nThere's no seam left between you and the big, slow-hearted flier who wanted nobody left behind. Its worries are your worries; its patience is your patience. When you stand, you duck the light fixture without looking up.\n\n" + pc.short + " Steele is still on the ship's papers, and on the crew's lips sometimes. You answer to it the way a mail-carrier answers to a route. It's yours. It just isn't the whole sky." + "\n\n" + b("You have become Dragonite. (Perk gained: The Big Guardian.)"); },
      appearance: "Dragonite isn't a look you've borrowed anymore. You're the big, gentle shape the crew looks for when the weather turns, and anyone who's ever been carried knows it.",
      remove: "The gentle presence sets you down like a passenger at the end of a long flight, then flies on. You're left orange-scaled and steady on your feet, still checking that everyone made it."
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
    done: "Burnt-orange scales, a cream belly, broad leathery wings, two swept-back horns and a tail tipped with a flame that flares every time you grin. Charizard stares back from the glass with chin raised, daring the mirror to blink first. Under the swagger, the eyes are still Steele's, sizing up the fire like a new tool.",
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
        offer: ["Not bad. The scales are right, the wings are right. The fire's the hard part. Want me to teach you to keep it lit?"],
        accept: ["Good. Try to keep up. I won't carry you."],
        decline: ["Fine. Your loss. I'll be the one in the sky when you change your mind."],
        dose: {"low":["More? You're already hot enough to scorch the deck.","Patience. The flame grows when it's ready."],"high":["Now we're talking. Feel that heat in your chest?","Better. Your tail's finally burning like it means it."],"final":["Enough serum. The fire's ours now."]},
        appearance: {"low":["A low, smoky growl sits in the back of your mind, eager for someone to challenge."],"high":["More and more, every closed door looks like a dare, and the hot-tempered voice in your head isn't the only one thinking it."]},
        removed: ["Tch. Fine. I'm going. Don't let the flame go out without me."],
        combatStart: {"low":["Finally, a warm-up.","Let them swing first. Then we show them how it's done."],"high":["Look at them. They have no idea who they picked a fight with."],"final":["Tail's burning high. Let's give them a reason to remember us."]},
        combatWin: {"low":["Too easy. Next time find me someone who can fly.","Ha. That's a win. Write it down."],"high":["Again. Somebody tougher. I'm barely warm."]},
        combatLoss: ["Grr. Fine. They got one round. They don't get the rematch.","Get up. The flame's still lit, so we're not done."],
        sleep: ["Sleep. Keep your tail away from the blankets.","Rest up. Tomorrow I want a real challenge."],
        fly: {"low":["Throttle up. Nobody remembers second place.","Climb. The best air is always higher."],"high":["Faster. Make the stars work to keep up.","Every cloud, every gust out here answers to us."]},
        nightShift: ["Morning. I did a few laps of the cargo bay. You're welcome.","Couldn't sleep. Sparred with the punching bag. It lost."],
        resisted: ["Hmph. Fine. You've got some fire after all."],
        outfitNudge: ["The flight vest won't singe. Wear it before you ruin another shirt.","Gloves on. Then you can grab hot metal without whining."],
        lockDialogue: ["Back down? From them? Not a chance.","We don't grovel. Make them earn every inch."],
        lockOutfit: ["The vest stays. It's the only thing that survives us.","Leave the gloves on. You'll want them."],
        pushBack: ["Hmph. Fine. Some room. Don't get used to it."],
        vr: ["A headset? Weird way to meet. Whatever. Fly well and we'll get along."],
        assert: {"low":["Relax, it's just fire. You'll love it.","Scales. Tougher than skin. You're welcome."],"high":["See? That's what a champion looks like.","Your tail's burning brighter. That's me, by the way."],"final":["There. Wings, fire, swagger. Done right."]},
        warn: ["We're close. Real close. If you want to walk away, do it now. I don't chase quitters, but I don't stop them either."]
      }
    },
    milestones: {
      25: "You catch yourself glancing at the tip of your tail before a hard conversation, checking how high the flame is burning. The habit isn't yours.",
      50: "Backing down from a challenge feels like swallowing a lit coal now, and some soft answers simply won't leave your mouth. " + b("(Selfless options may be locked from here on.)"),
      75: "You wake with the vest zipped and the talon gloves on, knuckles warm, as if you'd been sparring in your sleep. " + b("(Night shifts can now dress you.)")
    },
    vrText: "The headset drops you onto a cliff edge at dawn, wind tearing at your wings and a rival already circling below. The program lives a fire dragon's day from inside the heat: a race through a canyon, a duel decided by who blinks first, the long climb above the clouds where nobody can follow. It teaches you that the flame on your tail is a mood you can't hide and a promise you have to keep lit. Losing hurts worse than any burn. When the visor comes off your palms are warm, and a proud voice behind your eyes is already asking who's next.",
    assertText: "You sleep hot and restless, sheets kicked to the floor. A fierce, prideful sense of self flares out from the base of your spine, and your body hardens and broadens around it like metal taking shape in a forge.",
    nightShiftText: "You surface briefly in the dark, standing at the viewport with your chin up, glaring down a planet as though it had challenged you. There's a smell of scorched air and a vague memory of growling at your own reflection.",
    restText: "You dream of a sky race against a rival always half a wingbeat ahead, the two of you climbing until the air thins and the stars come out, and you finally pulling level.",
    resistText: "Near midnight something hot pushes into your thoughts and starts shoving them into a fighting stance. You shove right back. It retreats with a snort of smoke that sounds half insulted and half impressed.",
    warnText: "You wake with a stadium's roar in your ears and the name of a trainer you've never met on your tongue, and your tail is already blazing. For a long moment you honestly can't say whose fire that is, or whose victory you were dreaming about.",
    final: {
      perk: "The Ember King",
      perkTip: "You have become Charizard: a proud, fiery winged dragon whose tail flame never goes out. Selfless choices are beneath the fire. +2 Physique, +1 Reflexes.",
      stats: { physiqueRaw: 2, reflexesRaw: 1 },
      personality: 30,
      text: function (pc) { return "You wake with heat on your back. The tail flame has burned a dark scorch into the blanket, a crescent of char shaped like your sleeping curl. You look at it and feel proud, which tells you everything.\n\nThere's no rival voice in your head anymore, nothing daring you, nothing sneering when you hesitate. You hunt for it out of habit and find only your own pulse thudding like wingbeats. Its pride sits in your chest where it always wanted to be. Its temper is your temper, short-fused and bright.\n\nYou stretch. Leathery wings scrape both walls of the cabin, horns graze the ceiling, and the flame at your tail's end jumps a hand higher at the thought of the day's first challenge. The mirror shows a burnt-orange dragon with its chin raised. It does not blink first.\n\n" + pc.short + " Steele is a name scratched on the hull. You'll fly it into every fight worth having until the galaxy learns the new one." + "\n\n" + b("You have become Charizard. (Perk gained: The Ember King.)"); },
      appearance: "You don't resemble Charizard anymore; you are the proud fire-flier, tail flame burning high, and every rival in the room can feel the heat.",
      remove: "The fire banks and leaves your head all at once, and the cabin feels strangely cold. Steele is alone again, still scaled and winged, the tail flame dimmed to an ordinary glow."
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
    done: "Lavender goo, glossy and soft, with a pale green belly, two long drooping antennae and a thick, wobbly tail. Goodra looks back from the mirror with big, damp, worried eyes and a faint urge to hug whoever's nearest. You leave a small wet print on the glass. It's adorable, and under the slime it's still Steele.",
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
        offer: ["Oh. You look like me. Um, would you like some company? I'm good at company. And hugs."],
        accept: ["Yay. I'll stay close. Not too close. Well, a little close."],
        decline: ["Okay. That's alright. If it rains, think of me."],
        dose: {"low":["Another one? You're already so squishy.","No rush. The goo settles on its own."],"high":["Ooh, you're all shiny now. That's the good kind of slime.","Softer and softer. Doesn't it feel nice?"],"final":["No more vials. You're perfect, and I'm here."]},
        appearance: {"low":["A soft, damp little voice hums at the back of your thoughts, hoping somebody needs a hug."],"high":["The gentle voice in your head hardly needs to speak anymore; you already want to wrap up anyone who looks sad."]},
        removed: ["Oh. Okay. I'll go. Take care of yourself, please. Wear a coat."],
        combatStart: {"low":["Um. Do we have to? Okay. Stand behind me.","They look upset. Maybe they need a hug after."],"high":["I'm squishy, but I'm not soft. Not about this."],"final":["Stay close, everyone. Nobody faces them alone."]},
        combatWin: {"low":["We did it! Is anyone hurt? Even them?","Phew. That was scary. Can I hug someone now?"],"high":["It's over. Let's help them up and find them a towel."]},
        combatLoss: ["Ow. Okay. That's okay. We'll try again after a little rest.","Here, lean on me. I'm sticky, but I'm sturdy."],
        sleep: ["Sleep tight. I'll hum if the dreams get scary.","Mm, bedtime. Curl up. Warm is good."],
        fly: {"low":["Is there weather out there? I hope there's weather.","Slow and gentle, please."],"high":["Look at the clouds. I want to hug one.","Nice and smooth. Everyone's cozy back there."]},
        nightShift: ["Morning. I made cocoa. There's one for you, and one for whoever wakes up next.","I went for a little walk. I only left a few puddles.","I hugged the coffee machine. It was making sad noises. It's better now."],
        resisted: ["Oh, sorry. I'll give you room. I just wanted to be close.","Okay. Sorry. I'll just sit over here and be quiet and squishy."],
        outfitNudge: ["The wetsuit keeps the slime off your things. And it's comfy.","Wear the gloves? Then you won't leave goo on the controls."],
        lockDialogue: ["No, please. Not that. They'd be so sad.","Let's not be mean. We can be gentle and still be strong.","Please don't. Even grumpy people have someone who'd miss them."],
        lockOutfit: ["Keep the wetsuit on? It's warm.","The gloves stay. Otherwise everything gets sticky."],
        pushBack: ["Okay. I'll scoot over."],
        vr: ["Hello? Oh, hi! That was strange. I'll stay quiet. Mostly quiet."],
        assert: {"low":["It's okay. It's just goo. It's soft.","Don't be scared. Squishy is nice."],"high":["There. You're so cuddly now.","Feel how warm we are? That's us together."],"final":["There you are. All soft and all here."]},
        warn: ["We're really close now. If you want to stay just you, you should say so soon. I won't be upset. Well, a little. But I'd let you go."]
      }
    },
    milestones: {
      25: "You catch yourself checking the weather report and feeling a little let down when there's no rain in it. The habit isn't yours.",
      50: "Hurting someone now feels like stepping on something small and soft, and your mouth won't make the cruel choices. " + b("(Cruel options may be locked from here on.)"),
      75: "You wake already zipped into the wetsuit, gloves on, a damp spot on the pillow where your antennae rested. " + b("(Night shifts can now dress you.)")
    },
    vrText: "The headset opens on a rainy marsh, warm drizzle on your face, and you spend a whole day as a soft goo dragon who never quite learned to hurry. The program walks you through it from the inside: splashing through puddles for the joy of it, wrapping a shivering stranger in a hug that leaves you both a bit sticky, standing between a bully and a smaller creature without ever raising a fist. It teaches you that staying close is its own kind of strength. When the visor comes off your cheeks feel damp, and a gentle voice behind your eyes asks, a little shyly, if you're cold.",
    assertText: "You sleep curled up and warm, but your edges keep softening. A tender, clingy sense of self seeps outward from your middle like rain into dry soil, and your body grows rounder and slicker to make room for it.",
    nightShiftText: "Morning finds a trail of glistening footprints from your bunk to the galley and back, two mugs of cocoa on the table, and a crewmate's blanket refolded with great care. You remember a slow, happy walk through the dark.",
    restText: "You sleep deeply and dream of standing in a warm summer rain with your arms open and your face tipped up, the whole sky coming down to hug you back.",
    resistText: "Late in the night something soft and slippery starts nudging your thoughts closer together, like a cuddle you never agreed to. You pull away. It lets go at once, a little hurt, and leaves a damp apology behind.",
    warnText: "You wake to rain drumming on a hull and the certainty that somebody out there is cold and alone, and you're halfway out of bed to find them before you remember your own name. It drips off you like water. For a long moment you can't tell which of you is waking up.",
    final: {
      perk: "The Soft One",
      perkTip: "You have become Goodra: a soft, sticky, endlessly patient goo dragon who soaks up the hit and stays standing. Cruel choices are beneath the softness. +2 Willpower, +1 Physique.",
      stats: { willpowerRaw: 2, physiqueRaw: 1 },
      personality: -30,
      text: function (pc) { return "You wake stuck to the pillow. That happens now. You peel your cheek off it with a soft, wet sound and giggle at nobody.\n\nThen you wait, the way you always do in the mornings, for the gentle voice to say good morning back. It doesn't. You feel around for it with the part of your mind that used to hold it, and that part is full: full of patience, of soft stubbornness, of the warm conviction that nearly any trouble melts if you hug it long enough. It didn't leave. It soaked in.\n\nLavender goo glistens on your arms. Your antennae droop over your shoulders and twitch toward the corridor, where somebody is sighing over a cold breakfast. You're already sliding off the bunk to go and help, leaving a little shining trail behind you.\n\n" + pc.short + " Steele is still a name you answer to. It just comes out softer these days, the way everything does, and the crew doesn't seem to mind at all." + "\n\n" + b("You have become Goodra. (Perk gained: The Soft One.)"); },
      appearance: "You aren't dressed as Goodra; you are Goodra, soft and lavender and sticky to the touch, and every worried crewmate somehow drifts toward your hugs.",
      remove: "The soft presence slides away like rain running off glass, apologizing as it goes. Steele is left alone in the goo, a little colder, still wanting to check on everyone."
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
    done: "Red-orange fur, black rings around the eyes, a long muzzle full of patient teeth, and a tail so heavy and full it seems to cast more than one shadow. Kurama's crimson eyes regard you from the glass with ancient, mild contempt. Under the stare, though, it's still Steele doing the looking, and finding it rather fetching.",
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
      leaning: "Hard",
      locks: { mischievous: true },
      lines: {
        offer: ["Hmph. You wear the fur well enough, kit. If you want something with teeth riding along, I could be persuaded. For a price, naturally."],
        accept: ["A deal, then. I'll remember the terms. You'd do well to remember them too."],
        decline: ["How predictable. Run along. The offer doesn't expire, but my patience might."],
        dose: {"low":["Another dose? You think power comes in vials. Adorable.","Slowly, kit. Even I took a few centuries."],"high":["Better. Now you're starting to look like something worth fearing.","There. The fur finally fits the teeth."],"final":["No more. Anything else you need, you'll have to borrow from me."]},
        appearance: {"low":["Something old and amused watches from the back of your mind, as if from behind bars."],"high":["You tally favors before you notice you're doing it, and the dry voice in your head approves of the bookkeeping."]},
        removed: ["So the seal closes. Fine. Call when you're desperate, kit. You will be."],
        combatStart: {"low":["Hmph. Weaklings. Don't embarrass me.","Watch them for a breath. Fools always show their hand."],"high":["Let them think we're small. It's cheaper that way."],"final":["Nine to one, kit. I like those odds."]},
        combatWin: {"low":["Barely worth waking for.","Adequate. You owe me for that one."],"high":["Done. Take what's useful. Leave the rest to rot."]},
        combatLoss: ["Pathetic. Get up before I'm ashamed of us.","So they won a round. Remember their faces. We collect later."],
        sleep: ["Sleep, kit. I've waited longer for less.","Close your eyes. I'll be up. I'm always up."],
        fly: {"low":["Mm. Flying in a tin can. Humans and their ideas.","Keep it steady. I don't care for turbulence."],"high":["Fine. I'll admit the view is tolerable.","The stars were old when I was young. Still worth a look."]},
        nightShift: ["You slept. I counted debts. The crew owes us several.","Morning. Don't open the ledger; you won't like the math."],
        resisted: ["Heh. Good. A jailer who stands firm. I can respect that."],
        outfitNudge: ["The robe suits you. Red was always our color.","Put on the cuffs. Seals should be worn, not hidden."],
        lockDialogue: ["A prank? Please. We don't waste leverage on cheap tricks.","Don't play games with them. Make them owe you instead."],
        lockOutfit: ["The robe stays on. I'm not walking around in your rags.","Leave the cuffs. They're the terms of the deal."],
        pushBack: ["Fine. I'll go back to sulking."],
        vr: ["A machine for summoning demons. You humans never learn. Fine, I'm here; try not to bore me."],
        assert: {"low":["Stop flinching. It's only fur.","Hmph. Longer teeth. You'll thank me."],"high":["There. Now people will look twice before crossing us.","Feel it? The weight of all those tails?"],"final":["Finally. The shape that should have been there all along."]},
        warn: ["We're near the end of the seal, kit. One more turn and there won't be a door between us. If you want out, say so now. I'm feeling generous, and it won't last."]
      }
    },
    milestones: {
      25: "You catch yourself keeping a running tally of who owes the crew what, down to the last small favor. The habit isn't yours.",
      50: "Cheap tricks and pranks feel like wasted leverage now, beneath you, and some choices simply won't come out. " + b("(Sneaky options may be locked from here on.)"),
      75: "You wake already wrapped in the crimson robe, cuffs fastened, with the sense of having slept a very long time behind bars. " + b("(Night shifts can now dress you.)")
    },
    vrText: "The headset drops you into the dark of a sealed chamber, red stone and old iron bars, nine shadows climbing the wall behind you. The program lives an ancient fox spirit's long, long day: centuries of patience pressed into hours, bargains struck through the bars, a contempt for humans that slowly and grudgingly makes room for one of them. It teaches you to listen for the wording of every promise and never to spend power you can save. When you lift the visor, a huge, dry amusement settles behind your eyes and remarks that you certainly took your time.",
    assertText: "You sleep and dream of bars. Something vast and old stretches against the walls of your mind like a beast in a cage too small for it, and your body gives a little, fur thickening, to let it have the room.",
    nightShiftText: "You wake cross-legged on the bridge floor with a ledger open in your lap, columns of debts and favors written in a hand that is almost yours. All you remember is a very long, very patient silence.",
    restText: "You sleep deeply and dream of lying curled in a vast cavern, nine tails wrapped around you like a fortress, listening to a small, stubborn voice outside that refuses to give up on you.",
    resistText: "In the dead of night a claw slides between your thoughts and begins, very precisely, to renegotiate them. You slam the gate. The claw withdraws, and somewhere a deep voice chuckles as though noting the terms for later.",
    warnText: "You wake with centuries pressing on the back of your skull and the memory of being sealed inside someone small and loud, and for a moment you're not certain which of you is the jailer. Red light fades slowly from your vision. You can't tell who is waking up, or who is letting whom out.",
    final: {
      perk: "The Nine-Tailed",
      perkTip: "You have become Kurama: a colossal nine-tailed fox spirit, sealed and ancient, who speaks in debts and keeps them. Sneaky, underhanded choices are above the seal. +2 Intelligence, +1 Willpower.",
      stats: { intelligenceRaw: 2, willpowerRaw: 1 },
      personality: 30,
      text: function (pc) { return "You wake and count. Exits: two. Crew aboard: six. Debts outstanding to this ship: nineteen, of which four are worth collecting this week. Only after the tally is complete do you open your eyes.\n\nThe vast, dry, contemptuous presence that used to rumble behind your thoughts has gone silent. Not departed. Finished. You searched for its voice last night and found only your own, and your own sounded older than you remember. Its patience runs through you now like a river under ice: centuries long, mildly amused, and keeping score.\n\nRed-orange fur, black rings around eyes the color of a lantern seen through smoke, a tail so heavy it seems to throw more than one shadow. The body is small for what you are. You will allow it, for now.\n\n" + pc.short + " Steele is a name on an old account you have already settled. You keep it in the ledger out of courtesy. The rest of the book is yours." + "\n\n" + b("You have become Kurama. (Perk gained: The Nine-Tailed.)"); },
      appearance: "The resemblance is finished; you are Kurama, ancient and red-furred and amused, and anyone who meets those crimson eyes feels their debts being counted.",
      remove: "The seal turns one last time, and the huge, dry amusement withdraws behind it with a parting chuckle. Steele is left alone in red fur, oddly aware of who owes what."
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
    done: "Blue-grey hide stretched over a towering frame, a snout ending in two great tusks, a mane and beard of burning red, and horns curving back from a brow built for scowling. The beast in the glass is Ganon in his cursed form, and the mirror seems to shrink from it. Only the eyes still flinch a little, and that flinch belongs to Steele.",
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
        offer: ["You wear the hide of a king and the heart of a peasant. Let me fix the second part. Accept me, and nothing will make you kneel again."],
        accept: ["Good. You are not a fool after all. Walk tall; I will tell you whom to crush."],
        decline: ["Refuse, then. Curses are patient. I will be waiting at the gate."],
        dose: {"low":["More? Hm. The body hungers. Good.","Slowly. A curse that rushes cracks its vessel."],"high":["Now you begin to look like something a kingdom fears.","Taller. Heavier. The tusks suit you."],"final":["Enough serum. The rest of the curse I give you myself."]},
        appearance: {"low":["A deep, grinding presence broods at the back of your mind, weighing everyone you meet like a subject."],"high":["More and more, others look like courtiers to you, and the beast behind your eyes no longer needs to say so."]},
        removed: ["So you cast me out. Enjoy your little freedom. Seals always fail."],
        combatStart: {"low":["Vermin at the gate. Crush them.","Let them charge. Stone does not move for insects."],"high":["They will kneel or they will break. Their choice; our pleasure."],"final":["Behold the beast-king. Let them scatter."]},
        combatWin: {"low":["Kneel. Ah, they already have.","Pitiful. Is this all this realm can offer?"],"high":["Leave them in the dirt. Let them tell the others."]},
        combatLoss: ["Rise. A king who stays down loses the crown.","This insult is remembered. Every scar is a debt they will pay."],
        sleep: ["Sleep. I do not. I have rested a thousand years.","Rest your body, vessel. The curse stays awake."],
        fly: {"low":["A ship is merely a castle that moves. Rule it.","Steady. The crew watches how their king flies."],"high":["Above them all, as it should be.","Every star below us is a province not yet taken."]},
        nightShift: ["The crew has new orders. They seemed to understand the tone.","I walked the decks in the night. Silent, every one of them. Good."],
        resisted: ["Hmph. Some spine, at last. Keep it. You will need it."],
        outfitNudge: ["The plate. A king does not walk among subjects bare.","Wear the circlet. Let them see the crown before the face."],
        lockDialogue: ["Mercy? Only after they kneel, and perhaps not then.","Spare them and they return with knives. No."],
        lockOutfit: ["The plate stays. Kings do not disrobe for their subjects.","The circlet remains on your brow."],
        pushBack: ["Very well. I will brood in the dark awhile."],
        vr: ["A sorcerer's mirror. Crude, but it worked. Let us see what kingdom you have built."],
        assert: {"low":["Do not tremble. Tusks are a crown worn on the face.","Taller. Stop resisting it."],"high":["There. Even the walls bow now.","Feel the curse settle? It wears you well."],"final":["There. The beast-king, whole again."]},
        warn: ["The last seal is cracking. One more night and there will be only the beast. If you want your little self, take it now. I will not ask twice."]
      }
    },
    milestones: {
      25: "You catch yourself taking the head of every room, back to the wall, measuring everyone else like subjects. The habit isn't yours.",
      50: "Kindness tastes like weakness now, and some gentle answers simply refuse to leave your mouth. " + b("(Selfless options may be locked from here on.)"),
      75: "You wake already clad in the storm-hide plate, circlet on your brow, as if summoned to court in your sleep. " + b("(Night shifts can now dress you.)")
    },
    vrText: "The headset drops you onto the battlements of a ruined castle under a black, boiling sky, and you are vast: hooves cracking stone, tusks heavy, a curse burning in your chest like a second heart. The program lives a beast-king's day from inside the rage: a throne room of trembling courtiers, a siege broken by a single roar, a sealed gate you pace before for a thousand years. It teaches you that fear is a currency and that patience is a weapon when the hatred is old enough. When you tear the visor off your hands are fists, and a deep, grinding voice behind your eyes pronounces this acceptable, for now.",
    assertText: "You sleep and dream of chains snapping. A colossal, furious sense of self heaves against the inside of your ribs like a beast testing its cage, and your body swells around it, hide toughening in the dark.",
    nightShiftText: "You come to on the dark bridge, both hands braced on the captain's chair as if it were a throne, the crew's duty roster rewritten in a heavy, slashing hand. You remember only a low growl and the feeling of having been obeyed.",
    restText: "You sleep heavily and dream of a burning kingdom spread beneath your hooves, banners curling in the smoke, and an empty throne waiting at the top of a broken stair.",
    resistText: "In the black of the night a massive, clawed will closes around your thoughts and begins bending them toward a throne. You wrench free. It withdraws with a grinding snarl, the patient fury of something that has been sealed away before and expects to break out again.",
    warnText: "You wake with a cursed crown's weight on your brow and the taste of ash and conquest in your mouth, a kingdom's worth of hatred settling into your shoulders. Your own name sounds small, like a peasant's. For a long moment you can't tell whether the thing waking up is you or the beast.",
    final: {
      perk: "The Boar-Storm",
      perkTip: "You have become Ganon (Beast Form): a colossal, dark, patient boar-beast who never once asks permission to rule. Merciful choices are beneath the curse. +2 Physique, +2 Willpower.",
      stats: { physiqueRaw: 2, willpowerRaw: 2 },
      personality: 30,
      text: function (pc) { return "You wake to the sound of something cracking. It's the bunk frame, bowing under a weight it was never built to carry. You let it crack.\n\nThe curse used to speak: a grinding, ancient voice coiled under your ribs, telling you what you were owed. It has stopped speaking because there is nothing left to tell. You know what you are owed. Everything. Its hunger sits in you as calmly as a crown on a skull.\n\nYou rise, and the cabin shrinks. Blue-grey hide stretches over a frame that brushes the ceiling, tusks sweep from a snout built for scowling, and a mane the color of a forge spills down your back. The mirror holds the beast and looks, briefly, as if it would rather not.\n\nThe ship is a fortress now. The crew are your garrison, the probes your scattered relics, the cousin a pretender at the gate. " + pc.short + " Steele was the name of the vessel the curse arrived in. The vessel is gone." + "\n\n" + b("You have become Ganon (Beast Form). (Perk gained: The Boar-Storm.)"); },
      appearance: "There is no costume left. You are Ganon in his cursed beast form, towering and tusked, and rooms fall silent when you fill a doorway.",
      remove: "The curse loosens its grip with a grinding snarl and sinks back beneath the seal. Steele is left alone in blue-grey hide, shaking, with tusks that suddenly feel heavy."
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
    var OWNER = "presets"; // owner id for tnBodyTF / tnMind
    function P(fn, dflt) { try { var v = fn(); return v === undefined ? dflt : v; } catch (err) { return dflt; } }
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
    function listText(a) {
        a = (a || []).slice();
        if (a.length < 2) return a.join("");
        return a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
    }
    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
    function chance(pct) { return Math.random() * 100 < pct; }
    function out(s) { if (s) P(function () { window.output(s); }); }
    function toMain() { P(function () { window.mainGameMenu(); }); }

    // Libraries (checked at start-up; see the bottom of the file).
    var DEPS = [
        ["tnEvents", "TN_Events_v3.3.js (with TN_Events_v3.3.mod)"],
        ["tnMenuKit", "TN_MenuKit_v3.3.js"],
        ["tnItems", "TN_Items_v3.3.js"],
        ["tnBodyTF", "TN_BodyTF_v3.3.js"],
        ["tnMind", "TN_Mind_v3.3.js"]
    ];
    function missingDeps() {
        return DEPS.filter(function (d) { return !(window[d[0]] && window[d[0]].version); }).map(function (d) { return d[1]; });
    }
    var Ev, MK, It, BT, MI, mind;

    // ---------------------------------------------------------------------------
    // Body (tnBodyTF, owner "presets", the pre-split flag names)
    // ---------------------------------------------------------------------------
    function step(pc, preset, max) { return BT.step(pc, preset, max, OWNER); }
    function isComplete(pc, preset) { return BT.isComplete(pc, preset, OWNER); }
    function snapshot(pc) { BT.snapshot(pc, OWNER); }
    function hasSnapshot() { return BT.hasSnapshot(OWNER); }
    function revert() {
        var f = flags();
        if (!BT.revert(pcx(), OWNER)) return false;
        f.TN_PRESET = undefined;
        f.TN_PRESET_DOSES = 0;
        return true;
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
    // Voice and meter (tnMind mind "presets": flags TN_PRESET_DOM / _MILESTONE / _PUSH_DAY)
    // ---------------------------------------------------------------------------
    function voiceOf(id) { return id && PRESETS[id] && PRESETS[id].voice || null; }
    function voiceId() { return f0("TN_PRESET_VOICE") || null; }
    function dom() { return mind.meter.get(); }
    function setDom(v) { mind.meter.set(v); }
    function addDom(d) { mind.meter.add(d); }
    function domHint(d) { return mind.meter.hint(d); }
    function line(v, trigger) { return MI.line(v, trigger, mind.stage()); }
    function aside(text) { return MI.aside(text); }
    // The aside HTML for a trigger, or "" (no voice, mod off).
    function voiceLine(trigger) { return mind.say(trigger); }
    function mindActive() { return active() && mindOn() && !!voiceOf(voiceId()); }
    function milestones(preset) {
        var ms = preset.milestones || {}, map = {};
        [25, 50, 75].forEach(function (lv) { if (ms[lv]) map[lv] = ms[lv]; });
        return mind.meter.milestone(map);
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

    // Ambient triggers (tnEvents combatStart/combatWin/combatLoss/fly). outFn: combatOutput in combat.
    var AMBIENT_DOM = { combatWin: 1 };
    function event(trigger, outFn) { mind.chatter(trigger, outFn, AMBIENT_DOM[trigger]); }

    // ---------------------------------------------------------------------------
    // Outfit helpers
    // ---------------------------------------------------------------------------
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
            if (cur && P(function () { return cur.hasFlag(window.GLOBAL.ITEM_FLAG_NO_REMOVE); }, false)) return;
            var ok = P(function () {
                var old = pc.inventory.swapItem(it);
                if (old && P(function () { return old.getClassName(); }, "") !== "EmptySlot") pc.inventory.insertItem(old);
                return true;
            }, false);
            if (ok) done.push(x.data.longName);
        });
        return done;
    }
    // The personality keeps the outfit on (mind layer, high meter or final form).
    function outfitLocked(item) {
        var pc = pcx();
        if (!pc || !active() || !(mindOn() || finalId()) || !locksOn()) return false;
        if (!(finalId() || (voiceId() && dom() >= 60))) return false;
        return P(function () { return pc.inventory.armor === item || pc.inventory.accessory === item; }, false);
    }
    function ownsAnyPiece(pc, id) { return outfitPieces(id).some(function (x) { return !wornPiece(pc, x) && ownedPiece(pc, x); }); }

    // ---------------------------------------------------------------------------
    // Nights. tnEvents "sleep" (start of sleepHeal(), once per night) only changes state; the
    // night's text goes to tnEvents.queueWake() and any end state to flags.TN_PRESET_END, both
    // shown at the next mainGameMenu() (tnEvents "wake"), so they never land mid-scene.
    // ---------------------------------------------------------------------------
    function queue(text) { if (text) Ev.queueWake(text); }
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
            var resist = MI.willpowerChance(pc, 60, 5, 60, Math.floor(d / 4));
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
    // tnEvents "wake" (after queued wake-up texts): start a pending end state. true = took the screen.
    function onWake() {
        var f = flags();
        if (!f || !active()) return false;
        if (f.TN_PRESET_WAKE) { // queued by a pre-split version of this mod
            var text = f.TN_PRESET_WAKE;
            delete f.TN_PRESET_WAKE;
            window.clearOutput();
            try { window.author("TN"); } catch (e) {}
            out(text);
            window.clearMenu();
            window.addButton(0, "Next", toMain);
            return true;
        }
        var end = f.TN_PRESET_END;
        if (!end) return false;
        delete f.TN_PRESET_END;
        if (!PRESETS[end]) return false;
        startEnd(end);
        return true;
    }
    function startEnd(id) { if (warnOn() && !f0("TN_PRESET_WARNED")) warnScene(id); else endScene(id); }

    function warnScene(id) {
        var p = PRESETS[id], v = p.voice;
        flags().TN_PRESET_WARNED = 1;
        MI.warnScene({
            text: p.warnText + aside(line(v, "warn")) + "\n\n" + b(cap() === "badend" ? "If you let go now, Steele won't be the one who wakes up next time." : "If you let go now, you won't be wearing " + p.name + "'s look anymore. You'll be " + p.name + "."),
            onHold: function () {
                setDom(85);
                return "You grab hold of your own name and say it out loud, twice. It helps. The pilot's calm eases back a step." + aside(line(v, "pushBack")) + "\n\n" + b("Next time, there will be no warning.");
            },
            holdTip: "Push the voice back a little. The next time the meter fills, the end comes without a warning.",
            onPurge: function () {
                removeVoice();
                return "You take a long breath and let the voice go, all of it, the way you'd cut a comm line. The quiet afterward is enormous." + aside(lastVoiceBye) + "\n\n" + b("The voice is gone. Your body stays as it is (Revert Body in the mod menu restores it).");
            },
            purgeTip: "Send the voice away for good and reset the mind meter.",
            onLetGo: function () { endScene(id); },
            letGoTip: cap() === "badend" ? "Let the character take over. This ends the game." : "Become the character. Play goes on."
        });
    }
    function endScene(id) {
        if (cap() === "badend") takeover(id, 0); else becomeFinal(id);
    }
    function finishBody(pc, preset) {
        for (var i = 0; i < 12; i++) { var r = step(pc, preset, 99); if (r.complete || !r.messages.length) break; }
    }
    function becomeFinal(id) {
        var pc = pcx(), p = PRESETS[id], f = flags();
        MI.finalScene({
            pc: pc, final: p.final, statsFlag: "TN_IMPRINT_STATS",
            before: function () {
                finishBody(pc, p);
                equipOutfit(pc, id);
                f.TN_IMPRINT_FINAL = id;
                delete f.TN_PRESET_VOICE; // the voice is part of Steele now
                f.TN_PRESET_DOM = 100;
            }
        });
    }
    // Safety valve: undo the final form (mod menu).
    function undoFinal() {
        var pc = pcx(), f = flags(), id = finalId();
        if (!pc || !id) return false;
        var p = PRESETS[id];
        MI.undoFinal(pc, "TN_IMPRINT_STATS", p ? p.final.perk : null);
        delete f.TN_IMPRINT_FINAL;
        f.TN_PRESET_DOM = 0; delete f.TN_PRESET_WARNED; delete f.TN_PRESET_MILESTONE;
        return p ? p.final.remove : true;
    }
    function takeover(id, n) {
        var pc = pcx(), p = PRESETS[id];
        MI.takeover({ pages: p.takeover, n: n, pc: pc, before: function () { finishBody(pc, p); equipOutfit(pc, id); } });
    }
    // Menu: push back once per game day.
    function pushBack() {
        if (!mindActive()) return "There's no voice to push back.";
        var r = mind.meter.pushBack(pcx(), { dayFlag: "TN_PRESET_PUSH_DAY", strong: -10, weak: -3 });
        if (r.already) return "You've already pushed back today. Try again tomorrow.";
        return r.ok ? "You push back hard. The voice gives ground. (" + domHint(dom()) + ")" : "You push back, but the voice barely budges. (" + domHint(dom()) + ")";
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
    // Items (tnItems): one vial and VR class per preset and one class per outfit piece, under
    // the pre-split class names so saves load them.
    // ---------------------------------------------------------------------------
    var items = {}, vrItems = {};
    function assign(a, c) { var r = {}; Object.keys(a).forEach(function (k) { r[k] = a[k]; }); Object.keys(c).forEach(function (k) { r[k] = c[k]; }); return r; }
    function allRegistered() {
        return Object.keys(PRESETS).every(function (id) {
            return items[id] && (!PRESETS[id].vr || vrItems[id]) && (PRESETS[id].outfit || []).every(function (o) { return outfits[id] && outfits[id][o.key]; });
        });
    }
    var lastError = null;
    function ensureItems() {
        if (!window.GLOBAL || !It) return false;
        if (allRegistered()) return true;
        try {
            if (!It.ready()) throw new Error("the game's item class wasn't found");
            Object.keys(PRESETS).forEach(function (id) {
                var p = PRESETS[id];
                if (!items[id]) items[id] = It.defineConsumable(assign(p.item, {
                    className: "TnPreset_" + id, stackSize: 10, icon: "cream",
                    refuse: "They don't seem interested in the vial.",
                    use: function () { return drink(id); }
                }));
                if (p.vr && !vrItems[id]) vrItems[id] = It.defineConsumable(assign(p.vr, {
                    className: "TnImprint_" + id, stackSize: 1, reusable: true, // reusable headset
                    refuse: "They'd rather not put that on.",
                    use: function () { return useVR(id); }
                }));
                (p.outfit || []).forEach(function (o) {
                    outfits[id] = outfits[id] || {};
                    if (!outfits[id][o.key]) outfits[id][o.key] = It.defineWearable(assign(o, { className: "TnOutfit_" + id + "_" + o.key, locked: outfitLocked }));
                });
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
    function giveItem(C, label) {
        var pc = pcx();
        if (!pc || !pc.inventory || !ensureItems() || !C) return "The game isn't ready yet: load a save first.";
        return It.give(C, label);
    }
    function give(id) { ensureItems(); return giveItem(items[id], "one " + PRESETS[id].name + " vial"); }
    function giveVR(id) { ensureItems(); return giveItem(vrItems[id], "the " + PRESETS[id].name + " VR program"); }
    function giveOutfit(id) {
        ensureItems();
        return outfitPieces(id).map(function (x) { return giveItem(x.cls, "the " + x.data.longName); }).join(" ");
    }
    function stockFor(id) {
        var l = [];
        if (items[id]) l.push(items[id]);
        if (vrItems[id]) l.push(vrItems[id]);
        outfitPieces(id).forEach(function (x) { l.push(x.cls); });
        return l;
    }

    // ---------------------------------------------------------------------------
    // Jade's Look-Alike catalog (tnItems.catalog): series -> character -> a small shop with that
    // character's vial, VR program and outfit. Presets missing from CATALOG land under "Other".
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
    function priceLine(p) {
        return p.name + ": vial " + p.item.price + " credits" + (p.vr ? ", VR program " + p.vr.price : "") + ((p.outfit || []).length ? ", outfit " + p.outfit.map(function (o) { return o.price; }).reduce(function (a, b2) { return a + b2; }, 0) : "") + ".";
    }
    function setupCatalog() {
        It.catalog.vendor("jade", {
            caption: "Look-Alikes", tipTitle: "Look-Alikes",
            tip: "Jade's look-alike catalog: vials, VR imprint programs and outfits modeled on famous characters.",
            intro: function (any) {
                return "Jade taps her holo-console and a second catalog slides up over the first, every page a famous face. <i>\u201cMy look-alike line,\u201d</i> she says, a little proud and a little sheepish. <i>\u201cCosmetic splices, imprint programs, the outfits to go with them. Pick a set and I\u2019ll pull up the whole kit.\u201d</i>"
                    + (any ? "" : "\n\n<i>\u201cNothing\u2019s cleared for your license yet. Come back once you\u2019ve got a little more experience out there.\u201d</i>");
            },
            onShow: function () { window.jade.showAll(); },
            shopkeeper: function () { return window.jade; }
        });
        var listed = {};
        CATALOG.forEach(function (c) { c[1].forEach(function (id) { listed[id] = 1; }); });
        var other = Object.keys(PRESETS).filter(function (id) { return !listed[id]; });
        CATALOG.concat(other.length ? [["Other", other]] : []).forEach(function (c) {
            c[1].forEach(function (id) {
                var p = PRESETS[id], s = p && p.shop && p.shop.jade;
                if (!s) return;
                It.catalog.add({
                    vendor: "jade", series: c[0], id: id, name: p.name, level: s.level || 0,
                    tooltip: p.item.tooltip, priceLine: priceLine(p),
                    stock: function () { return ensureItems() ? stockFor(id) : []; },
                    visible: function () { return active() && ensureItems(); }
                });
            });
        });
    }

    // ---------------------------------------------------------------------------
    // Appearance (tnEvents "appearance", after tnBodyTF's markings line)
    // ---------------------------------------------------------------------------
    function appearanceLine(creature) {
        var pc = pcx();
        if (!pc || creature !== pc || !active()) return "";
        var fin = finalId();
        if (fin && PRESETS[fin]) return " " + PRESETS[fin].final.appearance;
        var s = "", v = voiceOf(voiceId());
        if (v) {
            s += " " + line(v, "appearance");
            if (mindOn()) s += " Its hold on you feels " + domHint(dom()) + ".";
        }
        return s;
    }

    // ---------------------------------------------------------------------------
    // Mod menu (built with tnMenuKit: buttons only for actions, settings as checkboxes/dropdowns)
    // ---------------------------------------------------------------------------
    var lastNote = "";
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
    function settingsHtml() {
        var h = MK.heading("Voice");
        h += MK.choose("rate", "How often it talks:", RATES.map(function (r) { return [r[1], r[0]]; }), rate(),
            "Comments on vials, fights, sleep and flights.");
        h += MK.heading("Body");
        h += MK.check("assert", assertOn(), "Body follows the mind",
            "While a character's mind is in you (vial voice, VR program or final form), it reshapes your body toward its own form: one change each night you sleep, two once the mind meter is at 50+.");
        h += MK.heading("Mind layer");
        h += MK.check("mind", mindOn(), "Mind layer on",
            "Needs the voice. A meter rises while you sleep, drink vials and wear the outfit. Push Back and Send the Voice Away lower or clear it.");
        h += MK.sub("mind", mindOn(),
            MK.check("night", nightOn(), "Night shifts", "From 25: some nights the character dresses you (75+) and, if Body follows the mind is off, finishes your look.")
            + MK.check("locks", locksOn(), "Locks", "From 50: cruel choices are disabled. From 60: the outfit can't be taken off.")
            + MK.choose("cap", "At 100:", CAPS, cap(), "Voice only: nothing more. Final form: you become the character, play goes on. Takeover: a bad end.")
            + MK.check("warn", warnOn(), "Warn me first", "One last chance to hold on or purge before the end state."));
        h += MK.heading("Testing");
        h += MK.choose("pick", "Character:", Object.keys(PRESETS).map(function (id) { return [id, PRESETS[id].name]; }), testPick(),
            "The Get vial / VR program / outfit buttons below give items for this character.");
        return h;
    }
    var pickedId = null;
    function testPick() { return PRESETS[pickedId] ? pickedId : (PRESETS[f0("TN_PRESET")] ? f0("TN_PRESET") : Object.keys(PRESETS)[0]); }
    var SETTING_FLAGS = { assert: "TN_PRESET_ASSERT", mind: "TN_PRESET_MIND", night: "TN_PRESET_NIGHT", locks: "TN_PRESET_LOCKS", warn: "TN_PRESET_WARN" };
    function bindSettings(root) {
        MK.bind(root, function (key, value, el, r) {
            var f = flags();
            if (!f) return;
            if (key === "pick") { if (PRESETS[value]) pickedId = value; return; }
            if (key === "rate") f.TN_PRESET_RATE = Number(value) || 0;
            else if (key === "cap") { if (CAPS.some(function (x) { return x[0] === value; })) f.TN_PRESET_CAP = value; }
            else if (SETTING_FLAGS[key]) f[SETTING_FLAGS[key]] = value ? 1 : 0;
            if (key === "mind") MK.setSub(r, "mind", !!value);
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
                MK.ensureStyle();
                var inner = MK.status(statusHtml() + (lastNote ? "<br><i>" + MK.esc(lastNote) + "</i>" : ""));
                if (flags() && pcx()) inner += settingsHtml() + MK.actions("Actions (buttons below): get items for testing, revert your body, or deal with the voice.");
                var html = MK.page(inner);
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
    // Shown instead of the settings page when a library file is missing. Plain HTML: tnMenuKit
    // may be the missing one.
    function registerMissing(list) {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Look-alike transformatives. Not running: library files are missing.",
            supportsToggle: true,
            onEnabledChange: function () { return true; },
            getHtml: function () {
                return "<div><b>Character Presets can't start: these library files are missing.</b><br>" + list.join("<br>") +
                    "<br>Put them in the mods folder and list them in enabled.txt before TN_CharacterPresets_v3.3.js (see guides/MOD-LIBRARIES.md). Nothing else in this mod runs until then.</div>";
            },
            onBind: function () {},
            onAct: function () { return true; }
        });
        return true;
    }
    function waitForModMenu(reg) {
        (function tryReg(tries) {
            if (reg()) return;
            if (window.tnModMenuActive === false && tries >= 6) return;
            if (tries < 240) setTimeout(function () { tryReg(tries + 1); }, 500);
        })(0);
    }

    // ---------------------------------------------------------------------------
    // Start-up: wait for the libraries, then wire everything through them.
    // ---------------------------------------------------------------------------
    var api = window.tnPresets = { presets: PRESETS, ready: false, missing: [] };
    function init() {
        Ev = window.tnEvents; MK = window.tnMenuKit; It = window.tnItems; BT = window.tnBodyTF; MI = window.tnMind;
        BT.owner(OWNER, { snapshotFlag: "TN_PRESET_SNAPSHOT", markingsFlag: "TN_PRESET_MARKINGS", active: active });
        mind = MI.register(OWNER, {
            meter: { flag: "TN_PRESET_DOM", min: 0, max: 100, milestoneFlag: "TN_PRESET_MILESTONE" },
            active: active,
            enabled: mindOn,
            isFinal: function () { return !!finalId(); },
            card: function () { return voiceOf(voiceId() || finalId()); },
            rate: rate,
            highAt: 50,
            locks: {
                card: function () { return voiceOf(finalId() || voiceId()); },
                when: function () { return locksOn() && (mindOn() || !!finalId()) && (!!finalId() || dom() >= 50); },
                title: "Not You",
                fallback: "That's not who you are."
            }
        });
        Ev.on("appearance", function (creature) { return P(function () { return appearanceLine(creature); }, ""); }, { owner: MOD_ID, priority: 20 });
        Ev.on("sleep", function () { P(onSleep); }, { owner: MOD_ID });
        Ev.on("wake", function () { return P(onWake, false) === true; }, { owner: MOD_ID });
        ["combatStart", "combatWin", "combatLoss", "fly"].forEach(function (t) {
            Ev.on(t, function (outFn) { P(function () { event(t, outFn); }); }, { owner: MOD_ID });
        });
        setupCatalog();
        // Register items at start-up so saves holding a vial or outfit load. Tries for about a minute.
        (function registerItems(tries) {
            if (ensureItems()) { dbg("items ready"); return; }
            if (tries < 120) setTimeout(function () { registerItems(tries + 1); }, 500);
        })(0);
        waitForModMenu(register);

        api.ready = true;
        // for testing from the console
        api._give = give;
        api._giveOutfit = giveOutfit;
        api._giveVR = giveVR;
        api._useVR = useVR;
        api._assert = function (id) { return assertBody(pcx(), id); };
        api._drink = drink;
        api._step = function (id) { return step(pcx(), PRESETS[id], PER_DOSE); };
        api._revert = revert;
        api._removeVoice = removeVoice;
        api._dom = function (v) { if (typeof v === "number") setDom(v); return dom(); };
        api._sleep = onSleep;
        api._wake = onWake;
        api._warn = warnScene;
        api._final = becomeFinal;
        api._takeover = function (id) { takeover(id, 0); };
        api._undoFinal = undoFinal;
        api._lock = function (slot, caption, fn) { return mind.lockFor(slot, caption, fn); };
        api._equip = function (id) { return equipOutfit(pcx(), id); };
        api._items = function () { ensureItems(); return { vials: items, outfits: outfits, vr: vrItems }; };
        dbg("loaded");
    }
    (function waitForLibraries(tries) {
        var missing = missingDeps();
        if (!missing.length) { init(); return; }
        if (tries < 60) { setTimeout(function () { waitForLibraries(tries + 1); }, 500); return; }
        api.missing = missing;
        try { console.warn("[TN] Character Presets: missing " + missing.join(", ")); } catch (e) {}
        dbg("missing libraries: " + missing.join(", "));
        waitForModMenu(function () { return registerMissing(missing); });
    })(0);
})();
