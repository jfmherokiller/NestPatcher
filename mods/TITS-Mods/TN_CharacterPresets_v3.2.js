/* TN Character Presets for Trials in Tainted Space (Modv3.2, checked against 0.9.169).
   One data-driven engine for "look-alike" transformatives: each preset is data (body-part
   targets, item name, messages), and each preset gets its own vial item. Drinking a vial makes
   up to PER_DOSE changes toward the preset, in order, the way the game's own transformatives do.
   First preset: Fox McCloud (a fox look-alike). More presets = more entries in PRESETS.

   - Costume rule: the body ends up looking like the character, but Steele stays Steele. The
     character's name is only on the vial; the change text describes Steele's own body.
   - The game's TF blockers still apply: every change whose part has a game "...Unlocked()" check
     goes through it (fur color, eyes, skin, legs, tail).
   - The first dose saves your body as it was (flags.TN_PRESET_SNAPSHOT); "Revert Body" in the
     mod menu puts those parts back.
   - Markings (two-tone fur, e.g. Fox's white muzzle/chest/tail tip): the game has no field for
     them, so they're stored in flags.TN_PRESET_MARKINGS and shown by one line in Appearance,
     added by TN_CharacterPresets_v3.2.mod (window.tnPresetMarkings). Without the .mod they're
     simply not described.
   - Personality voice (PLACEHOLDER, opt-in): when a preset's look is complete the vial offers the
     character's voice in the back of Steele's head. Accepting sets flags.TN_PRESET_VOICE; the
     voice then comments as an aside (only on vial doses for now; window.tnPresetVoice(trigger)
     is the entry point later hooks will call). Turn it off any time in the mod menu.
   - Getting a vial: TN Mod Settings / Android Mods > "Character Presets" > "Get <name> vial"
     (a test source until a shop sells them).
   - Items: TnPreset_<id> (e.g. TnPreset_fox_mccloud), a PILL.
   - Flags: TN_PRESET (last preset used), TN_PRESET_DOSES (doses taken),
     TN_PRESET_SNAPSHOT (the pre-TF body as JSON), TN_PRESET_MARKINGS (JSON {color, areas}),
     TN_PRESET_VOICE (id of the active voice), TN_PRESET_VOICE_OFFERED (ids already offered).
   - Used while the mod is off, a vial stays in your bag.
   - Text is PLACEHOLDER for now; real original writing comes later.
   The items register through the game's class registry (window.Serialization); the .mod only adds
   the Appearance line. */
(function () {
    "use strict";
    if (window.tnPresets) return;

    var MOD_ID = "TN_CharacterPresets";
    var NAME = "Character Presets";
    var PER_DOSE = 3;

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
                tooltip: "PLACEHOLDER: a slim vial of orange serum with a pilot's wings on the label. The fine print promises the look of a famous fox pilot: orange fur, a white muzzle, chest and tail tip, and green eyes. You stay you; only the body changes.",
                price: 4000
            },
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
                { part: "markings", color: "white", areas: ["muzzle", "chest", "tail tip"] }
            ],
            // PLACEHOLDER personality card. Lines are grouped by trigger; one is picked at random.
            // Original lines in the character's spirit (a calm, steady squadron leader), never quoted.
            voice: {
                name: "the pilot",
                style: "calm, steady, encouraging; a leader who looks out for his wingmates",
                leaning: "Nice",
                lines: {
                    offer: ["PLACEHOLDER: Steady. You've got the look down, but a pilot is more than the fur. Want a wingmate in there with you?"],
                    accept: ["PLACEHOLDER: Good. I'll keep my comments short and my eyes open. You fly; I'll watch your six."],
                    decline: ["PLACEHOLDER: Understood. Clear skies, then."],
                    dose: [
                        "PLACEHOLDER: Another one? We're already flight-ready, partner.",
                        "PLACEHOLDER: Easy on those. Save the credits for fuel."
                    ],
                    appearance: ["PLACEHOLDER: Somewhere at the back of your mind, a calm, steady voice is keeping you company."],
                    removed: ["PLACEHOLDER: Copy that. Signing off. Take care of yourself out there."]
                }
            },
            done: "PLACEHOLDER: You check yourself over. Orange fur, white muzzle and chest, green eyes, a long fox tail: the look is complete. It is still your face looking back, though: you are Steele, just in a very convincing costume."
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
    function active() {
        return (window.tnModMenuActive !== true || typeof window.isTnModEnabled !== "function") ||
            window.isTnModEnabled(MOD_ID);
    }
    function dbg(msg) {
        try { if (window.tnModMenuActive === true && typeof window.tnDebugLog === "function") window.tnDebugLog("[Presets] " + msg); } catch (e) {}
    }
    // A game "...Unlocked(value)" check. Parts with no such check in the game are allowed.
    function unlocked(pc, fn, value) {
        if (typeof pc[fn] !== "function") return true;
        return P(function () { return pc[fn](value) !== false; }, true);
    }
    function listText(a) {
        a = (a || []).slice();
        if (a.length < 2) return a.join("");
        return a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
    }
    function getMarkings() { return P(function () { return JSON.parse(flags().TN_PRESET_MARKINGS); }, null); }
    function sameList(a, b) {
        a = (a || []).slice().sort(); b = (b || []).slice().sort();
        return a.length === b.length && a.every(function (v, i) { return v === b[i]; });
    }

    // ---------------------------------------------------------------------------
    // Part handlers: done(pc, t) = already matches; can(pc, t) = the game allows it;
    // apply(pc, t) changes it and returns the message.
    // ---------------------------------------------------------------------------
    var PARTS = {
        ears: {
            done: function (pc, t) { return pc.earType === G(t.type) && sameList(pc.earFlags, Gs(t.flags)); },
            can: function () { return true; },
            apply: function (pc, t) { pc.earType = G(t.type); pc.earFlags = Gs(t.flags); return "PLACEHOLDER: Your ears stretch up into tall, pointed fox ears."; }
        },
        tail: {
            done: function (pc, t) { return pc.tailType === G(t.type) && pc.tailCount === t.count && sameList(pc.tailFlags, Gs(t.flags)); },
            can: function (pc, t) {
                if (P(function () { return pc.hasParasiteTail(); }, false)) return false; // leave parasite tails alone
                if (P(function () { return pc.tailGenital; }, 0)) return false;          // and tail genitals
                return unlocked(pc, "tailTypeUnlocked", G(t.type)) && unlocked(pc, "tailCountUnlocked", t.count);
            },
            apply: function (pc, t) {
                var had = pc.tailCount > 0;
                pc.tailType = G(t.type); pc.tailCount = t.count; pc.tailFlags = Gs(t.flags);
                return had ? "PLACEHOLDER: Your tail reshapes into a single long, bushy fox tail." : "PLACEHOLDER: A long, bushy fox tail grows from the base of your spine.";
            }
        },
        skin: {
            done: function (pc, t) { return pc.skinType === G(t.type); },
            can: function (pc, t) { return unlocked(pc, "skinTypeUnlocked", G(t.type)); },
            apply: function (pc, t) { pc.skinType = G(t.type); pc.skinFlags = Gs(t.flags); return "PLACEHOLDER: A coat of soft fur spreads across your body."; }
        },
        fur: {
            done: function (pc, t) { return pc.furColor === t.color; },
            can: function (pc, t) { return unlocked(pc, "furColorUnlocked", t.color); },
            apply: function (pc, t) { pc.furColor = t.color; return "PLACEHOLDER: Your fur warms to a bright " + t.color + "."; }
        },
        face: {
            done: function (pc, t) { return pc.faceType === G(t.type) && Gs(t.flags).every(function (f) { return pc.hasFaceFlag(f); }); },
            can: function () { return true; },
            apply: function (pc, t) {
                pc.faceType = G(t.type);
                Gs(t.flags).forEach(function (f) { if (!pc.hasFaceFlag(f)) pc.addFaceFlag(f); });
                return "PLACEHOLDER: Your face pushes forward into a narrow fox muzzle.";
            }
        },
        eyes: {
            done: function (pc, t) { return pc.eyeType === G(t.type) && pc.eyeColor === t.color; },
            can: function (pc, t) {
                return (pc.eyeType === G(t.type) || unlocked(pc, "eyeTypeUnlocked", G(t.type))) &&
                    (pc.eyeColor === t.color || unlocked(pc, "eyeColorUnlocked", t.color));
            },
            apply: function (pc, t) { pc.eyeType = G(t.type); pc.eyeColor = t.color; return "PLACEHOLDER: Your eyes sharpen into fox eyes, " + t.color + " as spring leaves."; }
        },
        arms: {
            done: function (pc, t) { return pc.armType === G(t.type) && sameList(pc.armFlags, Gs(t.flags)); },
            can: function () { return true; },
            apply: function (pc, t) { pc.armType = G(t.type); pc.armFlags = Gs(t.flags); return "PLACEHOLDER: Fur runs down your arms and your hands grow soft paw pads."; }
        },
        legs: {
            done: function (pc, t) { return pc.legType === G(t.type) && pc.legCount === 2 && sameList(pc.legFlags, Gs(t.flags)); },
            can: function (pc, t) {
                if (!unlocked(pc, "legTypeUnlocked", G(t.type))) return false;
                return pc.legCount === 2 || unlocked(pc, "legCountUnlocked", 2);
            },
            apply: function (pc, t) {
                pc.legCount = 2; pc.genitalSpot = 0;
                pc.legType = G(t.type); pc.legFlags = Gs(t.flags);
                return "PLACEHOLDER: Your legs reshape into digitigrade fox legs with padded paws.";
            }
        },
        markings: {
            done: function (pc, t) {
                var m = getMarkings();
                return !!m && m.color === t.color && sameList(m.areas, t.areas);
            },
            // markings sit on fur: wait until the skin is fur
            can: function (pc) { return pc.skinType === G("SKIN_TYPE_FUR"); },
            apply: function (pc, t) {
                flags().TN_PRESET_MARKINGS = JSON.stringify({ color: t.color, areas: t.areas.slice() });
                return "PLACEHOLDER: Patches of your fur fade to " + t.color + ": " + listText(t.areas) + ".";
            }
        },
        hair: {
            done: function (pc, t) { return pc.hairColor === t.color; },
            can: function () { return true; },
            apply: function (pc, t) { pc.hairColor = t.color; return "PLACEHOLDER: Your hair settles into the same " + t.color + " as your fur."; }
        }
    };

    // ---------------------------------------------------------------------------
    // Snapshot and revert
    // ---------------------------------------------------------------------------
    var SNAP_FIELDS = ["earType", "earFlags", "tailType", "tailCount", "tailFlags", "skinType", "skinFlags",
        "furColor", "faceType", "faceFlags", "eyeType", "eyeColor", "armType", "armFlags",
        "legType", "legCount", "legFlags", "genitalSpot", "hairColor"];

    function snapshot(pc) {
        var f = flags();
        if (f.TN_PRESET_SNAPSHOT) return;
        var s = {};
        SNAP_FIELDS.forEach(function (k) { var v = pc[k]; s[k] = Array.isArray(v) ? v.slice() : v; });
        s._markings = f.TN_PRESET_MARKINGS || null;
        f.TN_PRESET_SNAPSHOT = JSON.stringify(s);
    }
    function hasSnapshot() { return !!P(function () { return flags().TN_PRESET_SNAPSHOT; }, null); }
    function revert() {
        var pc = pcx(), f = flags();
        var s = P(function () { return JSON.parse(f.TN_PRESET_SNAPSHOT); }, null);
        if (!pc || !s) return false;
        SNAP_FIELDS.forEach(function (k) { if (k in s) pc[k] = Array.isArray(s[k]) ? s[k].slice() : s[k]; });
        if (s._markings) f.TN_PRESET_MARKINGS = s._markings; else delete f.TN_PRESET_MARKINGS;
        delete f.TN_PRESET_SNAPSHOT;
        f.TN_PRESET = undefined;
        f.TN_PRESET_DOSES = 0;
        return true;
    }

    // ---------------------------------------------------------------------------
    // The engine: one dose = up to PER_DOSE changes. Returns { messages, blocked, complete }.
    // ---------------------------------------------------------------------------
    function step(pc, preset, max) {
        var out = { messages: [], blocked: [], complete: false };
        preset.parts.forEach(function (t) {
            var h = PARTS[t.part];
            if (!h || out.messages.length >= max) return;
            if (P(function () { return h.done(pc, t); }, false)) return;
            if (!P(function () { return h.can(pc, t); }, false)) { out.blocked.push(t.part); return; }
            var msg = P(function () { return h.apply(pc, t); }, null);
            if (msg) out.messages.push(msg);
        });
        out.complete = preset.parts.every(function (t) {
            var h = PARTS[t.part];
            return !h || P(function () { return h.done(pc, t); }, false);
        });
        return out;
    }

    // ---------------------------------------------------------------------------
    // Appearance line (called by the .mod hook after the face paragraph)
    // ---------------------------------------------------------------------------
    var AREA_NEEDS = {
        muzzle: function (pc) { return P(function () { return pc.hasMuzzle(); }, false); },
        "tail tip": function (pc) { return pc.tailCount > 0; }
    };
    function markingsLine(creature) {
        var pc = pcx();
        if (!pc || creature !== pc || !active()) return "";
        var m = getMarkings();
        if (!m || pc.skinType !== G("SKIN_TYPE_FUR")) return "";
        var areas = (m.areas || []).filter(function (a) { return !AREA_NEEDS[a] || AREA_NEEDS[a](pc); }).map(function (a) {
            return a === "tail tip" ? (pc.tailCount > 1 ? "the tips of your tails" : "the tip of your tail") : "your " + a;
        });
        if (!areas.length) return "";
        var line = " Your " + pc.furColor + " fur gives way to " + m.color + " on " + listText(areas) + ".";
        var v = voiceOf(f0("TN_PRESET_VOICE"));
        if (v) line += " " + pick(v.lines.appearance);
        return line;
    }
    function f0(k) { return P(function () { return flags()[k]; }, undefined); }

    // ---------------------------------------------------------------------------
    // Personality voice (PLACEHOLDER layer, opt-in, removable)
    // ---------------------------------------------------------------------------
    function voiceOf(id) { return id && PRESETS[id] && PRESETS[id].voice || null; }
    function pick(list) { return list && list.length ? list[Math.floor(Math.random() * list.length)] : ""; }
    function aside(text) {
        return text ? '\n\n<span style="font-style:italic;color:#7fb2e5">' + text + "</span>" : "";
    }
    // For later hooks (combat, rooms, NPCs): returns the aside HTML or "".
    function voiceLine(trigger) {
        if (!active()) return "";
        var v = voiceOf(f0("TN_PRESET_VOICE"));
        return v ? aside(pick(v.lines[trigger])) : "";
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
        window.output(aside(pick(v.lines.offer)));
        window.output("\n\nPLACEHOLDER: The thought feels like someone else's. You could let it stay, as " + v.name + " in the back of your head, or let it fade.");
        window.clearMenu();
        window.addButton(0, "Let It Stay", function () {
            window.clearOutput();
            flags().TN_PRESET_VOICE = id;
            window.output("PLACEHOLDER: You let the thought settle in." + aside(pick(v.lines.accept)) +
                "\n\n(You can send the voice away any time: mod menu > Character Presets.)");
            window.clearMenu(); window.addButton(0, "Next", backToInventory);
        }, "Let It Stay", "Keep the character's voice in your head. Removable from the mod menu.");
        window.addButton(1, "Let It Fade", function () {
            window.clearOutput();
            window.output("PLACEHOLDER: You shake the thought off." + aside(pick(v.lines.decline)));
            window.clearMenu(); window.addButton(0, "Next", backToInventory);
        }, "Let It Fade", "No voice. It won't be offered again for this preset.");
    }
    function removeVoice() {
        var f = flags(), v = voiceOf(f.TN_PRESET_VOICE);
        if (!v) return false;
        delete f.TN_PRESET_VOICE;
        lastVoiceBye = pick(v.lines.removed);
        return true;
    }
    var lastVoiceBye = "";

    // Returns false if the vial was not used, "menu" if it set its own buttons, true otherwise.
    function drink(id) {
        var preset = PRESETS[id], pc = pcx(), f = flags();
        window.clearOutput();
        try { window.author("TN"); } catch (e) {}
        if (!active()) {
            window.output("PLACEHOLDER: The vial's contents look flat, so you put it back. (Turn Character Presets on in the mod menu.)");
            return false;
        }
        snapshot(pc);
        f.TN_PRESET = id;
        f.TN_PRESET_DOSES = (Number(f.TN_PRESET_DOSES) || 0) + 1;
        window.output("PLACEHOLDER: You knock back the " + preset.name + " vial. It tastes of ozone and citrus.");
        var r = step(pc, preset, PER_DOSE);
        r.messages.forEach(function (m) { window.output("\n\n" + m); });
        if (r.complete && r.messages.length) window.output("\n\n" + preset.done);
        else if (r.complete) window.output("\n\nPLACEHOLDER: The serum fizzles out. There's nothing left for it to change.");
        else if (!r.messages.length) window.output("\n\nPLACEHOLDER: Nothing happens. Something about your body is resisting the change.");
        if (f.TN_PRESET_VOICE) window.output(voiceLine("dose"));
        dbg(id + " dose " + f.TN_PRESET_DOSES + ": " + r.messages.length + " changes, blocked [" + r.blocked.join(", ") + "], complete " + r.complete);
        P(function () { window.processTime(2); });
        if (r.complete && preset.voice && !f.TN_PRESET_VOICE && !offered(id)) { offerVoice(id); return "menu"; }
        return true;
    }

    // ---------------------------------------------------------------------------
    // Items: one class per preset, registered with the game's class registry so saves load them.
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
    function className(id) { return "TnPreset_" + id; }

    var items = {};
    function defineItem(id, parts) {
        var preset = PRESETS[id], Base = parts.Base, reg = parts.reg, names = parts.names, text = parts.text;
        var cls = className(id), g = window.GLOBAL;
        var existing = P(function () { return reg.RegisteredClasses[cls]; }, null);
        if (typeof existing === "function") { items[id] = existing; return; }
        var it = preset.item;
        class TnPresetVial extends Base {
            constructor() {
                super();
                this.stackSize = 10;
                this.type = g.PILL;
                this.shortName = it.shortName;
                this.longName = it.longName;
                if (names) P(function () { names.addFullName(it.shortName, text ? text.toTitleCase(it.longName) : it.longName); });
                this.description = it.description;
                this.tooltip = it.tooltip;
                if (names) P(function () { names.addTooltip(it.shortName, it.tooltip); });
                this.basePrice = it.price;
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
                    window.output("They don't seem interested in the vial.");
                    return false;
                }
                var used = drink(id);
                if (used) P(function () { target.inventory.removeItemByClass(TnPresetVial, 1); });
                return used === "menu"; // false: the game adds a Next button
            }
        }
        Object.defineProperty(TnPresetVial, "name", { value: cls });
        new TnPresetVial(); // make one to be sure the class works before the game sees it
        if (reg && typeof reg.registerClass === "function") reg.registerClass(cls, TnPresetVial);
        else if (reg && reg.RegisteredClasses) reg.RegisteredClasses[cls] = TnPresetVial;
        items[id] = TnPresetVial;
    }

    var lastError = null;
    function ensureItems() {
        if (!window.GLOBAL) return false;
        var ids = Object.keys(PRESETS);
        if (ids.every(function (id) { return items[id]; })) return true;
        try {
            var parts = itemParts();
            if (!parts.Base) throw new Error("the game's item class wasn't found");
            ids.forEach(function (id) { if (!items[id]) defineItem(id, parts); });
        } catch (err) {
            if (!lastError || String(lastError) !== String(err)) {
                lastError = err;
                try { console.warn("[TN] Character Presets items couldn't register", err); } catch (e) {}
                dbg("items couldn't register: " + String(err && err.message || err));
            }
        }
        return ids.every(function (id) { return items[id]; });
    }
    // Register at start-up so saves that hold a vial load it. Tries for about a minute.
    (function registerItems(tries) {
        if (ensureItems()) { dbg("items ready"); return; }
        if (tries < 120) setTimeout(function () { registerItems(tries + 1); }, 500);
    })(0);

    function give(id) {
        var pc = pcx();
        if (!pc || !pc.inventory || !ensureItems() || !items[id]) return "The game isn't ready yet: load a save first.";
        var it = new items[id]();
        if (!pc.inventory.hasSpaceForItem(it)) return "Your inventory is full.";
        pc.inventory.insertItem(it);
        return "Added one " + PRESETS[id].name + " vial to your inventory.";
    }

    // ---------------------------------------------------------------------------
    // Mod menu
    // ---------------------------------------------------------------------------
    var lastNote = "";
    function statusHtml() {
        var f = flags();
        if (!f || !pcx()) return "Load a save to use the presets.";
        var cur = f.TN_PRESET && PRESETS[f.TN_PRESET];
        var s = cur ? "Current preset: " + cur.name + " (" + (Number(f.TN_PRESET_DOSES) || 0) + " doses)." : "No preset in use.";
        s += hasSnapshot() ? " Your original body is saved." : "";
        var v = voiceOf(f.TN_PRESET_VOICE);
        s += v ? "\nVoice: " + PRESETS[f.TN_PRESET_VOICE].name + " (" + v.name + ") is with you." : "";
        return s;
    }
    function register() {
        if (window.tnModMenuActive !== true || typeof window.registerModMenu !== "function") return false;
        window.registerModMenu({
            id: MOD_ID,
            name: NAME,
            author: "TN",
            description: "Look-alike transformatives: each vial reshapes your body a few parts at a time toward a character's look (first: Fox McCloud). You stay Steele. Revert Body restores the body you had before the first vial.",
            supportsToggle: true,
            onEnabledChange: function () { return true; },
            getHtml: function () {
                var html = statusHtml() + (lastNote ? "\n\n" + lastNote : "") + "\n\n";
                Object.keys(PRESETS).forEach(function (id) {
                    html += '<button type="button" data-mod-act="give:' + id + '">Get ' + PRESETS[id].name + " vial</button>";
                });
                if (hasSnapshot()) html += '<button type="button" data-mod-act="revert">Revert Body</button>';
                if (voiceOf(P(function () { return flags().TN_PRESET_VOICE; }, null))) html += '<button type="button" data-mod-act="voice-off">Send the Voice Away</button>';
                var cur = P(function () { return flags().TN_PRESET; }, null);
                if (cur && voiceOf(cur) && offered(cur) && !P(function () { return flags().TN_PRESET_VOICE; }, null))
                    html += '<button type="button" data-mod-act="voice-on">Invite ' + PRESETS[cur].name + "'s Voice</button>";
                return html;
            },
            onAct: function (act) {
                act = String(act || "");
                if (act.indexOf("give:") === 0) lastNote = give(act.slice(5));
                else if (act === "voice-off") lastNote = removeVoice() ? "The voice is gone. Its last words: " + lastVoiceBye : "No voice to send away.";
                else if (act === "voice-on") { var c = flags().TN_PRESET; if (voiceOf(c)) { flags().TN_PRESET_VOICE = c; lastNote = "The voice is back."; } }
                else if (act === "revert") lastNote = revert() ? "Your body is back to how it was before the first vial." : "No saved body to restore.";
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

    window.tnPresetMarkings = function (creature) { return P(function () { return markingsLine(creature); }, ""); };
    window.tnPresetVoice = function (trigger) { return P(function () { return voiceLine(trigger); }, ""); };

    window.tnPresets = {
        presets: PRESETS,
        // for testing from the console
        _give: give,
        _drink: drink,
        _step: function (id) { return step(pcx(), PRESETS[id], PER_DOSE); },
        _revert: revert,
        _removeVoice: removeVoice,
        _items: function () { ensureItems(); return items; }
    };
    dbg("loaded");
})();
