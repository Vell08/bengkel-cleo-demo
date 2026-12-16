import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const BASE = 'http://localhost:4173/?motion=full';
import { fileURLToPath } from 'node:url';
const OUT = fileURLToPath(new URL('../screenshots/', import.meta.url));
await mkdir(OUT, { recursive: true });

const widths = [360, 768, 1440];
const browser = await chromium.launch();

for (const w of widths) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: 800 },
    deviceScaleFactor: 2,
  });
  const page = await ctx.newPage();
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);

  // 1. Hero
  await page.screenshot({ path: `${OUT}hero-${w}.png` });

  // 2. Exploded view — scroll to end of pin (spacer height minus pin height
  //    is exactly the scrub scroll distance)
  await page.evaluate(() => {
    const pin = document.querySelector('.scene-track .sticky');
    const spacer = document.querySelector('.scene-track');
    const top = spacer.getBoundingClientRect().top + window.scrollY;
    const scrub = spacer.offsetHeight - pin.offsetHeight;
    window.scrollTo({ top: top + scrub + 40, behavior: 'instant' });
  });
  await page.waitForTimeout(1000);
  const stage = page.locator('.explode-stage');
  await stage.screenshot({ path: `${OUT}exploded-${w}.png` });

  // 3. Part modal — click first part
  await page.locator('.explode-part').first().click({ force: true });
  await page.waitForSelector('[role="dialog"]', { timeout: 5000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}modal-${w}.png` });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  // 4. Services
  await page.locator('#layanan').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -80));
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}services-${w}.png` });

  await ctx.close();
  console.log(`done ${w}px`);
}

await browser.close();
console.log('screenshots in', OUT);
