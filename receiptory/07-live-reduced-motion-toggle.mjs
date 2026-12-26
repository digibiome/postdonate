// Issue 07 — Turning on prefers-reduced-motion while the page is open (and
// scrolled) leaves a broken layout: the matchMedia revert doesn't undo
// everything, and the page jumps to the top.
//
//   node 07-live-reduced-motion-toggle.mjs [--record]
import { open, record, check, done, sleep, MEDIA_ROOT } from "./lib/cdp.mjs";
import { join } from "node:path";

const DIR = join(MEDIA_ROOT, "07-live-reduced-motion-toggle");
const W = 1024, H = 768;
const state = `(() => {
  const q = s => document.querySelector(s);
  const imagine = [...document.querySelectorAll('#receiptory-1 p')].find(p => p.textContent.includes('Imagine'));
  return { scrollY: Math.round(scrollY), place: (() => { const ss = [...document.querySelectorAll('#receiptory > div')]; let scene = 0, fraction = 0; ss.forEach((el, i) => { const r = el.getBoundingClientRect(); if (r.top <= 0.5) { scene = i; fraction = Math.round((-r.top / r.height) * 100) / 100; } }); return { scene, fraction }; })(), triggers: __ST.getAll().length, pinSpacers: document.querySelectorAll('.pin-spacer').length,
    receiptStyle: q('#receipt').getAttribute('style'), qrStyle: q('#receipt-qr').getAttribute('style'), qrH: q('#receipt-qr').offsetHeight,
    sectionStyle: q('#receiptory').getAttribute('style'), imagineStyle: imagine.getAttribute('style'),
    donationBlue: q("dd[data-receipt-row='donation']").classList.contains('text-verify-blue'),
    splitWordDivs: document.querySelectorAll('#receiptory p > div').length };
})()`;

// Expected: a fresh load with reduced motion already on.
let page = await open({ width: W, height: H });
await page.reducedMotion(true);
await page.load();
const fresh = await page.eval(state);
await page.jump(0); await sleep(300);
await page.shot(join(DIR, "expected-fresh-reduced-motion-load-top.png"));
await page.close();

page = await open({ width: W, height: H });
await page.load();
await page.slow(1700, 24); await sleep(700);
const before = await page.eval(state);
await page.shot(join(DIR, "before-toggle-motion-scrollY-1700.png"));
await page.reducedMotion(true); await sleep(800);
const after = await page.eval(state);
await page.shot(join(DIR, "after-toggle-reduced-motion.png"));
console.log("fresh reduced-motion load:", JSON.stringify(fresh));
console.log("before toggle (motion):  ", JSON.stringify(before));
console.log("after toggle (reduced):  ", JSON.stringify(after));
// The layouts differ in height, so the reader's place is a scene and a
// fraction through it, not a scrollY.
check("reading place is kept when reduced motion turns on", after.place.scene === before.place.scene && Math.abs(after.place.fraction - before.place.fraction) <= 0.05, `scene ${before.place.scene} @${before.place.fraction} (scrollY ${before.scrollY}) → scene ${after.place.scene} @${after.place.fraction} (scrollY ${after.scrollY})`);
check("#receipt has no leftover inline transform", !after.receiptStyle || !/translate/.test(after.receiptStyle), `style="${after.receiptStyle}" (fresh load: "${fresh.receiptStyle}")`);
check("QR footer is open (not height 0)", after.qrH > 0, `style="${after.qrStyle}", offsetHeight ${after.qrH} (fresh load: ${fresh.qrH})`);
check("#receiptory has no leftover JS custom properties", !after.sectionStyle, `style="${after.sectionStyle}" (fresh load: "${fresh.sectionStyle}")`);
check('"Imagine this:" has no leftover inline transform', !after.imagineStyle, `style="${after.imagineStyle}" (fresh load: "${fresh.imagineStyle}")`);
check("donation row is not left blue", !after.donationBlue, `text-verify-blue present: ${after.donationBlue} (fresh load: ${fresh.donationBlue})`);
await page.reducedMotion(false); await sleep(1000);
await page.install();
const back = await page.eval(state);
check("turning motion back on does not duplicate ScrollTriggers", back.triggers === before.triggers, `${before.triggers} → ${back.triggers}`);

await page.close();
page = await open({ width: W, height: H });
await page.load();
await page.slow(1700, 24); await sleep(700);
await record(page, DIR, "bug-toggle-reduced-motion-mid-page", async (rec) => {
  rec.caption("Motion on, scrolled to the trackable scene (scrollY 1700)");
  await sleep(1200);
  rec.caption("Turn on 'Reduce motion' in the OS / DevTools…");
  await page.reducedMotion(true);
  await sleep(600);
  rec.caption("…page jumps to the top; receipt shifted up, no QR, donation still blue");
  await sleep(1800);
}, { watch: "'#receipt style: ' + (document.querySelector('#receipt').getAttribute('style') || '(none)')" });

done(page);
await page.close();
