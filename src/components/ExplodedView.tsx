import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { partImage } from '../lib/data';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { LayoutData, PartData } from '../types';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  layout: LayoutData;
  parts: PartData[];
  onSelectPart: (part: PartData) => void;
}

export default function ExplodedView({ layout, parts, onSelectPart }: Props) {
  const reduced = useReducedMotion();
  const pinRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);

  const [cw, ch] = layout.canvas;

  // Join layout geometry with part data; sort big -> small for stagger & layering.
  const items = useMemo(() => {
    const byId = new Map(parts.map((p) => [p.id, p]));
    return layout.parts
      .map((lp) => ({ lp, data: byId.get(lp.id) }))
      .filter((x): x is { lp: (typeof layout.parts)[number]; data: PartData } =>
        Boolean(x.data),
      )
      .sort((a, b) => b.lp.w * b.lp.h - a.lp.w * a.lp.h)
      .map((x, i) => ({ ...x, order: i }));
  }, [layout, parts]);

  // Visible region = bounding box of all parts + ~2% padding, in canvas px.
  // The stage aspect ratio matches this region so cqw/cqh stay proportional.
  const region = useMemo(() => {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const lp of layout.parts) {
      x0 = Math.min(x0, lp.x);
      y0 = Math.min(y0, lp.y);
      x1 = Math.max(x1, lp.x + lp.w);
      y1 = Math.max(y1, lp.y + lp.h);
    }
    const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.02);
    return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
  }, [layout]);

  // Preload all part + mechanic images once data is known.
  useEffect(() => {
    for (const id of layout.parts.map((p) => p.id)) {
      const img = new Image();
      img.src = partImage(id);
    }
    const m1 = new Image();
    m1.src = '/assets/webp/mekanik_pose1.webp';
    const m2 = new Image();
    m2.src = '/assets/webp/mekanik_pose2.webp';
  }, [layout]);

  useLayoutEffect(() => {
    if (reduced) return;
    const pin = pinRef.current;
    const stage = stageRef.current;
    if (!pin || !stage) return;

    // GSAP animates scale/opacity on the inner visual only — it writes
    // inline `translate`/`transform` props, which would clobber the
    // var-driven `translate` on the button. The flight itself is driven by
    // animating the --fx/--fy custom properties on the button.
    const visualEls = Array.from(
      stage.querySelectorAll<HTMLElement>('.explode-part-visual'),
    );
    const partEls = Array.from(stage.querySelectorAll<HTMLElement>('.explode-part'));
    const motor = stage.querySelector<HTMLElement>('.motor-whole');
    const hint = pin.querySelector<HTMLElement>('.explode-hint');
    const frame = stage.querySelector<HTMLElement>('.explode-frame');

    const tl = gsap.timeline({
      defaults: { ease: 'power2.out' },
      scrollTrigger: {
        trigger: pin,
        start: 'top top',
        end: '+=280%',
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        onUpdate: (self) => {
          const v = self.progress > 0.93;
          setIsReady((prev) => (prev === v ? prev : v));
        },
      },
    });

    // Phase 1 (0 -> 0.25): assembled motor scales down & fades out.
    if (motor) {
      tl.fromTo(
        motor,
        { opacity: 1, scale: 1 },
        { opacity: 0, scale: 0.92, duration: 2.5, ease: 'power1.in' },
        0,
      );
    }

    // Phase 2 (0.15 -> 0.85): parts fly from stage center to final spots.
    const n = items.length;
    const firstStart = 1.5;
    const lastStart = 8.0;
    items.forEach((it) => {
      const i = it.order;
      const { lp } = it;
      const cx = ((lp.x + lp.w / 2 - region.x) / region.w) * 100;
      const cy = ((lp.y + lp.h / 2 - region.y) / region.h) * 100;
      const t =
        n === 1
          ? firstStart
          : firstStart + ((lastStart - firstStart) * it.order) / (n - 1);
      tl.fromTo(
        partEls[i],
        {
          '--fx': `${50 - cx}cqw`,
          '--fy': `${50 - cy}cqh`,
        },
        {
          '--fx': '0cqw',
          '--fy': '0cqh',
          duration: 1.6,
          ease: 'back.out(1.4)',
        },
        t,
      );
      tl.fromTo(
        visualEls[i],
        { scale: 0.3, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.6, ease: 'back.out(1.4)' },
        t,
      );
    });

    // Phase 3 (0.85 -> 1): dashed guides + hint fade in.
    if (hint) {
      tl.fromTo(hint, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1.4 }, 8.6);
    }
    if (frame) {
      tl.fromTo(frame, { opacity: 0 }, { opacity: 1, duration: 1.2 }, 8.4);
    }

    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
      ScrollTrigger.refresh();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, items, region]);

  const pctX = (v: number) => ((v - region.x) / region.w) * 100;
  const pctY = (v: number) => ((v - region.y) / region.h) * 100;

  return (
    <section
      id="part"
      className={`relative bg-[#F7F7F5] text-[#141414] ${reduced ? 'rm' : ''}`}
      aria-label="Exploded view motor"
    >
      <div className="px-4 pb-10 pt-16 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F07A1A]">
          Exploded view
        </p>
        <h2 className="mt-2 max-w-xl text-3xl font-extrabold tracking-tight sm:text-4xl">
          Bongkar motor, lihat tiap part-nya.
        </h2>
      </div>

      {/* pinned stage */}
      <div ref={pinRef} className="explode-pin px-3 sm:px-8">
        <div
          ref={stageRef}
          data-ready={isReady || reduced ? 'true' : 'false'}
          className="explode-stage relative mx-auto w-full max-w-5xl overflow-hidden rounded-2xl border border-[#141414]/10 bg-[#F7F7F5]"
          style={{ aspectRatio: `${region.w} / ${region.h}`, containerType: 'size' }}
        >
          {/* assembled motor — full canvas mapped onto the cropped region */}
          <img
            src="/assets/webp/motor_utuh.webp"
            alt="Motor utuh"
            className="motor-whole absolute mix-blend-multiply"
            style={
              {
                left: `${(-region.x / region.w) * 100}cqw`,
                top: `${(-region.y / region.h) * 100}cqh`,
                width: `${(cw / region.w) * 100}cqw`,
                height: `${(ch / region.h) * 100}cqh`,
              } as CSSProperties
            }
            draggable={false}
          />

          {/* dashed frame guides */}
          <div
            className="explode-frame pointer-events-none absolute inset-3 rounded-xl border-2 border-dashed border-[#141414]/20 opacity-0"
            aria-hidden="true"
          />

          {/* parts */}
          {items.map(({ lp, data, order }) => (
            <button
              key={lp.id}
              type="button"
              className="explode-part group absolute"
              style={
                {
                  '--x': `${pctX(lp.x)}cqw`,
                  '--y': `${pctY(lp.y)}cqh`,
                  '--w': `${(lp.w / region.w) * 100}cqw`,
                  '--h': `${(lp.h / region.h) * 100}cqh`,
                  '--padx': `max(0px, calc((44px - ${(lp.w / region.w) * 100}cqw) / 2))`,
                  '--pady': `max(0px, calc((44px - ${(lp.h / region.h) * 100}cqh) / 2))`,
                  zIndex: order + 1,
                } as CSSProperties
              }
              aria-label={data.nama}
              tabIndex={isReady || reduced ? 0 : -1}
              onClick={() => onSelectPart(data)}
            >
              <span
                className="explode-part-visual pointer-events-none absolute block"
                style={
                  {
                    left: 'var(--padx)',
                    top: 'var(--pady)',
                    width: 'var(--w)',
                    height: 'var(--h)',
                  } as CSSProperties
                }
              >
                <img
                  src={partImage(lp.id)}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-contain transition duration-200 group-hover:-translate-y-1 group-hover:drop-shadow-[0_6px_12px_rgba(240,122,26,0.45)]"
                />
                {/* hover outline glow */}
                <span
                  className="absolute inset-0 rounded-md opacity-0 ring-2 ring-[#F07A1A] transition duration-200 group-hover:opacity-100"
                  aria-hidden="true"
                />
              </span>
            </button>
          ))}

        </div>

        {/* hint */}
        <div className="explode-hint mt-4 flex justify-center opacity-0">
          <span className="rounded-full bg-[#141414] px-4 py-2 text-xs font-bold text-[#F7F7F5] sm:text-sm">
            Klik part untuk lihat harga
          </span>
        </div>
      </div>
    </section>
  );
}
