import { mkdir, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assetsDir = path.join(root, 'public', 'assets');
const outDir = path.join(assetsDir, 'webp');
await mkdir(outDir, { recursive: true });

const files = (await readdir(assetsDir)).filter((f) => /\.(png|jpe?g)$/i.test(f));
for (const f of files) {
  const src = path.join(assetsDir, f);
  const dest = path.join(outDir, f.replace(/\.(png|jpe?g)$/i, '.webp'));
  const meta = await sharp(src).metadata();
  await sharp(src)
    .webp({ quality: f === 'motor_utuh.jpg' ? 82 : 85 })
    .toFile(dest);
  console.log(`${f} -> webp/${path.basename(dest)} (${meta.width}x${meta.height})`);
}

// Build an Open Graph image: exploded layout rendered on 1200x630.
const layout = JSON.parse(await readFile(path.join(assetsDir, 'layout.json'), 'utf8'));
const [cw, ch] = layout.canvas;
const W = 1200;
const H = 630;
const k = Math.min(W / cw, H / ch);
const offX = (W - cw * k) / 2;
const offY = (H - ch * k) / 2;
const sorted = [...layout.parts].sort((a, b) => b.w * b.h - a.w * a.h);
const composites = [];
for (const p of sorted) {
  const buf = await sharp(path.join(outDir, `${p.id}.webp`))
    .resize(Math.round(p.w * k), Math.round(p.h * k), { fit: 'fill' })
    .png()
    .toBuffer();
  composites.push({
    input: buf,
    left: Math.round(offX + p.x * k),
    top: Math.round(offY + p.y * k),
  });
}
await sharp({
  create: { width: W, height: H, channels: 3, background: '#F7F7F5' },
})
  .composite(composites)
  .jpeg({ quality: 85 })
  .toFile(path.join(root, 'public', 'og-image.jpg'));
console.log('og-image.jpg written');
