import { useLayoutEffect, useRef } from 'react';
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

export default function Services({ services, bengkelNama, onWa }: Props) {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const pose1Ref = useRef<HTMLDivElement>(null);
  const pose2Ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (reduced || !sectionRef.current || !pose1Ref.current || !pose2Ref.current)
      return;
    const ctx = gsap.context(() => {
      // Pose swap: short scrub (~8% of the section's height) with a small
      // scale "pop" on pose2; pose1 is gone early so there's no ghosting.
      const swapDist = sectionRef.current!.offsetHeight * 0.08;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 70%',
          end: `+=${Math.round(swapDist)}`,
          scrub: 0.4,
        },
      });
      tl.to(pose1Ref.current, { opacity: 0, duration: 0.3, ease: 'none' }, 0);
      tl.fromTo(
        pose2Ref.current,
        { opacity: 0, scale: 0.94 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.7,
          ease: 'back.out(1.8)',
          transformOrigin: '50% 100%',
        },
        0.3,
      );

      // Service cards appear one by one.
      gsap.utils.toArray<HTMLElement>('.svc-card').forEach((card) => {
        gsap.from(card, {
          y: 36,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          scrollTrigger: { trigger: card, start: 'top 88%' },
        });
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reduced]);

  const bookingMsg = (s: Service) =>
    `Halo ${bengkelNama}, saya mau booking servis: ${s.nama}.`;

  return (
    <section
      ref={sectionRef}
      id="layanan"
      className="bg-[#F7F7F5] px-4 py-20 sm:px-8"
      aria-label="Daftar layanan"
    >
      <div className="mx-auto max-w-6xl">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F07A1A]">
          Layanan
        </p>
        <h2 className="mt-2 max-w-xl text-3xl font-extrabold tracking-tight sm:text-4xl">
          Servis cepat, harga jelas.
        </h2>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-14">
          {/* mechanic — sticky on desktop, stacked on mobile */}
          <div className="relative mx-auto h-80 w-full max-w-xs overflow-hidden sm:h-96 lg:sticky lg:top-24 lg:h-[70vh] lg:max-w-none">
            {/* wrappers centre the img via flex — no translate classes, so
                GSAP can animate scale/opacity without clobbering layout.
                max-w-none keeps both poses at identical height. */}
            <div
              ref={pose1Ref}
              className={`absolute inset-0 flex items-end justify-center ${reduced ? 'hidden' : ''}`}
            >
              <img
                src={mechanicImage(1)}
                alt="Mekanik menunjukkan part"
                className="h-full w-auto max-w-none object-contain"
                loading="lazy"
                draggable={false}
              />
            </div>
            <div
              ref={pose2Ref}
              className={`absolute inset-0 flex items-end justify-center ${reduced ? '' : 'opacity-0'}`}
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

          {/* service cards */}
          <ul className="grid content-start gap-4">
            {services.layanan.map((s) => (
              <li
                key={s.id}
                className="svc-card rounded-2xl border border-[#141414]/10 bg-white p-5 transition hover:border-[#F07A1A]/50 hover:shadow-[0_10px_30px_rgba(20,20,20,0.08)]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-extrabold tracking-tight">{s.nama}</h3>
                    <p className="mt-1 text-sm text-[#141414]/60">{s.deskripsi}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-[#F07A1A]">
                      mulai {rupiah(s.mulai)}
                    </p>
                    <p className="text-xs font-semibold text-[#141414]/50">
                      Estimasi {s.estimasi}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => onWa(bookingMsg(s))}
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#141414]/20 px-4 py-2 text-sm font-extrabold transition hover:border-[#F07A1A] hover:bg-[#F07A1A]/10 hover:text-[#b35c10]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Booking
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
