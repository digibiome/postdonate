// Issue 08 (design) — "DonAid Verify tags every donation making it trackable"
// gets no full-opacity hold on most laptop and many phone viewports: its played
// fade-out starts at the exact scroll its scrubbed fade-in ends.
//
//   node 08-trackable-zero-hold.mjs [--record]
//
// The 100px threshold below is a proposal, not an agreed spec.
import { open, record, check, done, sleep, words, MEDIA_ROOT } from "./lib/cdp.mjs";
import { join } from "node:path";

const DIR = join(MEDIA_ROOT, "08-trackable-zero-hold");
const MIN_HOLD = 100;
const sizes = [
  [1366, 657, false], [1280, 720, false], [1024, 768, false], [1440, 790, false], [1440, 900, false], [1920, 960, false],
  [360, 740, true], [375, 667, true], [390, 844, true], [430, 932, true],
];
const rows = [];
for (const [w, h, mobile] of sizes) {
  const page = await open({ width: w, height: h, mobile });
  await page.load();
  const tin = await page.st("receiptory-3-copy-in");
  const tout = await page.st("receiptory-3-copy-out");
  const hold = tout[0] - tin[1];
  rows.push([`${w}x${h}`, tin[1], tout[0], hold]);
  check(`${w}x${h}: trackable copy holds at full opacity ≥ ${MIN_HOLD}px of scroll`, hold >= MIN_HOLD, `fade-in ends ${tin[1]}, fade-out starts ${tout[0]} → hold ${hold}px`);
  if (w === 1366) {
    // Stop 2px past the fade-in end (exactly on the boundary pixel neither trigger is "entered").
    const stop = tin[1] + 2;
    await page.slow(stop, 16);
    await page.shot(join(DIR, `1366x657-at-${stop}-just-faded-in.png`));
    await sleep(1200);
    await page.shot(join(DIR, `1366x657-at-${stop}-1.2s-later-no-scroll.png`));
    await page.jump(tin[0] - 100); await sleep(800);
    await record(page, DIR, "1366x657-scroll-in-and-stop", async (rec) => {
      rec.caption("1366x657: scroll into the trackable scene and stop when the copy is fully in");
      await page.slow(tin[1] + 2, 4);
      rec.caption("Stopped scrolling. The copy fades out on its own straight away");
      await sleep(1800);
    }, { watch: `'trackable copy: ' + __probe().copy.trackable.a.map(v => v.toFixed(2)).join(' ')` });
  }
  if (page.errors.length) console.log("page errors:", page.errors);
  await page.close();
}
console.log("\nviewport | fade-in ends | fade-out starts | full-opacity hold");
for (const r of rows) console.log(`${r[0]} | ${r[1]} | ${r[2]} | ${r[3]}px`);

done();
