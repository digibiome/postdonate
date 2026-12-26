// Issue 02 — On viewports shorter than ~460px (every phone in landscape),
// #receiptory-2 grows taller than the viewport, so `receipt-pin` (ends at
// #receiptory-2 "bottom bottom") overlaps `receipt-pin-2` (starts at
// #receiptory-2 "top top"). Two pins on #receipt-pin overlap and pin-2 never
// holds: the receipt scrolls away and the QR is off-screen during "Scan the QR code".
//
//   node 02-short-viewport-pin-overlap.mjs [--record]
import { open, record, check, done, sleep, MEDIA_ROOT } from "./lib/cdp.mjs";
import { join } from "node:path";

const DIR = join(MEDIA_ROOT, "02-short-viewport-pin-overlap");

async function measure(page) {
  // Landscape (sidelong) has a single receipt pin, so the pin-2 range is
  // receipt-pin's own range after the receipt has centred.
  const pin1 = await page.st("receipt-pin");
  const center = await page.st("receipt-center");
  const single = !(await page.st("receipt-pin-2"));
  const pin2 = single ? [center[1], pin1[1]] : await page.st("receipt-pin-2");
  const qrSvg = await page.st("receipt-qr-svg");
  const r2h = await page.eval("document.querySelector('#receiptory-2').offsetHeight");
  // While pin-2 is active #receipt-pin should not move at all.
  const trace = await page.eval(`(async () => {
    const out = [];
    for (let y = ${pin2[0]}; y <= ${pin2[1]}; y += 10) { scrollTo(0, y); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const p = __probe(); out.push([y, p.pin.t, Math.round((p.svg.t + p.svg.b) / 2 - p.vh / 2)]); }
    return out;
  })()`);
  const tops = trace.map((r) => r[1]);
  const hold = trace.filter(([y]) => y >= qrSvg[1]).map((r) => r[2]);
  return { single, pin1, pin2, r2h, drift: Math.max(...tops) - Math.min(...tops), holdOffset: [Math.min(...hold), Math.max(...hold)] };
}

const sizes = [
  [844, 390, true, "iPhone 12–15 landscape"],
  [667, 375, true, "iPhone SE landscape"],
  [750, 340, true, "iPhone 12–15 landscape, Safari toolbars"],
  [400, 440, false, "short portrait window"],
  [390, 844, true, "portrait control"],
  [1280, 450, false, "short desktop window"],
  [1280, 470, false, "desktop, just tall enough"],
  [1280, 720, false, "control"],
];
for (const [w, h, mobile, label] of sizes) {
  const page = await open({ width: w, height: h, mobile });
  await page.load();
  const m = await measure(page);
  const overlap = !m.single && m.pin1[1] > m.pin2[0];
  console.log(`${w}x${h} (${label}): #receiptory-2 height ${m.r2h}px; receipt-pin ${m.pin1.join("–")}, receipt-pin-2 ${m.pin2.join("–")}; pin drift during pin-2 ${m.drift}px; QR centre offset during hold ${m.holdOffset.join("..")}px`);
  check(`${w}x${h}: receipt pins don't overlap`, !overlap, `receipt-pin ends ${m.pin1[1]}, receipt-pin-2 starts ${m.pin2[0]}`);
  check(`${w}x${h}: #receipt-pin holds still during receipt-pin-2`, m.drift <= 2, `drift ${m.drift}px`);
  check(`${w}x${h}: QR svg centred during the QR hold`, Math.max(...m.holdOffset.map(Math.abs)) <= 4, `offset ${m.holdOffset.join("..")}px`);

  if (w === 844) {
    const qrSvg = await page.st("receipt-qr-svg");
    const scanIn = await page.st("receiptory-5-scan-in");
    await page.jump(0); await sleep(500);
    await page.slow(qrSvg[1], 16); await sleep(700);
    await page.shot(join(DIR, "actual-844x390-not-lost-under-receipt.png"));
    await page.slow(scanIn[1] + 40, 16); await sleep(700);
    await page.shot(join(DIR, "actual-844x390-scan-the-qr-code-no-qr.png"));
    await page.jump(0); await sleep(500);
    await record(page, DIR, "bug-844x390-scroll-through", async (rec) => {
      rec.caption("844x390: receipt-pin and receipt-pin-2 overlap");
      await page.slow(m.pin2[0] + 80, 12);
      rec.caption("receipt-pin-2 should hold #receipt-pin still… it scrolls away");
      await page.slow(qrSvg[1], 10);
      await sleep(500);
      rec.caption("'Scan the QR code' hold: the QR is off-screen above");
      await page.slow(m.pin2[1] - 20, 10);
      await sleep(900);
    }, { watch: `'#receipt-pin top ' + __probe().pin.t + '  ·  QR centre vs mid ' + Math.round((__probe().svg.t + __probe().svg.b) / 2 - innerHeight / 2) + 'px'` });
  }
  if (w === 1280 && h === 720) {
    const scanIn = await page.st("receiptory-5-scan-in");
    await page.jump(0); await sleep(500);
    await page.slow(scanIn[1] + 40, 24); await sleep(700);
    await page.shot(join(DIR, "expected-1280x720-scan-the-qr-code.png"));
  }
  if (page.errors.length) console.log("page errors:", page.errors);
  await page.close();
}

done();
