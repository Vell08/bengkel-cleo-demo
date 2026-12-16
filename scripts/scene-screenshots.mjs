import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../screenshots/', import.meta.url));
await mkdir(OUT, { recursive: true });

const cases = [
  { w: 1440, h: 800, tag: '1440' },
  { w: 1872, h: 1000, tag: '1872' },
  { w: 390, h: 844, tag: '390' },
];
const pinFracs = [0, 0.5, 1.0];

const browser = await chromium.launch();
for (const { w, h, tag } of cases) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto('http://localhost:4173/?motion=1', { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);

  const geom = await page.evaluate(() => {
    const el = document.querySelector('.scene-track');
    const sp = el;
    const sec = document.querySelector('#layanan');
    const sr = sec.getBoundingClientRect();
    return {
      top: sp.getBoundingClientRect().top + window.scrollY,
      scrub: sp.offsetHeight - el.querySelector('.sticky').offsetHeight,
      swapStart: sr.top + window.scrollY - 0.7 * window.innerHeight,
      swapDist: sr.height * 0.08,
    };
  });

  // pin progress shots
  for (const f of pinFracs) {
    await page.evaluate(
      ([t, s, f]) => window.scrollTo({ top: t + s * f, behavior: 'instant' }),
      [geom.top, geom.scrub, f],
    );
    await page.waitForTimeout(f === 0 ? 400 : 1000);
    await page.screenshot({ path: `${OUT}pin-${Math.round(f * 100)}-${tag}.png` });
    console.log(`pin-${Math.round(f * 100)}-${tag}.png`);
  }

  // mechanic swap shots: before / mid / after
  for (const [name, off] of [
    ['before', -60],
    ['mid', geom.swapDist * 0.55],
    ['after', geom.swapDist + 80],
  ]) {
    await page.evaluate(
      (y) => window.scrollTo({ top: y, behavior: 'instant' }),
      geom.swapStart + off,
    );
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}swap-${name}-${tag}.png` });
    console.log(`swap-${name}-${tag}.png`);
  }
  await ctx.close();
}
await browser.close();
