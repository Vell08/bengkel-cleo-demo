import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../screenshots/', import.meta.url));
await mkdir(OUT, { recursive: true });

const cases = [
  { w: 1440, h: 800, tag: '1440' },
  { w: 390, h: 844, tag: '390' },
];
const fracs = [0, 0.3, 0.6, 1.0];

const browser = await chromium.launch();
for (const { w, h, tag } of cases) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  await page.goto('http://localhost:4173/?motion=1', { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);

  const geom = await page.evaluate(() => {
    const el = document.querySelector('.explode-pin');
    const sp = el.closest('.pin-spacer');
    return {
      top: sp.getBoundingClientRect().top + window.scrollY,
      scrub: sp.offsetHeight - el.offsetHeight,
    };
  });

  for (const f of fracs) {
    await page.evaluate(
      ([t, s, f]) => window.scrollTo({ top: t + s * f, behavior: 'instant' }),
      [geom.top, geom.scrub, f],
    );
    await page.waitForTimeout(f === 0 ? 400 : 1000);
    await page.screenshot({ path: `${OUT}scene-${Math.round(f * 100)}-${tag}.png` });
    console.log(`scene-${Math.round(f * 100)}-${tag}.png`);
  }
  await ctx.close();
}
await browser.close();
