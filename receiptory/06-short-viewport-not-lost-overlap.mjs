// Issue 06 — On viewports shorter than ~700–750px, "Now the donation is not
// lost in the void" fades to full opacity partly under the receipt's bottom
// strip (tracking ID + torn edge), which is still visible until receipt-dissolve.
//
//   node 06-short-viewport-not-lost-overlap.mjs [--record]
import { open, record, check, done, sleep, MEDIA_ROOT } from "./lib/cdp.mjs";
import { join } from "node:path";

const DIR = join(MEDIA_ROOT, "06-short-viewport-not-lost-overlap");
const sizes = [
  [1366, 657, false, "common 1366x768 laptop, browser chrome"],
  [1280, 600, false, "short desktop window"],
  [375, 667, true, "iPhone SE / 8"],
  [360, 740, true, "small Android"],
  [320, 568, true, "iPhone 5/SE 1st gen"],
  [1280, 720, false, "control"],
  [390, 844, true, "control"],
];
for (const [w, h, mobile, label] of sizes) {
  const page = await open({ width: w, height: h, mobile });
  await page.load();
  const nlIn = await page.st("receiptory-4-copy-in");
  const dis = await page.st("receipt-dissolve");
  const r = await page.eval(`(async () => {
    // Worst overlap while the copy is fully faded in (≥0.95); fall back to ≥0.5.
    const best = { full: { px: 0 }, half: { px: 0 } };
    for (let y = ${nlIn[0]}; y <= ${dis[0]} + 40; y += 4) {
      scrollTo(0, y); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const p = __probe(); const c = p.copy.notLost;
      if (p.chrome <= 0.5) continue;
      const px = Math.min(c.b - 16, p.receipt.b) - Math.max(c.t + 16, p.receipt.t);
      const rec = { px, y, textTop: c.t + 16, receiptBottom: p.receipt.b, a: c.amax };
      if (c.amax >= 0.95 && px > best.full.px) best.full = rec;
      if (c.amax > 0.5 && px > best.half.px) best.half = rec;
    }
    return best.full.px > 0 ? best.full : best.half;
  })()`);
  check(`${w}x${h} (${label}): "not lost" copy is never under the visible receipt`, r.px <= 0,
    r.px > 0 ? `worst at scrollY ${r.y}: text top ${r.textTop}px, receipt bottom ${r.receiptBottom}px → ${r.px}px of text covered (copy opacity ${r.a})` : "");
  if (r.px > 0 && (w === 1366 || w === 375)) {
    await page.slow(r.y, 16); await sleep(700);
    await page.shot(join(DIR, `actual-${w}x${h}-scrollY-${r.y}.png`));
  }
  if (w === 1280 && h === 720) {
    await page.slow(dis[0] - 10, 16); await sleep(700);
    await page.shot(join(DIR, `expected-1280x720-scrollY-${dis[0] - 10}.png`));
  }
  if (w === 1366) {
    await page.jump(nlIn[0] - 200); await sleep(700);
    await record(page, DIR, "bug-1366x657-scroll-through-scene-4", async (rec) => {
      rec.caption("1366x657: 'Now the donation is not lost in the void' fades in…");
      await page.slow(r.y, 4); await sleep(900);
      rec.caption("…at full opacity, its top half is under the receipt's tracking-ID strip");
      await sleep(900);
      rec.caption("until the receipt dissolves");
      await page.slow(dis[0] + 120, 4); await sleep(800);
    }, { watch: `'not-lost opacity ' + __probe().copy.notLost.amax + '  ·  receipt chrome ' + __probe().chrome` });
  }
  if (page.errors.length) console.log("page errors:", page.errors);
  await page.close();
}

done();
