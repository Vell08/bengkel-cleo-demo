import { chromium } from 'playwright';

const viewports = [
  { w: 1440, h: 800, name: '1440' },
  { w: 1872, h: 1000, name: '1872' },
  { w: 390, h: 844, name: '390' },
];
const browser = await chromium.launch();
for (const vp of viewports) {
  const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h } });
  await page.goto('http://localhost:4173/?motion=1', { waitUntil: 'networkidle' });
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  const pin = page.locator('#part').locator('xpath=ancestor::*[contains(@class,"pin-spacer")]').first();
  // find the pinned element via spacer
  const spacer = await page.$('.pin-spacer');
  const pinH = await spacer.evaluate((el) => el.getBoundingClientRect().height);
  const scrollDist = pinH - vp.h;
  for (const pct of [0, 50, 100]) {
    await page.evaluate((y) => window.scrollTo(0, y), spacer.evaluate ? 0 : 0);
    // scroll so pin progress = pct: pin starts when spacer top hits viewport top
    const spacerTop = await spacer.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    await page.evaluate((y) => window.scrollTo(0, y), spacerTop + (scrollDist * pct) / 100);
    await page.waitForTimeout(700);
    const m = await page.evaluate(() => {
      const stage = document.querySelector('.explode-stage');
      const motor = document.querySelector('.motor-whole img, .motor-whole');
      const heading = document.querySelector('.scene-heading');
      const hint = document.querySelector('.explode-hint');
      const r = (el) => el ? el.getBoundingClientRect() : null;
      const rs = r(stage), rm = r(motor), rh = r(heading), ri = r(hint);
      const hintR = ri && ri.height ? ri : null;
      return {
        stage: rs && { t: rs.top, b: rs.bottom, l: rs.left, r: rs.right, w: rs.width, h: rs.height },
        motor: rm && { t: rm.top, b: rm.bottom, l: rm.left, r: rm.right },
        heading: rh && { t: rh.top, b: rh.bottom },
        hint: hintR && { t: hintR.top, b: hintR.bottom },
        navB: 64,
        vh: innerHeight,
      };
    });
    const overMotor = m.motor && m.stage ? {
      top: +(m.motor.t - m.stage.t).toFixed(0),
      bottom: +(m.motor.b - m.stage.b).toFixed(0),
      left: +(m.motor.l - m.stage.l).toFixed(0),
      right: +(m.motor.r - m.stage.r).toFixed(0),
    } : null;
    console.log(`${vp.name} @${pct}%`, JSON.stringify({
      stage: m.stage, motorRel: overMotor,
      headingB: m.heading?.b, hintB: m.hint?.b, vh: m.vh,
    }));
  }
  await page.close();
}
await browser.close();
