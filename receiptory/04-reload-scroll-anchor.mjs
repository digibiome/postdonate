// Issue 04 — Reloading anywhere below receiptory's receipt pin restores the
// wrong scroll position in Chrome (lands back around receiptory-2). Chrome's
// scroll-anchoring restoration picks #receipt-pin, which a pinSpacing:false pin
// leaves translated far from where it sits in the DOM.
//
//   node 04-reload-scroll-anchor.mjs [--record]
import { open, record, check, done, sleep, MEDIA_ROOT } from "./lib/cdp.mjs";
import { join } from "node:path";

const DIR = join(MEDIA_ROOT, "04-reload-scroll-anchor");
const W = 1024, H = 768;

async function reloadAt(page, y) {
  await page.load();
  await page.slow(y, 64); await sleep(400);
  const before = await page.eval("Math.round(scrollY)");
  await page.reload();
  return { before, after: await page.eval("Math.round(scrollY)") };
}

const page = await open({ width: W, height: H });
await page.load();
// Landscape (sidelong) has one receipt pin, receipt-pin; portrait hands off to receipt-pin-2.
const [, pin2End] = (await page.st("receipt-pin-2")) ?? (await page.st("receipt-pin"));
console.log(`receipt-pin-2 ends at ${pin2End}`);
for (const y of [1600, 2400, pin2End + 30, 3400, 3800]) {
  const r = await reloadAt(page, y);
  check(`reload at scrollY ${r.before} restores the same position`, Math.abs(r.after - r.before) <= 5, `restored to ${r.after}`);
}

// Screens: before/after reload at 3400.
await page.load();
await page.slow(3400, 64); await sleep(400);
await page.shot(join(DIR, "before-reload-scrollY-3400.png"));
await page.reload();
const landed = await page.eval("Math.round(scrollY)");
await page.shot(join(DIR, `after-reload-landed-at-scrollY-${landed}.png`));

// Cause check: exclude #receipt-pin from scroll anchoring and retry.
const { identifier } = await page.send("Page.addScriptToEvaluateOnNewDocument", {
  source: `document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '#receipt-pin { overflow-anchor: none }'; document.head.append(s); });`,
});
for (const y of [3400, 3800]) {
  const r = await reloadAt(page, y);
  console.log(`with #receipt-pin { overflow-anchor: none }: reload at ${r.before} → ${r.after}`);
}
// …but then the restored page hits issue 01 (refresh below the pin end):
await page.slow(2700, 24); await sleep(700);
const p = await page.probe();
console.log(`  …then scroll up to 2700: receipt y ${p.receiptY}, QR svg top ${p.svg.t} (correct is y -560 / svg top 243 at 1024x768)`);
await page.shot(join(DIR, "with-overflow-anchor-fix-then-scroll-up-2700-qr-missing.png"));
await page.send("Page.removeScriptToEvaluateOnNewDocument", { identifier });

// Recording across a reload.
await page.load();
await record(page, DIR, "bug-reload-below-receiptory", async (rec) => {
  rec.caption("Scroll below receiptory (past receipt-pin-2's end)");
  await page.slow(3400, 48); await sleep(800);
  rec.caption("Reload (Cmd+R)…");
  await sleep(400);
  await page.reload();
  rec.caption("…Chrome restores to the wrong place (back in receiptory-2)");
  await sleep(1500);
}, { watch: "'scrollY after load ' + Math.round(scrollY)" });

done(page);
await page.close();
