# receiptory stress tests

Evidence and repro scripts for the receiptory scrollytelling bugs found on
2026-11-14 against `main` @ `66f0985` (Lenis wheel smoothing included). Each
script reproduces one GitHub issue, prints `PASS`/`FAIL` per expectation and
exits non-zero while the bug is present, so the same script is the acceptance
test for the fix.

This branch (`claude/receiptory-stress-media`) is an **orphan branch**: it holds
only these scripts and the screenshots/recordings the issues embed. It is not
meant to be merged. Don't delete it while the issues reference its media.

| Script | Issue | What it covers |
| --- | --- | --- |
| `01-refresh-below-pin.mjs` | [#22](https://github.com/digibiome/donaid/issues/22) | Resize/refresh below the receipt pin makes the receipt/QR vanish |
| `02-short-viewport-pin-overlap.mjs` | [#23](https://github.com/digibiome/donaid/issues/23) | Viewports < ~460px tall: receipt pins overlap, QR stage breaks |
| `03-wordfade-played-vs-scrubbed.mjs` | [#24](https://github.com/digibiome/donaid/issues/24) | Fast scrolls leave copy stuck visible / half a sentence showing |
| `04-reload-scroll-anchor.mjs` | [#25](https://github.com/digibiome/donaid/issues/25) | Reload below receiptory restores the wrong scroll position |
| `05-reduced-motion-imagine-overlap.mjs` | [#26](https://github.com/digibiome/donaid/issues/26) | Reduced motion: "Imagine this:" printed over the receipt |
| `06-short-viewport-not-lost-overlap.mjs` | [#27](https://github.com/digibiome/donaid/issues/27) | Viewports < ~700px: "not lost" copy fades in under the receipt |
| `07-live-reduced-motion-toggle.mjs` | [#28](https://github.com/digibiome/donaid/issues/28) | Turning on reduced motion mid-page breaks the layout |
| `08-trackable-zero-hold.mjs` | [#29](https://github.com/digibiome/donaid/issues/29) | (design) trackable copy gets no full-opacity hold |

## Run

Requirements: Node 22+, Google Chrome, the dev server running, and ffmpeg
(with libass) only if you pass `--record`.

```bash
# in the donaid checkout (main), start the dev server
pnpm exec astro dev --background --host 0.0.0.0

# get this branch next to it without touching your checkout
git fetch origin claude/receiptory-stress-media
git worktree add ../donaid-stress claude/receiptory-stress-media
cd ../donaid-stress/receiptory

node 01-refresh-below-pin.mjs            # checks only
node 01-refresh-below-pin.mjs --record   # also rewrites media/01-*/ (PNG, MP4, GIF)
```

Environment overrides: `CHROME=/path/to/chrome`, `BASE=http://host:port/`.

## How it works

`lib/cdp.mjs` launches headless Chrome with a throwaway profile and drives it
over the DevTools protocol (no npm dependencies):

- `page.load()` navigates, waits for `load` + 1.2s (the section re-measures and
  calls `ScrollTrigger.refresh()` on `document.fonts.ready`), then installs
  read-only probes.
- The probes import the page's **own** GSAP modules (same Vite dep URLs ⇒ same
  module instances) to read `ScrollTrigger.getById(id).start/end` and
  `gsap.getProperty('#receipt', 'y')`. Nothing on the page is modified.
- `__probe()` returns scrollY, `#receipt` y and rect, `#receipt-pin` rect, the
  QR `<svg>` rect, receipt chrome opacity, and the effective opacity of every
  SplitText word of each copy line (`lead`, `imagine`, `roundup`,
  `whatsAfter`, `trackable`, `notLost`, `scan`, `arrive`).
- `page.jump(y)` = instant `scrollTo` (what End/Home/anchor jumps and scroll
  restoration do). `page.slow(y, step)` = small steps, 2 frames each.
  `page.key('PageDown')` / `page.wheel(500)` = real input (wheel goes through
  Lenis).
- `record()` uses `Page.startScreencast`, then ffmpeg adds a caption bar under
  the page (step caption + live scrollY + watched values) and writes MP4 + GIF.

Scroll positions in the issues are for a 1024×768 viewport unless stated; the
scripts read trigger positions at runtime, so they work at any size.
