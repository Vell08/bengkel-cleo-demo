import { motorImage } from '../lib/data';

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden bg-[#F7F7F5]">
      {/* faint dashed guide decoration */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(20,20,20,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,20,20,0.08) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
        aria-hidden="true"
      />
      <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 pb-16 pt-12 text-center sm:px-8 sm:pt-16">
        <p className="rounded-full border border-[#141414]/15 bg-white/60 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.25em] text-[#F07A1A]">
          Bengkel spesialis matic
        </p>
        <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
          Kenali motormu,{' '}
          <span className="text-[#F07A1A]">part demi part.</span>
        </h1>
        <p className="mt-4 max-w-md text-base text-[#141414]/70 sm:text-lg">
          Scroll untuk membongkar motor dan cek harga tiap part.
        </p>

        <div className="relative mt-10 w-full max-w-3xl">
          <img
            src={motorImage()}
            alt="Motor matic utuh"
            className="mx-auto w-full max-w-xl object-contain mix-blend-multiply"
            fetchPriority="high"
            draggable={false}
          />
        </div>

        <a
          href="#part"
          className="mt-8 flex flex-col items-center gap-1 text-xs font-bold uppercase tracking-[0.25em] text-[#141414]/60 transition hover:text-[#F07A1A]"
        >
          Mulai bongkar
          <svg
            viewBox="0 0 24 24"
            width="24"
            height="24"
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
        </a>
      </div>
    </section>
  );
}
