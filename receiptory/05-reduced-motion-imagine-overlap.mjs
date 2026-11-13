// Issue 05 — With prefers-reduced-motion: reduce, "Imagine this:" is painted on
// top of the receipt in #receiptory-1 (it's absolute at top-1/2; the static
// receipt, QR open, sits at the bottom of the same min-h-svh column).
//
//   node 05-reduced-motion-imagine-overlap.mjs [--record]
import { open, record, check, done, sleep, MEDIA_ROOT } from "./lib/cdp.mjs";
import { join } from "node:path";

const DIR = join(MEDIA_ROOT, "05-reduced-motion-imagine-overlap");
for (const [w, h, mobile] of [[1024, 768, false], [375, 667, true], [390, 844, true], [1440, 900, false], [1920, 1080, false]]) {
  const page = await open({ width: w, height: h, mobile });
  await page.reducedMotion(true);
  await page.load();
  const r = await page.eval(`(() => {
    const rr = el => { const b = el.getBoundingClientRect(); return { t: Math.round(b.top + scrollY), b: Math.round(b.bottom + scrollY), l: Math.round(b.left), r: Math.round(b.right) }; };
    const imagine = [...document.querySelectorAll('#receiptory-1 p')].find(p => p.textContent.includes('Imagine'));
    const receipt = document.querySelector('#receipt');
    return { imagine: rr(imagine), receipt: rr(receipt), qrH: document.querySelector('#receipt-qr').offsetHeight, r1: rr(document.querySelector('#receiptory-1')) };
  })()`);
  // Text box of "Imagine this:" (minus py-4) vs receipt box.
  const overlap = Math.min(r.imagine.b - 16, r.receipt.b) - Math.max(r.imagine.t + 16, r.receipt.t);
  check(`${w}x${h}: "Imagine this:" does not overlap the receipt`, overlap <= 0, `"Imagine this:" text ${r.imagine.t + 16}–${r.imagine.b - 16}px, receipt ${r.receipt.t}–${r.receipt.b}px (QR open, ${r.qrH}px); #receiptory-1 ${r.r1.t}–${r.r1.b}px`);
  if (w === 1024 || w === 375) await page.shot(join(DIR, `actual-reduced-motion-${w}x${h}.png`));
  if (w === 375) {
    await record(page, DIR, "bug-reduced-motion-375x667", async (rec) => {
      rec.caption("prefers-reduced-motion: reduce, 375x667, top of page");
      await sleep(1200);
      rec.caption("'Imagine this:' sits on top of the receipt");
      await page.slow(260, 3); await sleep(800);
    });
  }
  if (page.errors.length) console.log("page errors:", page.errors);
  await page.close();
}

done();
