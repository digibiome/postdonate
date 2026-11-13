// Issue 03 — wordFade's "played" fades (scrub: false) and their scrubbed
// sibling fades write the same words' autoAlpha with no coordination. After a
// fast scroll (End/Home/Space, a fling, an anchor jump) or quick back-and-forth
// scrolling, copy is left at the wrong opacity, or half a sentence is visible.
//
//   node 03-wordfade-played-vs-scrubbed.mjs [--record]
import { open, record, check, done, sleep, words, MEDIA_ROOT } from "./lib/cdp.mjs";
import { join } from "node:path";

const DIR = join(MEDIA_ROOT, "03-wordfade-played-vs-scrubbed");
const W = 1024, H = 768;
const page = await open({ width: W, height: H });
await page.load();
const ain = await page.st("receiptory-5-arrive-in");
const aout = await page.st("receiptory-5-arrive-out");
const tin = await page.st("receiptory-3-copy-in");
const tout = await page.st("receiptory-3-copy-out");
console.log(`arrive-in (played) starts ${ain[0]}; arrive-out (scrubbed) ${aout.join("–")}; trackable-in (scrubbed) ${tin.join("–")}; trackable-out (played) starts ${tout[0]}`);
const A = async (k) => (await page.probe()).copy[k];
const near = (a, b) => a.a.every((v, i) => Math.abs(v - b.a[i]) <= 0.11);

// Expected values: slow scroll to the same positions from above.
async function expectedAt(y, from) {
  await page.load();
  await page.slow(from, 48); await sleep(600);
  await page.slow(y, 8); await sleep(900);
  return page.probe();
}

// ── A: "See the money arrive" after a jump into / past its fade-out ──────────
const midOut = Math.round((aout[0] + aout[1]) / 2);
const pastOut = aout[1] + 170;
const expMid = await expectedAt(midOut, ain[0] - 60);
await page.shot(join(DIR, "A-expected-arrive-half-faded.png"));
const expPast = await expectedAt(pastOut, ain[0] - 60);
await page.shot(join(DIR, "A-expected-arrive-gone.png"));

await page.load();
await page.slow(ain[0] - 50, 48); await sleep(800);
await page.jump(midOut);
const t0 = (await A("arrive")).a;
await sleep(900);
const t9 = await A("arrive");
await page.shot(join(DIR, "A-actual-arrive-full-after-jump.png"));
await page.jump(midOut + 2); await sleep(300);
const nudged = await A("arrive");
console.log(`A: jump ${ain[0] - 50} → ${midOut}: right after [${words(t0)}], 0.9s later [${words(t9.a)}], expected [${words(expMid.copy.arrive.a)}], after 2px scroll [${words(nudged.a)}]`);
check(`A1: 'See the money arrive' at ${midOut} after a jump matches a slow scroll`, near(t9, expMid.copy.arrive), `got [${words(t9.a)}] expected [${words(expMid.copy.arrive.a)}]`);

await page.load();
await page.slow(ain[0] - 50, 48); await sleep(800);
await page.jump(pastOut); await sleep(900);
const p1 = await A("arrive");
await page.shot(join(DIR, "A-actual-arrive-visible-past-its-section.png"));
await page.jump(pastOut + 2); await sleep(300);
const p2 = await A("arrive");
console.log(`A: jump ${ain[0] - 50} → ${pastOut}: [${words(p1.a)}] at top ${p1.t}px; after 2px scroll [${words(p2.a)}]; expected [${words(expPast.copy.arrive.a)}]`);
check(`A2: 'See the money arrive' is hidden at ${pastOut} after a jump`, p2.amax <= 0.05, `got [${words(p2.a)}] (line is at top ${p2.t}px, on screen)`);

// ── B: trackable copy after jumping up from below ───────────────────────────
const above = tin[0] - 100;
const expAbove = await expectedAt(above, above - 300);
await page.shot(join(DIR, "B-expected-trackable-hidden.png"));
await page.load();
await page.slow(tout[0] + 600, 48); await sleep(800);
await page.jump(above); await sleep(900);
const b = await page.probe();
await page.shot(join(DIR, "B-actual-trackable-visible-above-its-scene.png"));
console.log(`B: jump ${tout[0] + 600} → ${above}: trackable [${words(b.copy.trackable.a)}] at top ${b.copy.trackable.t}px (expected [${words(expAbove.copy.trackable.a)}]); "What's after that?" amax ${b.copy.whatsAfter.amax}`);
check(`B: trackable copy hidden at ${above} after jumping up`, b.copy.trackable.amax <= 0.05, `got [${words(b.copy.trackable.a)}]`);

// ── C: torn sentence after quick back-and-forth across trackable-out start ──
const expC = await expectedAt(tout[0] + 40, tout[0] - 200);
await page.load();
await page.slow(tout[0] + 100, 24); await sleep(900);
await page.jump(tout[0] - 40); await sleep(60);
await page.jump(tout[0] + 40); await sleep(900);
const c1 = await A("trackable");
await page.jump(tout[0] + 42); await sleep(300);
const c2 = await A("trackable");
await page.shot(join(DIR, "C-actual-torn-trackable-sentence.png"));
console.log(`C: ${tout[0] + 100} → ${tout[0] - 40} (60ms) → ${tout[0] + 40}: [${words(c1.a)}]; after 2px scroll [${words(c2.a)}]; expected [${words(expC.copy.trackable.a)}]`);
check(`C: trackable sentence not torn at ${tout[0] + 40}`, near(c2, expC.copy.trackable), `got [${words(c2.a)}] expected [${words(expC.copy.trackable.a)}]`);

// ── Real input (keyboard / wheel through Lenis) ─────────────────────────────
async function realInput(label, from, act, key, expectHidden, shotName) {
  await page.load();
  await page.slow(from, 48); await sleep(900);
  await act();
  const settled = await page.settleScroll(500);
  await sleep(900);
  const c = (await page.probe()).copy[key];
  if (shotName) await page.shot(join(DIR, shotName));
  const ok = expectHidden ? c.amax <= 0.05 : c.amin >= 0.95 || c.amax <= 0.05;
  check(`${label}: settles at ${settled}, copy ${expectHidden ? "hidden" : "not torn"}`, ok, `${key} [${words(c.a)}] at top ${c.t}px`);
}
await realInput("A-key: PageDown from just above 'See the money arrive'", ain[0] - 50, () => page.key("PageDown"), "arrive", true, "A-actual-after-PageDown.png");
await realInput("A-wheel: one 500px wheel scroll (Lenis) from the same spot", ain[0] - 50, () => page.wheel(500), "arrive", true);
await realInput("B-key: PageUp from below the trackable scene", tout[0] + 400, () => page.key("PageUp"), "trackable", true, "B-actual-after-PageUp.png");
// Home from below, then scroll down: the stuck line rises into view at full
// opacity long before its own scene (where the receipt doesn't cover it).
const early = Math.round(tin[0] - H * 0.6);
await page.load();
await page.slow(tout[0] + 500, 48); await sleep(800);
await page.key("Home"); await page.settleScroll(500); await sleep(900);
await page.slow(early, 8); await sleep(500);
const bh = (await page.probe()).copy.trackable;
await page.shot(join(DIR, `B-actual-after-Home-then-scroll-to-${early}.png`));
check(`B-home: Home from below, scroll down to ${early}: trackable copy hidden`, bh.amax <= 0.05, `trackable [${words(bh.a)}] at top ${bh.t}px (its fade-in only starts at ${tin[0]})`);
await expectedAt(early, 0);
await page.shot(join(DIR, `B-expected-scrollY-${early}.png`));
await realInput("C-key: ArrowUp ×3 then ArrowDown ×3 just after trackable fade-out", tout[0] + 60, async () => {
  for (let i = 0; i < 3; i++) await page.key("ArrowUp");
  await sleep(120);
  for (let i = 0; i < 3; i++) await page.key("ArrowDown");
}, "trackable", false, "C-actual-after-arrow-keys.png");
// The torn half is mostly behind the receipt until receipt-dissolve; after it,
// it floats above the QR. Show that (state carries over from the check above).
await page.slow(2100, 8); await sleep(800);
await page.shot(join(DIR, "C-actual-half-sentence-above-qr-scrollY-2100.png"));
const cLater = (await page.probe()).copy.trackable;
console.log(`C: …continue to 2100: trackable [${words(cLater.a)}] (expected all 0)`);
await expectedAt(2100, tout[0] - 200);
await page.shot(join(DIR, "C-expected-scrollY-2100.png"));
await realInput("C-wheel: wheel −250 then +250 within 120ms", tout[0] + 100, async () => {
  await page.wheel(-250); await sleep(120); await page.wheel(250);
}, "trackable", false);

// ── Recordings (real keyboard input) ─────────────────────────────────────────
const wArrive = `'See the money arrive: ' + __probe().copy.arrive.a.map(v => v.toFixed(2)).join(' ')`;
const wTrack = `'trackable copy: ' + __probe().copy.trackable.a.map(v => v.toFixed(2)).join(' ')`;
await page.load();
await page.slow(ain[0] - 50, 64); await sleep(600);
await record(page, DIR, "A-bug-arrive-PageDown", async (rec) => {
  rec.caption("Just above where 'See the money arrive' fades in. Press PageDown…");
  await sleep(1000);
  await page.key("PageDown"); await page.settleScroll(400);
  rec.caption("…landed past its section: the line should be gone but stays fully visible");
  await sleep(1500);
  rec.caption("Scrolling further down doesn't fix it (it just scrolls away, still opaque)");
  await page.slow(3500, 3); await sleep(800);
}, { watch: wArrive });
await page.load();
await page.slow(tout[0] + 500, 64); await sleep(600);
await record(page, DIR, "B-bug-trackable-Home-then-scroll", async (rec) => {
  rec.caption("Below the trackable scene (copy faded out). Press Home…");
  await sleep(900);
  await page.key("Home"); await page.settleScroll(400);
  rec.caption("Back at the top. Now scroll down normally…");
  await sleep(700);
  await page.slow(early, 10);
  rec.caption("…'tags every donation making it trackable' is already fully visible, too early");
  await page.slow(tin[0] - 20, 3); await sleep(500);
  rec.caption(`At its real fade-in (${tin[0]}) it snaps to 0, then fades in again`);
  await page.slow(tin[1], 3); await sleep(800);
}, { watch: wTrack });
await page.load();
await page.slow(tout[0] + 60, 24); await sleep(900);
await record(page, DIR, "C-bug-torn-sentence-arrow-keys", async (rec) => {
  rec.caption("Trackable copy has faded out. ArrowUp ×3, then ArrowDown ×3 (re-reading)");
  await sleep(1000);
  for (let i = 0; i < 3; i++) await page.key("ArrowUp");
  await sleep(120);
  for (let i = 0; i < 3; i++) await page.key("ArrowDown");
  await page.settleScroll(400);
  rec.caption("Half the sentence stays visible ('donation making it trackable')");
  await sleep(1400);
  rec.caption("Keep scrolling: once the receipt dissolves, the half-sentence floats above the QR");
  await page.slow(2150, 5); await sleep(1500);
}, { watch: wTrack });

done(page);
await page.close();
