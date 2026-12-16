import { chromium } from 'playwright';

const cases = [
  { w: 1440, h: 800, name: '1440' },
  { w: 1872, h: 1000, name: '1872' },
  { w: 390, h: 844, name: '390' },
];
const browser = await chromium.launch();
for (const vp of cases) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  await page.goto('http://localhost:4173/?motion=1', { waitUntil: 'networkidle' });
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  const spacer = await page.$('.pin-spacer');
  const geom = await page.evaluate(() => {
    const sp = document.querySelector('.pin-spacer');
    const pin = document.querySelector('.explode-pin');
    return {
      top: sp.getBoundingClientRect().top + window.scrollY,
      scrub: sp.offsetHeight - pin.offsetHeight,
    };
  });
  for (const pct of [0, 15, 50, 100]) {
    await page.evaluate(([t, s, f]) => window.scrollTo({ top: t + s * f, behavior: 'instant' }), [geom.top, geom.scrub, pct / 100]);
    await page.waitForTimeout(800);
    const m = await page.evaluate(() => {
      const r = (s) => { const el = document.querySelector(s); if (!el) return null; const b = el.getBoundingClientRect(); return { t: +b.top.toFixed(0), b: +b.bottom.toFixed(0), l: +b.left.toFixed(0), r: +b.right.toFixed(0), w: +b.width.toFixed(0), h: +b.height.toFixed(0) }; };
      const op = (s) => { const el = document.querySelector(s); return el ? +parseFloat(getComputedStyle(el).opacity).toFixed(2) : null; };
      return {
        vh: innerHeight, vw: innerWidth,
        copy: r('.hero-copy'), motor: r('.motor-img'), shadow: r('.motor-shadow'),
        motorOp: op('.motor-img'), shadowOp: op('.motor-shadow'),
        stage: r('.explode-stage'), chromeOp: op('.stage-chrome'),
        headingOp: op('.scene-heading'),
      };
    });
    console.log(`${vp.name} @${pct}%`, JSON.stringify(m));
  }
  await page.close();
}
await browser.close();
