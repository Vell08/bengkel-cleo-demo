# Bengkel Cleo Recing — Scroll-Driven Landing Page

A concept landing page for a fictional motorcycle workshop. Scroll down and the motorcycle comes apart into 21 clickable parts.

**Live demo:** https://bengkel-cleo-demo.vercel.app/?motion=1

![Scroll demo](docs/bengkel-demo.gif)

> `?motion=1` forces the animation on. Without it, visitors whose system has "reduce motion" enabled get the simpler, non-animated version.

## Features

- **Exploding hero:** the hero motorcycle breaks into 21 parts as you scroll (GSAP ScrollTrigger, scrubbed to the scroll position).
- **Clickable parts:** each part shows its price, variants and a WhatsApp order button.
- **Mechanic scene:** a sticky scene where one mechanic switches poses to present the workshop's services.
- **Accessibility and mobile:** reduced-motion fallback and a simpler mobile layout.
- **Performance:** WebP images and transparent cutouts.

## Tech stack

React · TypeScript · Vite · Tailwind CSS · GSAP ScrollTrigger · Vercel

## Run locally

```bash
npm install
npm run dev
```

## Notes

- This is a portfolio demo. The workshop, prices and WhatsApp number are fictional.
- Illustrations are AI-generated.
- Built with AI-assisted coding (Devin). I directed the concept and assets, and reviewed every deploy through screen recordings and live DOM checks to fix animation bugs.
