// Tiny Chrome DevTools Protocol harness for stress-testing the receiptory
// scrollytelling. No dependencies: Node 22+ (built-in fetch + WebSocket),
// Google Chrome, and ffmpeg (with libass) for recordings.
//
//   CHROME=/path/to/chrome  BASE=http://localhost:4321/  node <script>.mjs [--record]
//
// Scripts import { open, check, done } and drive a real headless Chrome tab.
import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, rmSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { setTimeout as sleep } from "node:timers/promises";

export { sleep };
export const CHROME =
  process.env.CHROME ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
export const BASE = process.env.BASE || "http://localhost:4321/";
export const RECORD = process.argv.includes("--record");
const HERE = dirname(fileURLToPath(import.meta.url));
export const MEDIA_ROOT = join(HERE, "..", "media");

// ── Browser / page ──────────────────────────────────────────────────────────
export async function open({ width = 1024, height = 768, mobile = false } = {}) {
  const port = 9300 + Math.floor(Math.random() * 600);
  const profile = mkdtempSync(join(tmpdir(), "receiptory-chrome-"));
  const proc = spawn(
    CHROME,
    [
      "--headless=new",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--hide-scrollbars",
      "--window-size=1600,1200",
    ],
    { stdio: "ignore" },
  );
  let ok = false;
  for (let i = 0; i < 80 && !ok; i++) {
    try {
      ok = (await fetch(`http://127.0.0.1:${port}/json/version`)).ok;
    } catch {}
    if (!ok) await sleep(100);
  }
  if (!ok) throw new Error("Chrome did not start");
  const target = await (
    await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })
  ).json();
  const page = await connect(target.webSocketDebuggerUrl);
  page.port = port;
  page.close = async () => {
    try { page.ws.close(); } catch {}
    proc.kill();
    await sleep(300);
    try { rmSync(profile, { recursive: true, force: true }); } catch {}
  };
  await page.viewport(width, height, { mobile });
  return page;
}

async function connect(url) {
  const ws = new WebSocket(url);
  await new Promise((res, rej) => ((ws.onopen = res), (ws.onerror = rej)));
  let id = 0;
  const pending = new Map();
  const listeners = new Set();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { res, rej } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result);
    } else if (msg.method) for (const l of listeners) l(msg);
  };
  const send = (method, params = {}) =>
    new Promise((res, rej) => {
      const i = ++id;
      pending.set(i, { res, rej });
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  const page = {
    ws,
    send,
    on: (fn) => (listeners.add(fn), () => listeners.delete(fn)),
    errors: [],
    vp: null,
    async eval(expression) {
      const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails)
        throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    async viewport(width, height, { mobile = false } = {}) {
      page.vp = { width, height, mobile };
      await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
      await send("Emulation.setTouchEmulationEnabled", { enabled: mobile, maxTouchPoints: mobile ? 5 : 1 });
    },
    async reducedMotion(on) {
      await send("Emulation.setEmulatedMedia", {
        features: [{ name: "prefers-reduced-motion", value: on ? "reduce" : "no-preference" }],
      });
    },
    /** Navigate, wait for load + 1.2s (fonts.ready refresh), install probes. */
    async load(url = BASE) {
      const loaded = new Promise((res) => {
        const off = page.on((m) => m.method === "Page.loadEventFired" && (off(), res()));
      });
      await send("Page.navigate", { url });
      await loaded;
      await sleep(1200);
      await page.install();
    },
    async reload() {
      const loaded = new Promise((res) => {
        const off = page.on((m) => m.method === "Page.loadEventFired" && (off(), res()));
      });
      await send("Page.reload");
      await loaded;
      await sleep(1200);
      await page.install();
    },
    install: () => page.eval(PROBES),
    probe: () => page.eval("__probe()"),
    st: (id) => page.eval(`__st(${JSON.stringify(id)})`),
    /** Instant scroll (like End/Home/anchor jump), then wait 2 frames. */
    jump: (y) => page.eval(`__jumpTo(${Math.round(y)})`),
    /** Scroll in small steps, 2 frames per step (≈ a slow, steady scroll). */
    slow: (y, step = 16) => page.eval(`__slowTo(${Math.round(y)}, ${step})`),
    /** Real keyboard input (End, Home, PageDown, PageUp, Space) — browser-native scrolling. */
    async key(name) {
      const codes = { End: 35, Home: 36, PageDown: 34, PageUp: 33, Space: 32, ArrowDown: 40, ArrowUp: 38 };
      const key = name === "Space" ? " " : name;
      const base = { key, code: name, windowsVirtualKeyCode: codes[name], nativeVirtualKeyCode: codes[name] };
      await send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...base, ...(name === "Space" ? { text: " " } : {}) });
      await send("Input.dispatchKeyEvent", { type: "keyUp", ...base });
    },
    /** Real wheel input at the viewport centre (goes through Lenis smoothing). */
    async wheel(deltaY) {
      await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: Math.round(page.vp.width / 2), y: Math.round(page.vp.height / 2), deltaX: 0, deltaY });
    },
    /** Wait until scrollY stops changing for `quietMs`. */
    async settleScroll(quietMs = 400, maxMs = 4000) {
      let last = -1, since = Date.now();
      const t0 = Date.now();
      while (Date.now() - t0 < maxMs) {
        const y = await page.eval("Math.round(scrollY)");
        if (y !== last) { last = y; since = Date.now(); }
        else if (Date.now() - since >= quietMs) break;
        await sleep(30);
      }
      return last;
    },
    async shot(file) {
      const r = await send("Page.captureScreenshot", { format: "png" });
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, Buffer.from(r.data, "base64"));
      return file;
    },
  };
  await send("Runtime.enable");
  await send("Page.enable");
  page.on((m) => {
    if (m.method === "Runtime.exceptionThrown")
      page.errors.push(m.params.exceptionDetails.exception?.description);
    if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error")
      page.errors.push(m.params.args.map((a) => a.value ?? a.description).join(" "));
  });
  return page;
}

// ── In-page probes ──────────────────────────────────────────────────────────
// Grabs the page's own gsap/ScrollTrigger instances (same Vite dep URLs, so the
// same module instances) and exposes read-only helpers. Nothing is changed.
const PROBES = `(async () => {
  const urls = performance.getEntriesByType('resource').map(e => e.name);
  const find = re => { const u = urls.find(n => re.test(n)); if (!u) throw new Error('dep not loaded: ' + re); return u; };
  const g = await import(find(/\\/deps\\/gsap\\.js/));
  const st = await import(find(/\\/deps\\/gsap_ScrollTrigger\\.js/));
  window.__gsap = g.gsap || g.default;
  window.__ST = st.ScrollTrigger || st.default;
  const q = s => document.querySelector(s);
  const rect = el => { const b = el.getBoundingClientRect(); return { t: Math.round(b.top), b: Math.round(b.bottom), h: Math.round(b.height) }; };
  const ps = () => [...document.querySelectorAll('#receiptory p')].filter(p => !p.closest('#receipt'));
  const byText = t => ps().find(p => p.textContent.replace(/\\s+/g, ' ').includes(t));
  const COPY = { lead: 'global audit trail', imagine: 'Imagine this', roundup: 'rounded up', whatsAfter: "What's after",
    trackable: 'tags every donation', notLost: 'not lost', scan: 'Scan the QR', arrive: 'See the money' };
  // Effective opacity of each SplitText word (product of ancestors' opacity; hidden => 0).
  const alphas = p => {
    const words = [...p.querySelectorAll('div')];
    return (words.length ? words : [p]).map(w => { let o = 1; for (let el = w; el && el !== document.body; el = el.parentElement) { const cs = getComputedStyle(el); o *= +cs.opacity; if (cs.visibility === 'hidden') o = 0; } return Math.round(o * 100) / 100; });
  };
  const op = el => Math.round(+getComputedStyle(el).opacity * 100) / 100;
  window.__probe = () => {
    const receipt = q('#receipt'), pin = q('#receipt-pin'), qr = q('#receipt-qr'), svg = qr.querySelector(':scope > svg');
    const copy = {};
    for (const [k, t] of Object.entries(COPY)) { const p = byText(t); const a = alphas(p); copy[k] = { ...rect(p), a, amin: Math.min(...a), amax: Math.max(...a) }; }
    return { scrollY: Math.round(scrollY), vw: innerWidth, vh: innerHeight,
      receiptY: Math.round(__gsap.getProperty(receipt, 'y')), receipt: rect(receipt), pin: rect(pin), svg: rect(svg),
      qrH: Math.round(qr.getBoundingClientRect().height), receiptOpacity: op(receipt), chrome: op(q('#receipt > header')),
      donationBlue: q("dd[data-receipt-row='donation']").classList.contains('text-verify-blue'), copy };
  };
  window.__st = id => { const t = __ST.getById(id); return t ? [Math.round(t.start), Math.round(t.end)] : null; };
  const raf2 = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  window.__jumpTo = async y => { scrollTo(0, y); await raf2(); };
  window.__slowTo = async (y, step) => {
    while (Math.round(scrollY) !== y) {
      const next = scrollY < y ? Math.min(y, scrollY + step) : Math.max(y, scrollY - step);
      scrollTo(0, next); await raf2();
      if (Math.abs(scrollY - next) > 1) break; // reached max scroll
    }
  };
  return true;
})()`;

/** Short "word word word" opacity string for captions/logs. */
export const words = (a) => a.map((v) => v.toFixed(2)).join(" ");

// ── Recording ───────────────────────────────────────────────────────────────
/**
 * Record the tab while `fn(rec)` runs. `rec.caption(text)` sets the caption
 * shown in a bar under the page; `watch` (optional) is a JS expression string
 * evaluated in the page ~15×/s whose result is shown next to scrollY.
 * Writes <name>.mp4 and <name>.gif to `dir`.
 */
export async function record(page, dir, name, fn, { watch = null, gifWidth = null, fps = 12 } = {}) {
  if (!RECORD) return fn({ caption: () => {} });
  mkdirSync(dir, { recursive: true });
  const work = mkdtempSync(join(tmpdir(), "receiptory-rec-"));
  const frames = [];
  const captions = [];
  const samples = [];
  const off = page.on((m) => {
    if (m.method !== "Page.screencastFrame") return;
    const { data, metadata, sessionId } = m.params;
    frames.push({ data, t: metadata.timestamp, y: Math.round(metadata.scrollOffsetY) });
    page.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  const { width, height } = page.vp;
  await page.send("Page.startScreencast", { format: "jpeg", quality: 85, maxWidth: width, maxHeight: height });
  let sampling = true;
  const sampler = (async () => {
    while (sampling) {
      if (watch) {
        try { samples.push({ t: Date.now() / 1000, v: await page.eval(watch) }); } catch {}
      }
      await sleep(66);
    }
  })();
  const rec = { caption: (text) => captions.push({ t: Date.now() / 1000, text }) };
  try {
    await sleep(300);
    await fn(rec);
    await sleep(400);
  } finally {
    sampling = false;
    await sampler;
    await page.send("Page.stopScreencast");
    off();
  }
  if (!frames.length) throw new Error("no frames recorded");
  // Frames → files + concat list with real durations.
  let list = "ffconcat version 1.0\n";
  frames.forEach((f, i) => {
    const file = join(work, `f${String(i).padStart(5, "0")}.jpg`);
    writeFileSync(file, Buffer.from(f.data, "base64"));
    const dur = i + 1 < frames.length ? Math.max(0.001, frames[i + 1].t - f.t) : 0.5;
    list += `file '${file}'\nduration ${dur.toFixed(4)}\n`;
  });
  list += `file '${join(work, `f${String(frames.length - 1).padStart(5, "0")}.jpg`)}'\n`;
  writeFileSync(join(work, "list.txt"), list);
  // Caption bar text per frame: caption line + "scrollY N · watch".
  const t0 = frames[0].t;
  const at = (arr, t) => { let v = null; for (const x of arr) { if (x.t <= t) v = x; else break; } return v; };
  const BAR = 54;
  const esc = (s) => String(s).replace(/[{}]/g, "").replace(/\n/g, "\\N");
  const ts = (s) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = (s % 60).toFixed(2).padStart(5, "0"); return `${h}:${String(m).padStart(2, "0")}:${x}`; };
  const fs = width < 600 ? 13 : 16;
  let ass = `[Script Info]\nScriptType: v4.00+\nPlayResX: ${width}\nPlayResY: ${height + (height % 2) + BAR}\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Cap,Menlo,${fs},&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,10,10,0,1\nStyle: Val,Menlo,${fs - 1},&H0066DDFF,&H0066DDFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,10,10,0,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n`;
  const total = frames[frames.length - 1].t - t0 + 0.5;
  // Merge consecutive frames with identical text.
  const segs = [];
  frames.forEach((f, i) => {
    const s = f.t - t0;
    const e = i + 1 < frames.length ? frames[i + 1].t - t0 : total;
    const cap = at(captions, f.t)?.text ?? "";
    const w = at(samples, f.t)?.v;
    const val = `scrollY ${f.y}${w != null && w !== "" ? "  ·  " + w : ""}`;
    const last = segs[segs.length - 1];
    if (last && last.cap === cap && last.val === val) last.e = e;
    else segs.push({ s, e, cap, val });
  });
  for (const g of segs) {
    ass += `Dialogue: 0,${ts(g.s)},${ts(g.e)},Cap,,0,0,0,,{\\pos(10,${height + 6})}${esc(g.cap)}\n`;
    ass += `Dialogue: 0,${ts(g.s)},${ts(g.e)},Val,,0,0,0,,{\\pos(10,${height + 8 + fs + 4})}${esc(g.val)}\n`;
  }
  writeFileSync(join(work, "caps.ass"), ass);
  const mp4 = join(dir, `${name}.mp4`);
  const gif = join(dir, `${name}.gif`);
  // Even dimensions for yuv420p; frames from a resized viewport are fitted into the box.
  const PW = width + (width % 2), PH = height + (height % 2) + BAR;
  const vf = `scale=${width}:${height}:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=${PW}:${height + (height % 2)}:(ow-iw)/2:(oh-ih)/2:color=0xe7e5e4,pad=${PW}:${PH}:0:0:color=0x1c1917,ass=${join(work, "caps.ass")},fps=30,format=yuv420p`;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", join(work, "list.txt"), "-vf", vf, "-c:v", "libx264", "-crf", "23", "-movflags", "+faststart", mp4]);
  const gw = gifWidth || (width > 900 ? 800 : width);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mp4, "-vf", `fps=${fps},scale=${gw}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`, gif]);
  rmSync(work, { recursive: true, force: true });
  console.log(`  recorded ${frames.length} frames → ${mp4}, ${gif}`);
}

// ── Result helpers ──────────────────────────────────────────────────────────
const results = [];
/** Record one expectation. `ok` true = behaves correctly. */
export function check(label, ok, detail = "") {
  results.push({ label, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? "\n      " + detail : ""}`);
}
export function done(page) {
  if (page?.errors?.length) console.log("page errors:", page.errors);
  const failed = results.filter((r) => !r.ok).length;
  console.log(failed ? `\n${failed} check(s) FAILED — bug still present.` : "\nAll checks passed.");
  process.exitCode = failed ? 1 : 0;
}
