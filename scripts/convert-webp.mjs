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

// Detect the assembled motor's content bbox inside motor_utuh.jpg
// (white background -> any pixel with a channel < 235 counts as content).
{
  const { data, info } = await sharp(path.join(assetsDir, 'motor_utuh.jpg'))
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  let x0 = width, y0 = height, x1 = -1, y1 = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * channels;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (r < 235 || g < 235 || b < 235) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  const bbox = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  await import('node:fs/promises').then((fs) =>
    fs.writeFile(
      path.join(assetsDir, 'motor_bbox.json'),
      JSON.stringify({ _catatan: 'Bounding box konten motor_utuh (px pada kanvas 2496x1664), deteksi otomatis.', ...bbox }, null, 1),
    ),
  );
  console.log('motor_bbox.json', JSON.stringify(bbox));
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
