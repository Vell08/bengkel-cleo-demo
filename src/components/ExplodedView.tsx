import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motorCutoutImage, partImage } from '../lib/data';
import { useReducedMotion } from '../hooks/useReducedMotion';
import Hero from './Hero';
import type { LayoutData, MotorBBox, PartData } from '../types';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  layout: LayoutData;
  parts: PartData[];
  motorBBox: MotorBBox;
  onSelectPart: (part: PartData) => void;
}

// How far each part's start position is compressed toward the stage
// centre while it sits "on" the assembled motor (1 = exploded spread).
const COMPRESSION = 0.5;
const START_SCALE = 0.55;

// Where motor_utuh_cutout.png sits on the original 2496x1664 canvas
// (canvas x 222->2274, y 171->1504). Used to land the hero motor exactly
// on the parts' coordinate frame when it flies into the stage.
const CUTOUT = { x: 222, y: 171, w: 2052, h: 1333 };
const CUTOUT_AR = CUTOUT.w / CUTOUT.h;

export default function ExplodedView({ layout, parts, motorBBox, onSelectPart }: Props) {
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const buildRef = useRef<() => void>(() => {});
  const [isReady, setIsReady] = useState(false);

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

  // Visible region = union of the parts' bbox and the assembled motor's
  // content bbox (motor_utuh) + ~2% padding, in canvas px. The union
  // guarantees the whole motor is visible at every scroll progress.
  const region = useMemo(() => {
    let x0 = Math.min(motorBBox.x, ...layout.parts.map((p) => p.x));
    let y0 = Math.min(motorBBox.y, ...layout.parts.map((p) => p.y));
    let x1 = Math.max(
      motorBBox.x + motorBBox.w,
      ...layout.parts.map((p) => p.x + p.w),
    );
    let y1 = Math.max(
      motorBBox.y + motorBBox.h,
      ...layout.parts.map((p) => p.y + p.h),
    );
    const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.02);
    return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
  }, [layout, motorBBox]);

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
    const mc = new Image();
    mc.src = motorCutoutImage();
  }, [layout]);

  // Once every image and the webfont are ready, refresh ScrollTrigger so
  // pin start/end and the hero geometry are measured against final layout.
  useEffect(() => {
    let cancelled = false;
    const waits = Array.from(document.images).map(
      (img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((res) => {
              img.addEventListener('load', () => res(), { once: true });
              img.addEventListener('error', () => res(), { once: true });
            }),
    );
    Promise.all(waits)
      .then(async () => {
        await document.fonts?.ready;
      })
      .then(() => {
        // Rebuild hero geometry against final fonts/images FIRST, then
        // refresh ScrollTrigger — never the other way round, so the pin
        // is never released mid-scroll.
        if (!cancelled) {
          buildRef.current();
          ScrollTrigger.refresh();
        }
      })
      .catch(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    const fallback = setTimeout(() => {
      if (cancelled) return;
      buildRef.current();
      ScrollTrigger.refresh();
    }, 4000);
    return () => {
      cancelled = true;
      clearTimeout(fallback);
    };
  }, []);

  useLayoutEffect(() => {
    if (reduced) return;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    let ctx: gsap.Context | null = null;
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;

    const build = () => {
      const inner = track.querySelector<HTMLElement>('.scene-inner');
      const innerRect = inner?.getBoundingClientRect();
      if (!innerRect || innerRect.width === 0) return;

      // Size the wrap so stage + labels always fit inside the pinned
      // column (top 30% → bottom = 70vh) below the 64px navbar and never
      // cross into the next section. Labels reserve ~140px.
      const wrap = wrapRef.current;
      if (wrap) {
        const ar = region.w / region.h;
        const maxStageH = Math.max(140, innerRect.height * 0.7 - 140);
        const w = Math.min(
          innerRect.width * 0.94,
          1024,
          Math.floor(maxStageH * ar),
        );
        wrap.style.width = `${Math.max(200, w)}px`;
      }

      const stageBox = stage.getBoundingClientRect();
      if (stageBox.width === 0) return;

      // GSAP animates scale/opacity on the inner visual only — it writes
      // inline `translate`/`transform` props, which would clobber the
      // var-driven `translate` on the button. The flight itself is driven by
      // animating the --fx/--fy custom properties on the button.
      const visualEls = Array.from(
        stage.querySelectorAll<HTMLElement>('.explode-part-visual'),
      );
      const partEls = Array.from(stage.querySelectorAll<HTMLElement>('.explode-part'));
      const heroCopyItems = track.querySelectorAll<HTMLElement>('.hero-copy > *');
      const heroCopy = track.querySelector<HTMLElement>('.hero-copy');
      const heading = track.querySelector<HTMLElement>('.scene-heading');
      const hint = track.querySelector<HTMLElement>('.explode-hint');
      const motorWrap = track.querySelector<HTMLElement>('.motor-hero');
      const motorImg = track.querySelector<HTMLElement>('.motor-img');
      const motorShadow = track.querySelector<HTMLElement>('.motor-shadow');
      const chrome = stage.querySelector<HTMLElement>('.stage-chrome');
      const frame = stage.querySelector<HTMLElement>('.explode-frame');

      // Hero motor geometry: the cutout is centred horizontally below the
      // hero copy — ~60% of viewport width on desktop (max 920px), ~92% on
      // mobile — height-capped so the whole hero fits one viewport.
      let dx = 0;
      let dy = 0;
      let dscale = 1;
      if (motorWrap && motorImg && heroCopy) {
        const innerW = innerRect.width;
        const innerH = innerRect.height;
        const copyBottom =
          heroCopy.getBoundingClientRect().bottom - innerRect.top;
        const availH = Math.max(80, innerH - copyBottom - 32);
        const baseW =
          innerW < 640 ? innerW * 0.92 : Math.min(innerW * 0.6, 920);
        const heroH = Math.min(baseW / CUTOUT_AR, availH);
        const heroW = heroH * CUTOUT_AR;
        const heroCX = innerW / 2;
        const heroTop =
          copyBottom + 16 + Math.max(0, (availH - heroH) / 2);
        const heroCY = heroTop + heroH / 2;
        motorWrap.style.left = `${heroCX - heroW / 2}px`;
        motorWrap.style.top = `${heroTop}px`;
        motorWrap.style.width = `${heroW}px`;

        // Flight target = the cutout's rect mapped into the stage box, so
        // the motor lands exactly on the parts' coordinate frame.
        const tCX =
          stageBox.left -
          innerRect.left +
          ((CUTOUT.x + CUTOUT.w / 2 - region.x) / region.w) * stageBox.width;
        const tCY =
          stageBox.top -
          innerRect.top +
          ((CUTOUT.y + CUTOUT.h / 2 - region.y) / region.h) * stageBox.height;
        const tW = (CUTOUT.w / region.w) * stageBox.width;
        dx = tCX - heroCX;
        dy = tCY - heroCY;
        dscale = tW / heroW;
      }

      // ONE timeline, ONE ScrollTrigger (scrub, NO pin — the sticky child
      // handles pinning in pure CSS). Every tween is fromTo with
      // immediateRender:false so nothing renders before the playhead
      // reaches it, and no property of an element is animated twice.
      const timeline = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          onUpdate: (self) => {
            const v = self.progress > 0.93;
            setIsReady((prev) => (prev === v ? prev : v));
          },
        },
      });

      // Phase 1 (0 -> ~0.15): hero copy fades/slides out; motor glides from
      // its hero size/position into the stage box.
      if (heroCopyItems.length) {
        timeline.fromTo(
          heroCopyItems,
          { opacity: 1, y: 0 },
          {
            opacity: 0,
            y: -48,
            duration: 1.4,
            ease: 'power2.in',
            stagger: 0.08,
            immediateRender: false,
          },
          0,
        );
      }
      if (motorImg) {
        gsap.set(motorImg, { transformOrigin: '50% 50%' });
        timeline.fromTo(
          motorImg,
          { x: 0, y: 0, scale: 1 },
          {
            x: dx,
            y: dy,
            scale: dscale,
            duration: 1.5,
            ease: 'power2.inOut',
            immediateRender: false,
          },
          0.1,
        );
        // Phase 2 start: assembled motor fades quickly (~0.1 progress) as
        // the parts start moving, so there is no long double image.
        timeline.fromTo(
          motorImg,
          { opacity: 1 },
          { opacity: 0, duration: 1.0, ease: 'power1.in', immediateRender: false },
          1.7,
        );
      }
      if (motorShadow) {
        timeline.fromTo(
          motorShadow,
          { opacity: 1 },
          { opacity: 0, duration: 1.0, ease: 'power1.in', immediateRender: false },
          1.55,
        );
      }

      // Phase 2 (~0.15 -> ~0.85): parts materialise compressed on the motor
      // and fly out to their exploded positions, big parts first.
      const n = items.length;
      const firstStart = 1.7;
      const lastStart = 8.3;
      items.forEach((it) => {
        const i = it.order;
        const { lp } = it;
        const cx = ((lp.x + lp.w / 2 - region.x) / region.w) * 100;
        const cy = ((lp.y + lp.h / 2 - region.y) / region.h) * 100;
        // start = layout position compressed toward stage centre (50,50)
        const sx = (1 - COMPRESSION) * (50 - cx);
        const sy = (1 - COMPRESSION) * (50 - cy);
        const t =
          n === 1
            ? firstStart
            : firstStart + ((lastStart - firstStart) * it.order) / (n - 1);
        timeline.fromTo(
          partEls[i],
          { '--fx': `${sx}cqw`, '--fy': `${sy}cqh` },
          {
            '--fx': '0cqw',
            '--fy': '0cqh',
            duration: 1.5,
            ease: 'back.out(1.4)',
            immediateRender: false,
          },
          t,
        );
        timeline.fromTo(
          visualEls[i],
          { scale: START_SCALE, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 1.5,
            ease: 'back.out(1.4)',
            immediateRender: false,
          },
          t,
        );
      });

      // Phase 3 (~0.85 -> 1): heading + hint fade/slide in; stage chrome
      // and dashed frame fade in once the parts have mostly exploded.
      if (heading) {
        timeline.fromTo(
          heading,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 1.3, immediateRender: false },
          8.5,
        );
      }
      if (hint) {
        timeline.fromTo(
          hint,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 1.2, immediateRender: false },
          8.7,
        );
      }
      if (chrome) {
        timeline.fromTo(
          chrome,
          { opacity: 0 },
          { opacity: 1, duration: 1.4, immediateRender: false },
          7.2,
        );
      }
      if (frame) {
        timeline.fromTo(
          frame,
          { opacity: 0 },
          { opacity: 1, duration: 1.2, immediateRender: false },
          8.6,
        );
      }
    };

    // gsap.context collects every animation/ScrollTrigger created in build
    // so ctx.revert() removes them all — React re-renders or StrictMode
    // double-mounts can never leave duplicate triggers behind.
    const setup = () => {
      ctx?.revert();
      ctx = gsap.context(build, track);
    };
    setup();
    buildRef.current = setup;

    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        setup();
        ScrollTrigger.refresh();
      }, 200);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      buildRef.current = () => {};
      clearTimeout(resizeTimer);
      ctx?.revert();
      ScrollTrigger.refresh();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, items, region]);

  const pctX = (v: number) => ((v - region.x) / region.w) * 100;
  const pctY = (v: number) => ((v - region.y) / region.h) * 100;

  const stageContent = (
    <>
      {/* stage chrome (bg + border) — invisible during the hero state,
          fades in once the parts are exploded (motion) / always visible
          in reduced mode via .rm override */}
      <div
        className="stage-chrome pointer-events-none absolute inset-0 rounded-2xl border border-[#141414]/10 bg-[#F7F7F5] opacity-0"
        aria-hidden="true"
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
    </>
  );

  const heading = (
    <h2 className="scene-heading opacity-0 text-center text-2xl font-extrabold tracking-tight text-[#141414] sm:text-3xl">
      Bongkar motor, lihat tiap part-nya.
    </h2>
  );

  const hint = (
    <div className="explode-hint flex justify-center opacity-0">
      <span className="rounded-full bg-[#141414] px-4 py-2 text-xs font-bold text-[#F7F7F5] sm:text-sm">
        Klik part untuk lihat harga
      </span>
    </div>
  );

  // ---------- Reduced motion: static hero + static exploded view ----------
  if (reduced) {
    return (
      <>
        <Hero />
        <section
          id="part"
          className="rm relative bg-[#F7F7F5] px-4 pb-16 pt-4 text-[#141414] sm:px-8"
          aria-label="Exploded view motor"
        >
          <div className="mx-auto w-full max-w-5xl">
            <div
              className="explode-stage relative w-full overflow-hidden"
              style={{ aspectRatio: `${region.w} / ${region.h}`, containerType: 'size' }}
              data-ready="true"
            >
              {stageContent}
            </div>
            <div className="mt-6">{heading}</div>
            <div className="mt-2 flex justify-center">
              <span className="rounded-full bg-[#141414] px-4 py-2 text-xs font-bold text-[#F7F7F5] sm:text-sm">
                Klik part untuk lihat harga
              </span>
            </div>
          </div>
        </section>
      </>
    );
  }

  // ---------- Motion: single pinned hero -> exploded scene ----------
  return (
    <section
      id="top"
      className="relative bg-[#F7F7F5] text-[#141414]"
      aria-label="Hero dan exploded view motor"
    >
      {/* Tall scroll track (100vh sticky + ~280vh of scroll). The sticky
          child does ALL the "pinning" in pure CSS — no GSAP pin, no
          pin-spacer, so fast up/down scrolling can never fight a pin
          state machine. ScrollTrigger only scrubs the timeline. */}
      <div
        ref={trackRef}
        className="scene-track relative -mt-16"
        style={{ height: '380vh' }}
      >
        <div className="sticky top-0 h-screen overflow-hidden">
        <div className="scene-inner absolute inset-0 overflow-hidden">
          {/* hero motor — transparent cutout, sized/centred by JS and
              flown into the stage by GSAP. Painted first so the stage,
              parts and hero copy sit above it. */}
          <div
            className="motor-hero pointer-events-none absolute left-0 top-0"
            style={{ aspectRatio: `${CUTOUT.w} / ${CUTOUT.h}` }}
          >
            <div className="motor-shadow absolute" aria-hidden="true" />
            <img
              src={motorCutoutImage()}
              alt="Motor matic utuh"
              className="motor-img absolute inset-0 block h-full w-full"
              draggable={false}
            />
          </div>

          {/* stage column: heading + hint sit ABOVE the stage inside the
              pinned area; wrap width is computed in JS so stage + labels
              always fit below the 64px navbar and above the next section */}
          <div
            id="part"
            className="absolute inset-x-0 bottom-0 top-[30%] flex items-center justify-center px-3 sm:px-8"
          >
            <div
              ref={wrapRef}
              className="scene-wrap flex w-full max-w-5xl flex-col items-center"
            >
              <div className="mb-4 flex flex-col items-center gap-2">
                {heading}
                {hint}
              </div>
              <div
                ref={stageRef}
                data-ready={isReady ? 'true' : 'false'}
                className="explode-stage relative w-full overflow-hidden"
                style={{ aspectRatio: `${region.w} / ${region.h}`, containerType: 'size' }}
              >
                {stageContent}
              </div>
            </div>
          </div>

          {/* hero copy — fades/slides out during phase 1 */}
          <div className="hero-copy pointer-events-none absolute inset-x-0 top-[9%] flex flex-col items-center px-4 text-center">
            <p className="rounded-full border border-[#141414]/15 bg-white/60 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.25em] text-[#F07A1A]">
              Bengkel spesialis matic
            </p>
            <h1 className="mt-3 max-w-2xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
              Kenali motormu,{' '}
              <span className="text-[#F07A1A]">part demi part.</span>
            </h1>
            <p className="mt-3 max-w-md text-sm text-[#141414]/70 sm:text-base">
              Scroll untuk membongkar motor dan cek harga tiap part.
            </p>
            <div className="mt-6 flex flex-col items-center gap-1 text-[11px] font-bold uppercase tracking-[0.25em] text-[#141414]/50">
              Mulai bongkar
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                className="scroll-hint-chevron h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
