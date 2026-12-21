// Offline harness for the TN mod libraries and Character Presets (Modv3.3).
// usage: node tests/test_mod_libraries.js
// Loads TN_Events / TN_MenuKit / TN_Items / TN_BodyTF / TN_Mind / TN_CharacterPresets in
// enabled.txt order into a stubbed game (window, GLOBAL, flags, pc, Serialization) and checks the
// libraries, the presets, and behaviour parity with the pre-split Presets (git HEAD version, or
// the file given by PRESETS_OLD=<path>).
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const cp = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const MODS = path.join(ROOT, "mods", "TITS-Mods");
let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; if (process.env.VERBOSE) console.log("ok   " + msg.split("\n")[0]); } else { fail++; console.log("FAIL " + msg); } }
function eq(a, b, msg) { const A = JSON.stringify(a), B = JSON.stringify(b); ok(A === B, msg + (A === B ? "" : "\n   got:  " + A.slice(0, 400) + "\n   want: " + B.slice(0, 400))); }

const LIB_FILES = ["TN_Events_v3.3.js", "TN_MenuKit_v3.3.js", "TN_Items_v3.3.js", "TN_BodyTF_v3.3.js", "TN_Mind_v3.3.js", "TN_CharacterPresets_v3.3.js"];
function loadOrder() {
    const lines = fs.readFileSync(path.join(MODS, "enabled.txt"), "utf8").split(/\r?\n/).map(s => s.trim().split(/\s+/)[0]);
    const order = lines.filter(n => LIB_FILES.includes(n));
    eq(order, LIB_FILES, "enabled.txt lists the libraries before Character Presets");
    ok(lines.indexOf("TN_Events_v3.3.mod") >= 0 && lines.indexOf("TN_Events_v3.3.mod") < lines.indexOf("TN_Events_v3.3.js"), "enabled.txt: TN_Events .mod before .js");
    ok(lines.indexOf("TN_CharacterPresets_v3.3.mod") < 0, "enabled.txt no longer lists TN_CharacterPresets_v3.3.mod");
    return order;
}

// ---------------------------------------------------------------------------
// Stub game
// ---------------------------------------------------------------------------
function seeded(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

function makePc() {
    return {
        short: "Test", level: 10, personality: 50, reflexesRaw: 5, aimRaw: 5, physiqueRaw: 5, willpowerRaw: 5, intelligenceRaw: 5,
        earType: "TYPE_HUMAN", earFlags: [], tailType: 0, tailCount: 0, tailFlags: [], skinType: "SKIN_TYPE_SKIN", skinFlags: [],
        skinTone: "pale", scaleColor: "", furColor: "brown", faceType: "TYPE_HUMAN", faceFlags: [], eyeType: "TYPE_HUMAN", eyeColor: "blue",
        armType: "TYPE_HUMAN", armFlags: [], legType: "TYPE_HUMAN", legCount: 2, legFlags: ["FLAG_PLANTIGRADE"], genitalSpot: 0,
        hairColor: "black", hairLength: 4, beardLength: 0, beardStyle: 0, tongueType: "TYPE_HUMAN", wingType: 0, wingCount: 0,
        horns: 0, hornType: 0, hornLength: 0, antennaeType: 0, tallness: 60, tone: 30, thickness: 70,
        cocks: [{ cType: "TYPE_HUMAN", flags: [], knotMultiplier: 1, cockColor: "pink" }],
        vaginas: [{ type: "TYPE_HUMAN", flags: [], vaginaColor: "pink", clits: 1, wetnessRaw: 1, minLooseness: 1 }],
        perks: [],
        hasFaceFlag(f) { return this.faceFlags.indexOf(f) >= 0; },
        addFaceFlag(f) { this.faceFlags.push(f); },
        hasMuzzle() { return this.faceFlags.indexOf("FLAG_MUZZLED") >= 0; },
        hasParasiteTail() { return false; },
        modTone(d) { this.tone = Math.max(0, Math.min(100, this.tone + d)); },
        modThickness(d) { this.thickness = Math.max(0, Math.min(100, this.thickness + d)); },
        cockDescript(i) { return "cock"; },
        hasSheath() { return false; },
        shiftCock(i, t) { this.cocks[i].cType = t; },
        vaginaDescript() { return "pussy"; },
        shiftVagina(i, t) { this.vaginas[i].type = t; },
        willpower() { return 30; }, willpowerMax() { return 100; },
        createPerk(n) { this.perks.push(n); }, removePerk(n) { this.perks = this.perks.filter(x => x !== n); },
        getClassName() { return "PlayerCharacter"; },
        inventory: { armor: null, accessory: null, storage: [], hasSpaceForItem() { return true; }, insertItem(it) { this.storage.push(it); }, removeItemByClass() {} }
    };
}
const BODY_KEYS = ["earType", "earFlags", "tailType", "tailCount", "tailFlags", "skinType", "skinFlags", "skinTone", "scaleColor", "furColor",
    "faceType", "faceFlags", "eyeType", "eyeColor", "armType", "armFlags", "legType", "legCount", "legFlags", "genitalSpot", "hairColor",
    "hairLength", "beardLength", "beardStyle", "tongueType", "wingType", "wingCount", "horns", "hornType", "hornLength", "antennaeType",
    "tallness", "tone", "thickness", "cocks", "vaginas"];
function body(pc) { const o = {}; BODY_KEYS.forEach(k => { o[k] = JSON.parse(JSON.stringify(pc[k])); }); return o; }

function makeWorld(opts) {
    opts = opts || {};
    const timers = [];
    const out = [];
    const buttons = [];
    const menus = [];
    const ctx = {
        console: { log() {}, warn() {}, error() {} },
        setTimeout(fn) { timers.push(fn); return timers.length; },
        clearTimeout() {},
        Proxy, JSON, Math: Object.create(Math), Object, Array, String, Number, Error, Date, Function, RegExp, isFinite, Infinity
    };
    ctx.Math.random = seeded(opts.seed || 1);
    ctx.window = ctx;
    ctx.GLOBAL = new Proxy({}, { get: (t, k) => typeof k === "string" ? k : undefined });
    ctx.flags = {};
    ctx.days = 3;
    ctx.pc = makePc();
    class ItemBase {
        constructor() { this._flags = []; this.resistances = new Proxy({}, { get: (t, k) => (t[k] = t[k] || { resistanceValue: 0 }) }); }
        addFlag(f) { this._flags.push(f); }
        hasFlag(f) { return this._flags.indexOf(f) >= 0; }
    }
    class Foxfire extends ItemBase {}
    ctx.Serialization = { RegisteredClasses: { Foxfire }, registerClass(n, C) { this.RegisteredClasses[n] = C; } };
    ctx.output = s => out.push(String(s));
    ctx.clearOutput = () => { out.length = 0; };
    ctx.clearMenu = () => { buttons.length = 0; };
    ctx.addButton = (slot, caption, fn, tt, tip) => buttons.push({ slot, caption, fn, tip });
    ctx.addDisabledButton = (slot, caption) => buttons.push({ slot, caption, disabled: true });
    ctx.author = () => {};
    ctx.mainGameMenu = () => { ctx._main = (ctx._main || 0) + 1; };
    ctx.processTime = () => {};
    ctx.GetGameTimestamp = () => ctx._time || 1000;
    ctx.showShop = o => { ctx._shop = o; };
    ctx.closeShop = () => {};
    ctx.showInventory = () => {};
    ctx.badEnd = () => { ctx._badEnd = true; };
    ctx.jade = { showAll() {} };
    ctx.tnModMenuActive = true;
    ctx.registerModMenu = m => menus.push(m);
    ctx.isTnModEnabled = () => true;
    vm.createContext(ctx);
    return {
        ctx, out, buttons, menus, timers,
        load(file, src) { vm.runInContext(src || fs.readFileSync(path.join(MODS, file), "utf8"), ctx, { filename: file }); },
        flush(max) { let n = 0; while (timers.length && n < (max || 1000)) { timers.shift()(); n++; } return n; }
    };
}

// ---------------------------------------------------------------------------
// 1. Load everything in enabled.txt order
// ---------------------------------------------------------------------------
const order = loadOrder();
const W = makeWorld();
order.forEach(f => W.load(f));
const C = W.ctx;
["tnEvents", "tnMenuKit", "tnItems", "tnBodyTF", "tnMind"].forEach(n => eq(C[n] && C[n].version, "3.3", n + " loaded, version 3.3"));
ok(C.tnPresets && C.tnPresets.ready === true, "Character Presets started (all libraries present)");
eq(C.tnPresets.missing, [], "no missing libraries reported");
ok(W.menus.length === 1 && W.menus[0].id === "TN_CharacterPresets", "Presets registered one mod menu entry; libraries none");
// idempotent load guards
const before = C.tnEvents;
order.forEach(f => W.load(f));
ok(C.tnEvents === before && W.menus.length === 1, "loading every file twice changes nothing");

// ---------------------------------------------------------------------------
// 2. Presets data: 34 presets, every text function runs
// ---------------------------------------------------------------------------
const PRESETS = C.tnPresets.presets;
const ids = Object.keys(PRESETS);
eq(ids.length, 34, "34 presets");
let textRuns = 0, textFails = [];
ids.forEach(id => {
    const p = PRESETS[id], pc = makePc();
    Object.keys(p.text || {}).forEach(k => {
        const t = (p.parts || []).find(x => x.part === k) || {};
        const extra = k === "tail" ? true : k === "legs" ? 2 : k === "build" ? ["you stretch a little taller", "your muscles firm up"] :
            k === "cock" ? { index: 0, before: "cock", sheathed: false } : k === "vagina" ? { index: 0, before: "pussy" } : undefined;
        try {
            const r = p.text[k](pc, t, extra);
            if (typeof r === "string" && r.length > 10) textRuns++; else textFails.push(id + "." + k + " returned " + typeof r);
            if (k === "tail") p.text[k](pc, t, false);
            if (k === "legs") p.text[k](pc, t, 4);
        } catch (e) { textFails.push(id + "." + k + ": " + e.message); }
    });
    try {
        if (p.final && typeof p.final.text === "function") { p.final.text(pc); textRuns++; }
        (p.takeover || []).forEach(fn => { if (typeof fn(pc) === "string") textRuns++; });
    } catch (e) { textFails.push(id + " final/takeover: " + e.message); }
});
eq(textFails, [], "every preset's text functions run (" + textRuns + " calls)");

// ---------------------------------------------------------------------------
// 3. Items: save-safe class names for every preset
// ---------------------------------------------------------------------------
const reg = C.Serialization.RegisteredClasses;
const reg1 = C.tnPresets._items();
let missingCls = [];
ids.forEach(id => {
    const p = PRESETS[id];
    if (typeof reg["TnPreset_" + id] !== "function") missingCls.push("TnPreset_" + id);
    if (p.vr && typeof reg["TnImprint_" + id] !== "function") missingCls.push("TnImprint_" + id);
    (p.outfit || []).forEach(o => { if (typeof reg["TnOutfit_" + id + "_" + o.key] !== "function") missingCls.push("TnOutfit_" + id + "_" + o.key); });
});
eq(missingCls, [], "every TnPreset_/TnImprint_/TnOutfit_ class registered");
const vial = new reg.TnPreset_fox_mccloud();
eq([vial.getClassName(), vial.shortName, vial.basePrice, vial.stackSize, vial.customIcon, vial.hasFlag("NOT_CONSUMED_BY_DEFAULT")],
    ["TnPreset_fox_mccloud", "FoxLook", 4000, 10, "cream", true], "vial class keeps name, text, price, stack, icon, flag");
const jacket = new reg.TnOutfit_fox_mccloud_jacket();
eq([jacket.type, jacket.defense, jacket.evasion, jacket.isUsable], ["ARMOR", 5, 4, false], "outfit class keeps slot and stats");
const scarf = new reg.TnOutfit_fox_mccloud_scarf();
eq(scarf.resistances.freezing.resistanceValue, 10, "outfit resistances applied");
const vr = new reg.TnImprint_fox_mccloud();
eq([vr.stackSize, vr.hasFlag("NOT_CONSUMED_BY_DEFAULT")], [1, true], "VR class reusable, stack 1");
ok(C.tnItems.give(reg.TnPreset_fox_mccloud, "x").indexOf("Added") === 0, "tnItems.give inserts an item");

// Catalog through tnEvents vendorMenu / shopList
W.buttons.length = 0;
C.tnEventsVendorMenu("jade", 3, () => {});
ok(W.buttons.length === 1 && W.buttons[0].slot === 3 && W.buttons[0].caption === "Look-Alikes", "vendorMenu: Look-Alikes button in the reserved slot");
W.buttons[0].fn();
ok(W.buttons.some(b => b.caption === "Star Fox") && W.buttons.some(b => b.caption === "Back" && b.slot === 14), "catalog lists series + Back");
W.buttons.find(b => b.caption === "Star Fox").fn();
ok(W.out.join("").indexOf("Fox McCloud: vial 4000 credits") >= 0, "series page shows price lines");
W.buttons.find(b => b.caption === "Fox McCloud").fn();
ok(C._shop && C._shop.items.length === 4 && C._shop.items[0] === reg.TnPreset_fox_mccloud, "entry opens showShop with vial, VR, 2 outfit pieces");
const buy = [];
C.tnEventsShopList("jade", buy);
eq(buy.length, 0, "catalogued items kept out of Jade's Buy list while the catalog button exists");

// ---------------------------------------------------------------------------
// 4. tnBodyTF: step to completion for 3 presets, revert restores the snapshot
// ---------------------------------------------------------------------------
["fox_mccloud", "guilmon", "rocksteady"].forEach(id => {
    C.flags = {}; C.pc = makePc();
    const start = body(C.pc);
    const p = PRESETS[id];
    C.tnBodyTF.snapshot(C.pc, "presets");
    ok(!!C.flags.TN_PRESET_SNAPSHOT, id + ": snapshot stored in flags.TN_PRESET_SNAPSHOT");
    let r, n = 0;
    do { r = C.tnBodyTF.step(C.pc, p, 3, "presets"); n++; } while (!r.complete && n < 30);
    ok(r.complete && C.tnBodyTF.isComplete(C.pc, p, "presets"), id + ": complete after " + n + " steps");
    ok(JSON.stringify(body(C.pc)) !== JSON.stringify(start), id + ": body changed");
    ok(C.tnBodyTF.revert(C.pc, "presets"), id + ": revert");
    eq(body(C.pc), start, id + ": revert restores the starting body");
    ok(!C.flags.TN_PRESET_SNAPSHOT && !C.flags.TN_PRESET_MARKINGS, id + ": snapshot and markings cleared");
});
// markings line via tnEvents appearance
C.flags = {}; C.pc = makePc();
for (let i = 0; i < 20; i++) C.tnBodyTF.step(C.pc, PRESETS.fox_mccloud, 3, "presets");
const app = C.tnEventsAppearance(C.pc, true);
ok(app.indexOf("Your orange fur gives way to white on your muzzle, your chest and the tip of your tail.") >= 0, "appearance: markings line from flags.TN_PRESET_MARKINGS");
eq(C.tnEventsAppearance({}, false), "", "appearance: nothing for other creatures");

// ---------------------------------------------------------------------------
// 5. tnMind: meter add / tiers / milestone / hint / push back; locks
// ---------------------------------------------------------------------------
C.flags = {};
const m = C.tnMind.meter({ flag: "TN_TEST_M", milestoneFlag: "TN_TEST_MS", tiers: [{ at: 25, name: "a" }, { at: 50, name: "b" }] });
m.add(30);
eq([m.get(), C.flags.TN_TEST_M, m.tier().name, m.hint()], [30, 30, "a", "present"], "meter add, tier, hint");
eq(m.milestone({ 25: "one", 50: "two" }), "one", "milestone 25 fires");
eq(m.milestone({ 25: "one", 50: "two" }), "", "milestone fires once");
m.add(200); eq(m.get(), 100, "meter clamps to max");
eq(m.milestone({ 25: "one", 50: "two" }), "two", "milestone 50 fires");
m.set(-5); eq([m.get(), m.hint()], [0, "quiet"], "meter clamps to min");
const pb = m.pushBack(C.pc, { dayFlag: "TN_TEST_DAY" });
ok(typeof pb.ok === "boolean" && m.pushBack(C.pc, { dayFlag: "TN_TEST_DAY" }).already === true, "push back once per day");
// Presets' lock through tnEvents "button"
C.flags = { TN_PRESET_VOICE: "fox_mccloud", TN_PRESET_MIND: 1, TN_PRESET_DOM: 60 };
C.pc = makePc();
const cruel = function () { addHard(1); };
const nice = function () { addNice(1); };
const mixed = function () { addHard(1); addNice(1); };
const lock = C.tnEventsButton(2, "Kick him", cruel);
ok(lock && lock.title === "Not You" && typeof lock.text === "string", "lock: cruel choice disabled at meter 60");
eq(C.tnEventsButton(2, "Hug", nice), null, "lock: other leaning open");
eq(C.tnEventsButton(2, "Both", mixed), null, "lock: mixed handler open");
eq(C.tnEventsButton(14, "Kick him", cruel), null, "lock: never slot 14");
eq(C.tnEventsButton(2, "Leave", cruel), null, "lock: never exits");
C.flags.TN_PRESET_DOM = 40;
eq(C.tnEventsButton(2, "Kick him", cruel), null, "lock: off below 50");

// ---------------------------------------------------------------------------
// 6. tnEvents: on / emit / queueWake / sleep dedupe
// ---------------------------------------------------------------------------
C.flags = {};
const seen = [];
const fn1 = (a, b) => { seen.push("1:" + a + b); return 1; };
C.tnEvents.on("testEv", fn1, { priority: 60 });
C.tnEvents.on("testEv", (a) => { seen.push("0:" + a); return 0; }, { priority: 5 });
eq(C.tnEvents.emit("testEv", "x", "y"), [0, 1], "emit returns results in priority order");
eq(seen, ["0:x", "1:xy"], "emit passes arguments");
C.tnEvents.off("testEv", fn1);
eq(C.tnEvents.emit("testEv", "z").length, 1, "off removes a listener");
C.tnEvents.on("testEv", () => { throw new Error("boom"); });
eq(C.tnEvents.emit("testEv", "q").length, 2, "a throwing listener doesn't stop the rest");
let wakeFn = 0;
C.tnEvents.queueWake("Night one.");
C.tnEvents.queueWake("Night two.");
C.tnEvents.queueWake(() => { wakeFn++; return true; });
C._main = 0;
ok(C.tnEventsWake() === true && W.out.join("") === "Night one.\n\nNight two." && W.buttons[0].caption === "Next", "wake: queued texts on one screen with Next");
ok(typeof C.flags.TN_EVENTS_WAKE === "undefined", "wake: text queue cleared from flags");
W.buttons[0].fn();
ok(C._main === 1, "Next goes to mainGameMenu");
ok(C.tnEventsWake() === true && wakeFn === 1, "wake: queued function runs next and takes the screen");
eq(C.tnEventsWake(), false, "wake: empty queue leaves mainGameMenu alone");
C.tnEvents.queueWake(() => { wakeFn++; return true; });
C.flags = {}; // another save loaded
eq(C.tnEventsWake(), false, "wake: function queued for another save is dropped");
let sleeps = 0;
C.tnEvents.on("sleep", () => { sleeps++; });
C._time = 5000; C.tnEventsSleep(); C.tnEventsSleep(); C._time = 5300; C.tnEventsSleep();
eq(sleeps, 2, "sleep deduped within 4 game hours (flags.TN_EVENTS_LAST_SLEEP)");
// vendorMenu: first listener wins the slot
let second = null;
C.tnEvents.on("vendorMenu", (v, add) => { second = add("Other", () => {}, "x", "y"); }, { priority: 99 });
W.buttons.length = 0;
C.tnEventsVendorMenu("jade", 3, () => {});
ok(W.buttons.length === 1 && W.buttons[0].caption === "Look-Alikes" && second === false, "vendorMenu: first listener wins the reserved slot");
// button replacement decision
const repl = () => {};
const rfn = (slot, cap) => cap === "Swap" ? { caption: "Swapped", fn: repl } : null;
C.tnEvents.on("button", rfn);
const d = C.tnEventsButton(1, "Swap", () => {});
ok(d && d.fn === repl && d.caption === "Swapped", "button: replacement decision passed through");
C.tnEvents.off("button", rfn);

// Presets night flow through the bus: voice + body follows the mind -> wake text
C.flags = { TN_PRESET_VOICE: "fox_mccloud", TN_PRESET_RATE: 0 };
C.pc = makePc(); C._time = 90000;
C.tnEventsSleep();
ok(C.tnEventsWake() === true && W.out.join("").indexOf("You sleep restlessly") === 0, "Presets: night text (body follows the mind) shown as a wake-up scene");
ok(!!C.flags.TN_PRESET_SNAPSHOT && C.flags.TN_PRESET === "fox_mccloud", "Presets: night change snapshots the body under the old flag names");
// end state at 100 via the wake listener
C.flags = { TN_PRESET_VOICE: "fox_mccloud", TN_PRESET_MIND: 1, TN_PRESET_DOM: 99, TN_PRESET_CAP: "final", TN_PRESET_RATE: 0, TN_PRESET_NIGHT: 0 };
C.pc = makePc();
for (let i = 0; i < 20; i++) C.tnBodyTF.step(C.pc, PRESETS.fox_mccloud, 3, "presets");
C._time = 200000; C.tnEventsSleep();
ok(C.flags.TN_PRESET_END === "fox_mccloud", "Presets: full meter + complete look sets TN_PRESET_END");
C.tnEventsWake(); // night text (if any) or the warning
if (!W.buttons.some(b => b.caption === "Hold On")) C.tnEventsWake();
ok(W.buttons.some(b => b.caption === "Hold On") && W.buttons.some(b => b.caption === "Let Go"), "Presets: warning scene (Hold On / Purge / Let Go)");
const stats0 = [C.pc.reflexesRaw, C.pc.aimRaw, C.pc.personality];
W.buttons.find(b => b.caption === "Let Go").fn();
ok(C.flags.TN_IMPRINT_FINAL === "fox_mccloud" && C.pc.perks.indexOf("Imprinted") >= 0 && C.pc.reflexesRaw === stats0[0] + 2, "Presets: final form applied (flag, perk, stats)");
ok(String(C.tnPresets._undoFinal()).length > 10 && [C.pc.reflexesRaw, C.pc.aimRaw, C.pc.personality].join() === stats0.join() && C.pc.perks.length === 0, "Presets: undo the imprint restores stats/personality exactly");

// Menu page renders through tnMenuKit (checkboxes/selects; buttons only for actions)
const html = W.menus[0].getHtml();
ok(html.indexOf('data-tn-mk="mind"') > 0 && html.indexOf("<select") > 0 && html.indexOf('data-mod-act="give"') > 0 && html.indexOf("\n") < 0, "menu page built with tnMenuKit, no stray newlines");

// ---------------------------------------------------------------------------
// 7. Missing library: Presets reports it and does nothing else
// ---------------------------------------------------------------------------
const W2 = makeWorld();
order.filter(f => f !== "TN_BodyTF_v3.3.js").forEach(f => W2.load(f));
ok(W2.ctx.tnPresets.ready === false && W2.menus.length === 0, "without TN_BodyTF: Presets waits");
W2.flush(400);
eq(W2.ctx.tnPresets.missing, ["TN_BodyTF_v3.3.js"], "without TN_BodyTF: missing list names the file after ~30 s");
ok(W2.menus.length === 1 && W2.menus[0].getHtml().indexOf("TN_BodyTF_v3.3.js") >= 0, "without TN_BodyTF: menu entry names the missing file");
eq(W2.ctx.tnEvents._listeners("sleep").length + W2.ctx.tnEvents._listeners("appearance").length, 0, "without TN_BodyTF: no listeners registered");
ok(!W2.ctx.Serialization.RegisteredClasses.TnPreset_fox_mccloud, "without TN_BodyTF: no items registered");
// libraries load without tnEvents
const W3 = makeWorld();
["TN_MenuKit_v3.3.js", "TN_Items_v3.3.js", "TN_BodyTF_v3.3.js", "TN_Mind_v3.3.js"].forEach(f => W3.load(f));
W3.flush(1000);
ok(W3.ctx.tnBodyTF && W3.ctx.tnMind && W3.ctx.tnItems && W3.ctx.tnMenuKit, "BodyTF/Items/Mind/MenuKit load without tnEvents");

// ---------------------------------------------------------------------------
// 8. Parity with the pre-split Presets: same messages and final body
// ---------------------------------------------------------------------------
let oldSrc = process.env.PRESETS_OLD ? fs.readFileSync(process.env.PRESETS_OLD, "utf8") : null;
if (!oldSrc) {
    // newest commit whose Presets file is still the single-file (pre-split) engine
    try {
        const revs = cp.execSync("git log --format=%H -- mods/TITS-Mods/TN_CharacterPresets_v3.3.js", { cwd: ROOT }).toString().trim().split("\n");
        for (const rev of revs) {
            const s = cp.execSync("git show " + rev + ":mods/TITS-Mods/TN_CharacterPresets_v3.3.js", { cwd: ROOT, maxBuffer: 64 << 20 }).toString();
            if (s.indexOf("tnBodyTF") < 0) { oldSrc = s; break; }
        }
    } catch (e) { oldSrc = null; }
}
if (!oldSrc || oldSrc.indexOf("tnBodyTF") >= 0) { console.log("SKIP parity: no pre-split TN_CharacterPresets_v3.3.js (set PRESETS_OLD)"); }
else {
    ["fox_mccloud", "guilmon", "rocksteady"].forEach(id => {
        const runs = [];
        [oldSrc, null].forEach(src => {
            const w = makeWorld({ seed: 7 });
            if (src) w.load("TN_CharacterPresets_v3.3.js (pre-split)", src); else order.forEach(f => w.load(f));
            const steps = [];
            for (let i = 0; i < 20; i++) {
                const r = w.ctx.tnPresets._step(id);
                steps.push({ messages: r.messages, blocked: r.blocked, complete: r.complete });
                if (r.complete && !r.messages.length) break;
            }
            runs.push({ steps, body: body(w.ctx.pc), markings: w.ctx.flags.TN_PRESET_MARKINGS || null,
                appearance: w.ctx[src ? "tnPresetMarkings" : "tnEventsAppearance"](w.ctx.pc, true) });
        });
        eq(runs[1].steps, runs[0].steps, id + ": same part messages, step by step (" + runs[0].steps.reduce((a, s) => a + s.messages.length, 0) + " changes)");
        eq(runs[1].body, runs[0].body, id + ": same final body");
        eq(runs[1].markings, runs[0].markings, id + ": same markings flag");
        // the pre-split engine said "scales gives way"; the library fixed the verb
        eq(runs[1].appearance, runs[0].appearance.replace("scales gives way", "scales give way"), id + ": same Appearance line (scales verb fixed)");
    });
    // scales and horns really changed
    const w = makeWorld(); order.forEach(f => w.load(f));
    for (let i = 0; i < 20; i++) w.ctx.tnPresets._step("guilmon");
    ok(w.ctx.pc.skinType !== "SKIN_TYPE_SKIN", "guilmon: skin/scales changed (" + w.ctx.pc.skinType + ", " + w.ctx.pc.scaleColor + ")");
    const w2 = makeWorld(); order.forEach(f => w2.load(f));
    for (let i = 0; i < 20; i++) w2.ctx.tnPresets._step("rocksteady");
    ok(w2.ctx.pc.horns > 0, "rocksteady: horn (" + w2.ctx.pc.horns + " x " + w2.ctx.pc.hornLength + "in, " + w2.ctx.pc.hornType + "), skin " + w2.ctx.pc.skinType);
}

console.log((fail ? "FAILED" : "OK") + ": " + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
