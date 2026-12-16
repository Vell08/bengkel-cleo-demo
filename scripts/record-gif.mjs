import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../recordings/', import.meta.url));
await mkdir(OUT, { recursive: true });

const W = 1280;
const H = 720;
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: W, height: H },
  deviceScaleFactor: 1,
  recordVideo: { dir: OUT, size: { width: W, height: H } },
});
const page = await ctx.newPage();
await page.goto('http://localhost:4173/?motion=1', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// smooth-scroll helper: ~60fps-ish steps
async function smoothScrollTo(y, durationMs) {
  const startY = await page.evaluate(() => window.scrollY);
  const steps = Math.max(10, Math.round(durationMs / 33));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), startY + (y - startY) * eased);
    await sleep(durationMs / steps);
  }
}

const geom = await page.evaluate(() => {
  const el = document.querySelector('.scene-track');
  const sp = el;
  const top = sp.getBoundingClientRect().top + window.scrollY;
  const scrub = sp.offsetHeight - el.querySelector('.sticky').offsetHeight;
  return { top, scrub };
});

// 1) scroll to pin start
await smoothScrollTo(geom.top - 40, 2500);
await sleep(600);

// 2) through the whole scrub (explode) ~14s
await smoothScrollTo(geom.top + geom.scrub + 30, 14000);
await sleep(1200);

// 3) back up partway (reassemble) ~7s
await smoothScrollTo(geom.top + geom.scrub * 0.35, 7000);
await sleep(800);

// 4) forward again to finished state ~5s
await smoothScrollTo(geom.top + geom.scrub + 30, 5000);
await sleep(1500);

await ctx.close();
await browser.close();
console.log('video saved in', OUT);
