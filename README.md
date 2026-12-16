# Bengkel Cleo Recing — Demo Scrollytelling

Landing page satu halaman untuk **bengkel fiktif** "Bengkel Cleo Recing" —
sebuah karya portofolio yang menampilkan exploded view motor dengan animasi
terikat scroll (scrollytelling), katalog part interaktif, dan booking servis.

> Semua nama bengkel, part, harga, nomor WhatsApp, dan alamat **fiktif**.
> Tidak ada merek asli yang digunakan.

## Tech

- Vite + React + TypeScript
- Tailwind CSS v4
- GSAP + ScrollTrigger (scroll-scrubbed exploded view, crossfade mekanik)
- Tanpa backend — JSON statis di `public/assets/`

## Menjalankan

```bash
npm install
npm run dev      # dev server
npm run build    # production build -> dist/
npm run preview  # preview hasil build
```

## Struktur

| Bagian | Keterangan |
|---|---|
| Hero | Motor utuh, headline, scroll hint |
| Exploded view | Section ter-pin ~280vh; motor "mengecil" lalu 21 part terbang dari tengah ke posisi exploded (scrub GSAP). Klik part → modal harga |
| Daftar Part | Grid katalog semua part (fallback mobile & SEO), buka modal yang sama |
| Mekanik — offer | Pose 1 slide-in + CTA booking |
| Mekanik — services | Pose 1 → pose 2 crossfade scroll-linked; 8 kartu layanan dari `services_data.json` |
| Footer/Kontak | Alamat & jam fiktif, tombol WhatsApp, kredit |

## Data

Semua konten dibaca **runtime** dari JSON — tidak ada nama/harga part yang
di-hardcode di komponen:

- `public/assets/parts_data.json` — info bengkel + 21 part (`nama`, `deskripsi`, `tipe[].harga`)
- `public/assets/layout.json` — posisi exploded tiap part di kanvas 2496×1664
- `public/assets/services_data.json` — daftar layanan

## Aset & format gambar

- PNG/JPG asli tetap di `public/assets/`.
- Versi WebP di `public/assets/webp/` dipakai oleh UI (lebih kecil).
- Regenerasi WebP + `og-image.jpg` (Open Graph, render exploded view 1200×630):

```bash
npm run assets   # node scripts/convert-webp.mjs (butuh devDependency sharp)
```

`motor_utuh.jpg` berlatar putih → dirender dengan `mix-blend-mode: multiply`
di atas background off-white `#F7F7F5`.

## Mode demo WhatsApp

`src/config.ts` → `DEMO_MODE = true`: tombol WhatsApp menampilkan gelembung
pratinjau pesan (event `demo-wa` → `<DemoBubble/>`) alih-alih membuka `wa.me`.
Set `false` untuk membuka `https://wa.me/{nomor}?text=...` di tab baru.

Tambahan: `?motion=1` (alias `?motion=full`) di URL memaksa animasi scroll
aktif meskipun browser menggunakan `prefers-reduced-motion` — berguna untuk
review dan rekaman. Contoh: `/?motion=1`.

## Rekaman exploded view

`recordings/exploded-view.gif` (dan `.mp4`) — pin + scrub GSAP
`motor_utuh` → part terbang, termasuk scroll balik (reassemble).
Generate ulang: `npm run preview` lalu `node scripts/record-gif.mjs`,
konversi dengan `ffmpeg-static` (`node_modules/ffmpeg-static/ffmpeg.exe`).

## Aksesibilitas & performa

- `prefers-reduced-motion`: animasi scroll dilewati; exploded view final
  ditampilkan statis, semua konten tetap terlihat.
- Part kecil mendapat hit-area minimal 44×44px (CSS `max()` + container query
  units `cqw/cqh` — tanpa JS resize handling).
- Modal: focus trap, `Esc` untuk tutup, scroll-lock, radio `tipe` asli.
- Animasi hanya `transform`/`opacity`; gambar part di-preload sebelum section
  exploded.
- Hanya font Plus Jakarta Sans (Google Fonts, `display=swap`).

## Screenshot

Hasil capture Playwright di `screenshots/` (360 / 768 / 1440 px):

| Hero | Exploded (selesai) | Modal part | Services |
|---|---|---|---|
| `hero-*.png` | `exploded-*.png` | `modal-*.png` | `services-*.png` |

Generate ulang: `npm run preview` lalu `node scripts/screenshots.mjs`
(perlu `npm i -D playwright && npx playwright install chromium`).

## Deploy

Build statis → deploy ke Vercel (output directory: `dist`):

```bash
npm run build
npx vercel        # login dulu via `npx vercel login`
```
