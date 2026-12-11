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
            done: function (pc, t) { return pc.skinType === G(t.type); },
            can: function (pc, t) { return unlocked(pc, "skinTypeUnlocked", G(t.type)); },
            apply: function (pc, t, p) { pc.skinType = G(t.type); pc.skinFlags = Gs(t.flags); return say(p, "skin", t) || "Your skin changes. " + b("Your skin has changed!"); }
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
            // markings sit on fur: wait until the skin is fur
            can: function (pc) { return pc.skinType === G("SKIN_TYPE_FUR"); },
            apply: function (pc, t, p) {
                flags().TN_PRESET_MARKINGS = JSON.stringify({ color: t.color, areas: t.areas.slice() });
                return say(p, "markings", t) || "Patches of your fur fade to " + t.color + ". " + b("You now have " + t.color + " markings!");
            }
        },
        hair: {
            done: function (pc, t) { return pc.hairColor === t.color; },
            can: function () { return true; },
            apply: function (pc, t, p) { pc.hairColor = t.color; return say(p, "hair", t) || "Your hair turns " + t.color + ". " + b("Your hair is now " + t.color + "!"); }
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
        "furColor", "faceType", "faceFlags", "eyeType", "eyeColor", "armType", "armFlags",
        "legType", "legCount", "legFlags", "genitalSpot", "hairColor", "tallness", "tone", "thickness"];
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
    function shop(shopId, list) {
        if (!active() || !Array.isArray(list) || !ensureItems()) return;
        var pc = pcx();
        Object.keys(PRESETS).forEach(function (id) {
            var s = PRESETS[id].shop && PRESETS[id].shop[shopId];
            if (!s || (Number(P(function () { return pc.level; }, 0)) < (s.level || 0))) return;
            if (items[id] && list.indexOf(items[id]) < 0) list.push(items[id]);
            if (vrItems[id] && list.indexOf(vrItems[id]) < 0) list.push(vrItems[id]);
            outfitPieces(id).forEach(function (x) { if (list.indexOf(x.cls) < 0) list.push(x.cls); });
        });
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
        if (m && pc.skinType === G("SKIN_TYPE_FUR")) {
            var areas = (m.areas || []).filter(function (a) { return !AREA_NEEDS[a] || AREA_NEEDS[a](pc); }).map(function (a) {
                return a === "tail tip" ? (pc.tailCount > 1 ? "the tips of your tails" : "the tip of your tail") : "your " + a;
            });
            if (areas.length) s += " Your " + pc.furColor + " fur gives way to " + m.color + " on " + listText(areas) + ".";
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
        return h + "</div>";
    }
    var SETTING_FLAGS = { assert: "TN_PRESET_ASSERT", mind: "TN_PRESET_MIND", night: "TN_PRESET_NIGHT", locks: "TN_PRESET_LOCKS", warn: "TN_PRESET_WARN" };
    function bindSettings(root) {
        if (!root || !root.querySelectorAll) return;
        Array.prototype.forEach.call(root.querySelectorAll("[data-tn-ps]"), function (el) {
            var key = el.getAttribute("data-tn-ps");
            el.addEventListener("change", function () {
                var f = flags();
                if (!f) return;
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
            description: "Look-alike transformatives: vials (or a VR imprint) reshape you toward a character's look, first Fox McCloud. Jade on Tavros sells them from level 4. You stay Steele unless you choose otherwise below.",
            supportsToggle: true,
            onEnabledChange: function () { return true; },
            getHtml: function () {
                ensureStyle();
                var html = '<div class="tnPS"><div class="tnPSStatus">' + statusHtml() + (lastNote ? "<br><i>" + esc(lastNote) + "</i>" : "") + "</div>";
                if (flags() && pcx()) html += settingsHtml() + '<div class="tnPSActions">Actions (buttons below): get items for testing, revert your body, or deal with the voice.</div>';
                html += "</div>";
                Object.keys(PRESETS).forEach(function (id) {
                    html += '<button type="button" data-mod-act="give:' + id + '">Get ' + PRESETS[id].name + " vial</button>";
                    if (PRESETS[id].vr) html += '<button type="button" data-mod-act="vr:' + id + '">Get ' + PRESETS[id].name + " VR program</button>";
                    if ((PRESETS[id].outfit || []).length) html += '<button type="button" data-mod-act="outfit:' + id + '">Get ' + PRESETS[id].name + " outfit</button>";
                });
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
