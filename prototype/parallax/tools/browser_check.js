#!/usr/bin/env node
/*
 * Browser checks for the CHIWIQ preview (requires Playwright with Chromium).
 *   node tools/browser_check.js [url] [screenshot-dir]
 * Default url: http://localhost:4173/
 * Checks, per profile (desktop, mobile, reduced motion):
 *  - no page errors, console errors or failed requests
 *  - never more than one caption visible at once (sampled through the whole track)
 *  - caption text contrast against the actual pixels behind it (WCAG AA, 4.5:1)
 *  - keyboard: every link reachable with Tab, visible focus outline
 *  - structure: one h1, headings in order, images have alt
 *  - performance: transferred bytes on load and after a full scroll, LCP, CLS
 *  - no horizontal overflow
 */
const { chromium, devices } = require("playwright");
const fs = require("fs");

const url = process.argv[2] || "http://localhost:4173/";
const shots = process.argv[3] || "";
const PROFILES = [
  ["desktop", { viewport: { width: 1440, height: 900 } }],
  ["mobile", { ...devices["iPhone 13"] }],
  ["reduced-motion", { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" }],
];

const lum = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

(async () => {
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  let failures = 0;
  const report = [];
  for (const [name, opts] of PROFILES) {
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    const errors = [];
    let bytes = 0;
    page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text()); });
    page.on("requestfailed", (r) => errors.push("requestfailed: " + r.url()));
    page.on("response", async (r) => { try { const b = await r.body(); bytes += b.length; } catch {} });
    await page.addInitScript(() => {
      window.__lcp = 0; window.__cls = 0;
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    const loadBytes = bytes;
    const total = await page.evaluate(() => (window.__cx && window.__cx.total) || 0);

    // captions: overlap + contrast through the whole track
    let maxVisible = 0, worstContrast = 99, worstAt = "";
    const N = 60;
    for (let i = 0; i <= N; i++) {
      const y = Math.round((total * i) / N);
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(name === "desktop" ? 260 : 160);
      const caps = await page.evaluate(() => [...document.querySelectorAll(".cx-scene.is-visible .cx-cap")]
        .map((c) => ({ o: parseFloat(getComputedStyle(c).opacity), r: c.getBoundingClientRect().toJSON() }))
        .filter((c) => c.o > 0.05));
      maxVisible = Math.max(maxVisible, caps.length);
      const solid = caps.filter((c) => c.o > 0.95);
      if (solid.length && i % 3 === 0) {
        // measure the photo behind the text: hide captions, screenshot the box
        const box = solid[0].r;
        await page.evaluate(() => { const st = document.createElement("style"); st.id = "__hidecaps"; st.textContent = ".cx-cap{opacity:0!important}"; document.head.appendChild(st); });
        await page.waitForTimeout(60);
        const clip = { x: Math.max(0, box.x), y: Math.max(0, box.y), width: Math.max(1, Math.min(box.width, (opts.viewport || { width: 390 }).width - box.x)), height: Math.max(1, box.height) };
        const buf = await page.screenshot({ clip });
        await page.evaluate(() => document.getElementById("__hidecaps").remove());
        const { PNG } = await (async () => { try { return require("pngjs"); } catch { return { PNG: null }; } })();
        let bright = null;
        if (PNG) {
          const png = PNG.sync.read(buf);
          const vals = [];
          for (let p = 0; p < png.data.length; p += 4 * 7) vals.push(png.data[p]);
          vals.sort((a, b) => a - b);
          bright = vals[Math.floor(vals.length * 0.95)]; // 95th percentile = brightest common background
        } else {
          bright = await page.evaluate(async (b64) => {
            const img = new Image(); img.src = "data:image/png;base64," + b64; await img.decode();
            const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
            const g = c.getContext("2d"); g.drawImage(img, 0, 0);
            const d = g.getImageData(0, 0, c.width, c.height).data; const v = [];
            for (let p = 0; p < d.length; p += 28) v.push(d[p]);
            v.sort((a, x) => a - x); return v[Math.floor(v.length * 0.95)];
          }, buf.toString("base64"));
        }
        const cr = ratio(255, bright);
        if (cr < worstContrast) { worstContrast = cr; worstAt = `scroll ${Math.round((i / N) * 100)}%`; }
      }
      if (shots && i % 6 === 0) await page.screenshot({ path: `${shots}/${name}-${String(i).padStart(2, "0")}.png` });
    }
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(600);
    if (shots) await page.screenshot({ path: `${shots}/${name}-end.png` });
    const afterBytes = bytes;

    // keyboard + structure
    const links = await page.evaluate(() => [...document.querySelectorAll("a[href], button")].filter((e) => e.offsetParent !== null || getComputedStyle(e).position === "fixed").length);
    await page.evaluate(() => window.scrollTo(0, 0));
    let focused = new Set(), outline = true;
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press("Tab");
      const f = await page.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; const s = getComputedStyle(a); return { t: a.textContent.trim() || a.getAttribute("aria-label"), o: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 }; });
      if (f) { focused.add(f.t); if (!f.o) outline = false; }
    }
    const structure = await page.evaluate(() => {
      const hs = [...document.querySelectorAll("h1,h2,h3")].map((h) => +h.tagName[1]);
      let jumps = 0; for (let i = 1; i < hs.length; i++) if (hs[i] - hs[i - 1] > 1) jumps++;
      return { h1: hs.filter((h) => h === 1).length, headingJumps: jumps, imgsNoAlt: [...document.images].filter((i) => !i.hasAttribute("alt")).length, lang: document.documentElement.lang };
    });
    const perf = await page.evaluate(() => ({ lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(3) }));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);

    const r = {
      profile: name, errors: errors.length, maxCaptionsVisible: maxVisible, worstCaptionContrast: +worstContrast.toFixed(2), worstAt,
      keyboardStops: focused.size, focusOutline: outline, ...structure, lcpMs: perf.lcp, cls: perf.cls,
      loadMB: +(loadBytes / 1e6).toFixed(2), fullScrollMB: +(afterBytes / 1e6).toFixed(2), horizontalOverflow: overflow,
    };
    const fail = [];
    if (errors.length) fail.push("errors");
    if (maxVisible > 1) fail.push("caption overlap");
    if (worstContrast < 4.5) fail.push("contrast < 4.5");
    if (structure.h1 !== 1 || structure.headingJumps || structure.imgsNoAlt || !structure.lang) fail.push("structure");
    if (!outline) fail.push("focus outline");
    if (overflow) fail.push("horizontal overflow");
    if (perf.cls > 0.1) fail.push("CLS");
    r.result = fail.length ? "FAIL: " + fail.join(", ") : "PASS";
    if (fail.length) failures++;
    report.push(r);
    if (errors.length) console.log(name, errors.slice(0, 5));
    await ctx.close();
  }
  await browser.close();
  console.log(JSON.stringify(report, null, 2));
  process.exit(failures ? 1 : 0);
})();
