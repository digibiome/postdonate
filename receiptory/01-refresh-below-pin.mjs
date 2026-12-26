// Issue 01 — A ScrollTrigger refresh (window resize, rotation, ScrollTrigger.refresh())
// while scrolled past the end of `receipt-pin-2` corrupts #receipt's y.
// Scrolling back up then shows "Scan the QR code" with no QR, and no receipt in scenes 3–4.
//
//   node 01-refresh-below-pin.mjs [--record]
import { open, record, check, done, sleep, MEDIA_ROOT } from "./lib/cdp.mjs";
import { join } from "node:path";

const DIR = join(MEDIA_ROOT, "01-refresh-below-pin");
const W = 1024, H = 768;
const page = await open({ width: W, height: H });
await page.load();

// Landscape (sidelong) has one receipt pin, receipt-pin; portrait hands off to receipt-pin-2.
const [, pin2End] = (await page.st("receipt-pin-2")) ?? (await page.st("receipt-pin"));
console.log(`viewport ${W}x${H}; receipt-pin-2 ends at scrollY ${pin2End}`);
const svgOffset = (p) => Math.round((p.svg.t + p.svg.b) / 2 - p.vh / 2);

// Expected: never refreshed below the pin.
await page.slow(2700, 24); await sleep(700);
const ref2700 = await page.probe();
await page.shot(join(DIR, "expected-scrollY-2700.png"));
await page.slow(1700, 24); await sleep(700);
const ref1700 = await page.probe();
await page.shot(join(DIR, "expected-scrollY-1700.png"));
console.log(`expected: @2700 receiptY ${ref2700.receiptY}, QR svg centre offset ${svgOffset(ref2700)}px; @1700 receipt top ${ref1700.receipt.t}`);

// Actual: scroll below the pin, resize the window a little and back, scroll up.
await page.slow(3400, 48); await sleep(500);
const before = await page.probe();
await page.viewport(W + 60, H); await sleep(500);
await page.viewport(W, H); await sleep(700);
const afterResize = await page.probe();
console.log(`@3400 receiptY ${before.receiptY} → after resize ${afterResize.receiptY}`);
await page.slow(2700, 24); await sleep(700);
const act2700 = await page.probe();
await page.shot(join(DIR, "actual-scrollY-2700-after-resize-at-3400.png"));
await page.slow(1700, 24); await sleep(700);
const act1700 = await page.probe();
await page.shot(join(DIR, "actual-scrollY-1700-after-resize-at-3400.png"));

check(
  "QR svg is centred at scrollY 2700 after a resize at 3400",
  Math.abs(svgOffset(act2700)) <= 4,
  `receiptY ${act2700.receiptY} (expected ${ref2700.receiptY}); svg top ${act2700.svg.t} (expected ${ref2700.svg.t}); centre offset ${svgOffset(act2700)}px`,
);
check(
  "receipt is on screen at scrollY 1700 after a resize at 3400",
  act1700.receipt.b > 0 && act1700.receipt.t < act1700.vh,
  `receipt top ${act1700.receipt.t} (expected ${ref1700.receipt.t})`,
);

// Boundary: refresh just before vs just after receipt-pin-2's end (fresh load each).
for (const y of [pin2End - 10, pin2End + 10, pin2End + 600]) {
  await page.load();
  await page.slow(y, 48); await sleep(500);
  const a = (await page.probe()).receiptY;
  await page.eval("__ST.refresh()"); await sleep(300);
  const b = (await page.probe()).receiptY;
  check(`ScrollTrigger.refresh() at scrollY ${y} leaves receipt y unchanged`, Math.abs(a - b) <= 3, `receiptY ${a} → ${b}`);
}

// Recordings.
const watch = `'receipt y ' + __probe().receiptY`;
await page.load();
await record(page, DIR, "control-no-resize", async (rec) => {
  rec.caption("Control: scroll down past receiptory, then back up (no resize)");
  await page.slow(3400, 32);
  await sleep(600);
  rec.caption("Control: scrolling back up: QR and receipt are where they should be");
  await page.slow(1500, 24);
  await sleep(800);
}, { watch });
await page.load();
await record(page, DIR, "bug-resize-below-then-scroll-up", async (rec) => {
  rec.caption("1. Scroll down past receiptory (below receipt-pin-2's end)");
  await page.slow(3400, 32);
  await sleep(500);
  rec.caption("2. Resize the window (+60px, then back) → ScrollTrigger refreshes");
  await page.viewport(W + 60, H); await sleep(500);
  await page.viewport(W, H); await sleep(800);
  rec.caption("3. Scroll back up: no QR at 'Scan the QR code', no receipt in scenes 3–4");
  await page.slow(1500, 24);
  await sleep(800);
}, { watch });

done(page);
await page.close();
