import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
const OUT = new URL('../screenshots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
await mkdir(OUT, { recursive: true });
const cases = [
  { w: 1440, h: 800, tag: '1440' },
  { w: 390, h: 844, tag: '390' },
];
const browser = await chromium.launch();
for (const { w, h, tag } of cases) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto('http://localhost:4173/?motion=1', { waitUntil: 'networkidle' });
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  await page.waitForTimeout(500);
  const geom = await page.evaluate(() => {
    const sp = document.querySelector('.pin-spacer');
    const pin = document.querySelector('.explode-pin');
    return { top: sp.getBoundingClientRect().top + scrollY, scrub: sp.offsetHeight - pin.offsetHeight };
  });
  for (const pct of [0, 50, 100]) {
    await page.evaluate(([t, s, f]) => scrollTo({ top: t + s * f, behavior: 'instant' }), [geom.top, geom.scrub, pct / 100]);
    await page.waitForTimeout(pct === 0 ? 400 : 1000);
    const name = pct === 0 ? `hero-${tag}` : `pin-${pct}-${tag}`;
    await page.screenshot({ path: `${OUT}${name}.png` });
    console.log(name);
  }
  await page.close();
}
await browser.close();
