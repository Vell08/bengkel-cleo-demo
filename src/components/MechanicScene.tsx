import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mechanicImage } from '../lib/data';
import { rupiah } from '../lib/wa';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { WhatsAppIcon } from './PartModal';
import type { Service, ServicesData } from '../types';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  services: ServicesData;
  bengkelNama: string;
  onWa: (message: string) => void;
}

function useIsDesktop() {
  const [desktop, setDesktop] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 1024px)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const fn = () => setDesktop(mq.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);
  return desktop;
}

export default function MechanicScene({ services, bengkelNama, onWa }: Props) {
  const reduced = useReducedMotion();
  const desktop = useIsDesktop();
  const animated = desktop && !reduced;

  const trackRef = useRef<HTMLDivElement>(null);
  const pose1Ref = useRef<HTMLDivElement>(null);
  const pose2Ref = useRef<HTMLDivElement>(null);

  const bookingMsg = (s: Service) =>
    `Halo ${bengkelNama}, saya mau booking servis: ${s.nama}.`;

  useLayoutEffect(() => {
    if (!animated) return;
    const track = trackRef.current;
    const pose1 = pose1Ref.current;
    const pose2 = pose2Ref.current;
    if (!track || !pose1 || !pose2) return;

    // ONE timeline, ONE ScrollTrigger (scrub, NO pin — the sticky child
    // does the pinning in CSS). Everything is fromTo + immediateRender:false.
    const ctx = gsap.context(() => {
      const stageA = track.querySelectorAll<HTMLElement>('.ms-stage-a > *');
      const stageB = track.querySelectorAll<HTMLElement>('.ms-stage-b > *');
      const cards = track.querySelectorAll<HTMLElement>('.ms-card');

      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: {
          trigger: track,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.5,
        },
      });

      // Stage A entrance as the scene pins.
      if (stageA.length) {
        tl.fromTo(
          stageA,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.1,
            immediateRender: false,
          },
          0,
        );
      }

      // Swap window: progress ~0.43 -> ~0.52 (<=10% of scroll). Sequential,
      // never a half-transparent double: pose1 fully out before pose2 in.
      tl.fromTo(
        stageA,
        { opacity: 1, y: 0 },
        { opacity: 0, y: -20, duration: 0.4, ease: 'power1.in', immediateRender: false },
        4.0,
      );
      tl.fromTo(
        pose1,
        { opacity: 1 },
        { opacity: 0, duration: 0.35, ease: 'power1.in', immediateRender: false },
        4.0,
      );
      tl.fromTo(
        pose2,
        { opacity: 0, scale: 0.96 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.5,
          ease: 'back.out(1.8)',
          transformOrigin: '50% 100%',
          immediateRender: false,
        },
        4.35,
      );
      // Stage B content fades/slides in across the same window.
      if (stageB.length) {
        tl.fromTo(
          stageB,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.1,
            immediateRender: false,
          },
          4.55,
        );
      }
      // Service cards appear one by one afterwards.
      cards.forEach((card, i) => {
        tl.fromTo(
          card,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: 'power2.out',
            immediateRender: false,
          },
          5.4 + i * 0.45,
        );
      });
    }, track);
    return () => ctx.revert();
  }, [animated]);

  const offerCopy = (
    <>
      <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F07A1A]">
        Servis & perbaikan
      </p>
      <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
        Motor rewel? Serahkan ke kami.
      </h2>
      <p className="mt-4 max-w-md text-sm text-[#141414]/70">
        Mekanik berpengalaman, harga transparan, part bergaransi.
      </p>
      <button
        onClick={() => onWa(`Halo ${bengkelNama}, saya mau booking servis.`)}
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#F07A1A] px-6 py-4 text-base font-extrabold text-[#141414] transition hover:bg-[#d96a10] active:scale-[0.97]"
      >
        <WhatsAppIcon className="h-5 w-5" />
        Booking Servis
      </button>
    </>
  );

  const servicesList = (
    <ul className="grid gap-3 sm:grid-cols-2">
      {services.layanan.map((s) => (
        <li
          key={s.id}
          className="ms-card rounded-xl border border-[#141414]/10 bg-white p-4"
        >
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-extrabold leading-tight">{s.nama}</h3>
            <p className="shrink-0 text-xs font-bold text-[#F07A1A]">
              {rupiah(s.mulai)}
            </p>
          </div>
          <p className="mt-1 text-xs text-[#141414]/60">{s.deskripsi}</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#141414]/50">
              {s.estimasi}
            </span>
            <button
              onClick={() => onWa(bookingMsg(s))}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#141414]/20 px-3 py-1.5 text-xs font-extrabold transition hover:border-[#F07A1A] hover:bg-[#F07A1A]/10 hover:text-[#b35c10]"
            >
              <WhatsAppIcon className="h-3.5 w-3.5" />
              Booking
            </button>
          </div>
        </li>
      ))}
    </ul>
  );

  // ---------- Static fallback: mobile + reduced motion ----------
  // Pose 1 block, then pose 2 + services list, stacked, no animation.
  if (!animated) {
    return (
      <section
        id="layanan"
        className="bg-[#F7F7F5] px-4 py-16 text-[#141414] sm:px-8"
        aria-label="Mekanik dan layanan"
      >
        <div className="mx-auto max-w-6xl space-y-20">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div className="flex justify-center">
              <img
                src={mechanicImage(1)}
                alt="Mekanik Bengkel Cleo Recing"
                className="h-72 w-auto object-contain sm:h-96"
                loading="lazy"
                draggable={false}
              />
            </div>
            <div>{offerCopy}</div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F07A1A]">
              Layanan
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Servis cepat, harga jelas.
            </h2>
            <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-14">
              <div className="flex justify-center lg:justify-start">
                <img
                  src={mechanicImage(2)}
                  alt="Mekanik menunjuk layanan"
                  className="h-72 w-auto object-contain sm:h-96"
                  loading="lazy"
                  draggable={false}
                />
              </div>
              <div>{servicesList}</div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ---------- Animated scene: ~250vh track, sticky 100vh ----------
  return (
    <section
      className="relative bg-[#F7F7F5] text-[#141414]"
      aria-label="Mekanik dan layanan"
    >
      <div ref={trackRef} className="ms-track relative" style={{ height: '250vh' }}>
        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="absolute inset-0">
            <div className="mx-auto grid h-full max-w-6xl grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-center gap-10 px-4 sm:px-8">
              {/* ONE mechanic slot — both poses share the exact same box,
                  bottom-anchored, so the feet never jump */}
              <div className="relative h-[72vh]">
                <div
                  ref={pose1Ref}
                  className="absolute inset-0 flex items-end justify-center"
                >
                  <img
                    src={mechanicImage(1)}
                    alt="Mekanik Bengkel Cleo Recing"
                    className="h-full w-auto max-w-none object-contain"
                    loading="lazy"
                    draggable={false}
                  />
                </div>
                <div
                  ref={pose2Ref}
                  className="absolute inset-0 flex items-end justify-center opacity-0"
                >
                  <img
                    src={mechanicImage(2)}
                    alt="Mekanik menunjuk layanan"
                    className="h-full w-auto max-w-none object-contain"
                    loading="lazy"
                    draggable={false}
                  />
                </div>
              </div>

              {/* right column: stage A (offer) -> stage B (services) */}
              <div className="relative h-full overflow-hidden">
                <div className="ms-stage-a absolute inset-0 flex flex-col justify-center">
                  {offerCopy}
                </div>
                <div className="ms-stage-b absolute inset-0 flex flex-col justify-center">
                  <div className="mb-4">
                    <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F07A1A]">
                      Layanan
                    </p>
                    <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                      Servis cepat, harga jelas.
                    </h2>
                  </div>
                  <div className="min-h-0 flex-1 overflow-y-auto pr-1">
                    {servicesList}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
