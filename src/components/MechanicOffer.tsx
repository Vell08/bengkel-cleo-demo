import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { mechanicImage } from '../lib/data';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { WhatsAppIcon } from './PartModal';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  bengkelNama: string;
  waPhone: string;
  onWa: (message: string) => void;
}

export default function MechanicOffer({ bengkelNama, waPhone, onWa }: Props) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (reduced || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.mo-img', {
        x: -80,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: { trigger: ref.current, start: 'top 75%' },
      });
      gsap.from('.mo-text > *', {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: { trigger: ref.current, start: 'top 70%' },
      });
    }, ref);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      ref={ref}
      className="bg-[#141414] px-4 py-20 text-[#F7F7F5] sm:px-8"
      aria-label="Layanan bengkel"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-2">
        <div className="mo-img flex justify-center lg:justify-start">
          <img
            src={mechanicImage(1)}
            alt="Mekanik Bengkel Cleo Recing"
            className="h-72 w-auto object-contain sm:h-96"
            loading="lazy"
            draggable={false}
          />
        </div>
        <div className="mo-text text-center lg:text-left">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F07A1A]">
            Servis & perbaikan
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Motor rewel? Serahkan ke kami.
          </h2>
          <p className="mt-4 max-w-md text-[#F7F7F5]/70 lg:mx-0 mx-auto">
            Mekanik berpengalaman, harga transparan, part bergaransi.
          </p>
          <button
            onClick={() =>
              onWa(`Halo ${bengkelNama}, saya mau booking servis.`)
            }
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#F07A1A] px-6 py-4 text-base font-extrabold text-[#141414] transition hover:bg-[#d96a10] active:scale-[0.97]"
          >
            <WhatsAppIcon className="h-5 w-5" />
            Booking Servis
          </button>
          <span className="sr-only">{waPhone}</span>
        </div>
      </div>
    </section>
  );
}
